"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiGet, apiPost, errorText } from "../../../lib/apiClient";
import { formatPrice } from "../../../lib/money";
import { formatDate, formatPieces } from "../../../lib/orders";
import type { Order } from "../../../lib/types";
import { useShop } from "../../../components/ShopProvider";
import { StatusBadge } from "../../../components/StatusBadge";
import { ErrorState, LoadingState } from "../../../components/States";
import { Button, ButtonLink } from "../../../components/Button";
import { PageTitle, PanelFacts, SidePanel, SumTag } from "../../../components/Panel";
import { DataTable, Td, Tr } from "../../../components/DataTable";

type Action = "complete" | "cancel";
type Notice = { kind: "ok" | "error"; text: string };

/** Id zamówienia z adresu: tylko dodatnia liczba całkowita, inaczej "nie ma takiego zamówienia" bez żądania. */
const isOrderId = (raw: string) => /^\d+$/.test(raw) && Number(raw) > 0;

export default function OrderView() {
  const { orderId } = useParams<{ orderId: string }>();
  const validId = isOrderId(orderId);
  const justPlaced = useSearchParams().get("nowe") === "1";
  const { refreshCart } = useShop();

  const [order, setOrder] = useState<Order | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);
  const [running, setRunning] = useState<Action | null>(null);
  const [notice, setNotice] = useState<Notice | null>(
    justPlaced ? { kind: "ok", text: "Zamówienie złożone. Koszyk został opróżniony." } : null
  );
  // Jeden Idempotency-Key na jedną próbę zakończenia: ponowienie po zerwanym połączeniu lub błędzie
  // serwera wysyła ten sam klucz (serwer nie wykona operacji drugi raz), nowa próba po odpowiedzi — nowy.
  const completeKey = useRef<string | null>(null);
  // Numer ostatniego odczytu: starsza odpowiedź GET nie nadpisze nowszych danych.
  const requestRef = useRef(0);
  const noticeRef = useRef<HTMLDivElement>(null);
  const focusNotice = useRef(false);

  // Jeden odczyt zamówienia dla wejścia na stronę, "Spróbuj ponownie" i odświeżenia po błędzie akcji.
  const fetchOrder = useCallback(() => {
    const id = ++requestRef.current;
    return apiGet<Order>(`/orders/${orderId}`).then(
      (o) => ({ id, order: o, error: null }),
      (e: unknown) => ({ id, order: null, error: e instanceof ApiError ? e : new ApiError(0, errorText(e)) })
    );
  }, [orderId]);

  const applyFetch = useCallback((r: { id: number; order: Order | null; error: ApiError | null }) => {
    if (r.id !== requestRef.current) return; // nowszy odczyt albo odpowiedź akcji już jest
    if (r.order) setOrder(r.order);
    setLoadError(r.error);
  }, []);

  const load = useCallback(() => {
    if (validId) void fetchOrder().then(applyFetch);
  }, [validId, fetchOrder, applyFetch]);

  useEffect(() => {
    if (validId) void fetchOrder().then(applyFetch);
  }, [validId, fetchOrder, applyFetch]);

  // Komunikat "złożone" tylko raz: odświeżenie strony nie powinno go powtarzać.
  useEffect(() => {
    if (justPlaced) window.history.replaceState(null, "", window.location.pathname);
  }, [justPlaced]);

  // Po zakończeniu/anulowaniu przyciski znikają, więc fokus przechodzi na komunikat o wyniku.
  useEffect(() => {
    if (notice && focusNotice.current) {
      focusNotice.current = false;
      noticeRef.current?.focus();
    }
  }, [notice]);

  function finish(result: Notice, updated?: Order) {
    if (updated) {
      requestRef.current++; // odpowiedź POST jest najświeższym stanem zamówienia
      setOrder(updated);
      setLoadError(null);
    } else {
      load(); // błąd: stan mógł się zmienić gdzie indziej (np. 409), więc odczyt od nowa
    }
    focusNotice.current = true;
    setNotice(result);
    setRunning(null);
  }

  async function complete() {
    if (running || !order) return;
    completeKey.current ??= crypto.randomUUID();
    setRunning("complete");
    setNotice(null);
    try {
      const updated = await apiPost<Order>(`/orders/${order.id}/complete`, undefined, {
        "Idempotency-Key": completeKey.current,
      });
      completeKey.current = null;
      finish({ kind: "ok", text: "Zamówienie zakończone." }, updated);
    } catch (e) {
      // Odpowiedź z decyzją serwera (4xx) zamyka próbę; brak odpowiedzi lub 5xx — ponowienie z tym samym kluczem.
      if (e instanceof ApiError && e.status >= 400 && e.status < 500) completeKey.current = null;
      finish({ kind: "error", text: errorText(e) });
    }
  }

  async function cancel() {
    if (running || !order) return;
    const ok = window.confirm(
      `Anulować zamówienie ${order.order_number}?\n\nTowar wróci na magazyn. Anulowanego zamówienia nie można przywrócić.`
    );
    if (!ok) return;
    setRunning("cancel");
    setNotice(null);
    try {
      const updated = await apiPost<Order>(`/orders/${order.id}/cancel`);
      // Koszyk pokazuje stan magazynu przy pozycjach, więc po zwrocie towaru odświeżamy i jego.
      void refreshCart();
      finish({ kind: "ok", text: "Zamówienie anulowane. Towar wrócił na magazyn." }, updated);
    } catch (e) {
      finish({ kind: "error", text: errorText(e) });
    }
  }

  const backLink = (
    <ButtonLink variant="plain" href="/orders">
      Wszystkie zamówienia
    </ButtonLink>
  );

  if (!validId || (loadError && !order)) {
    const missing = !validId || loadError?.status === 404 || loadError?.status === 400;
    return (
      <section>
        <PageTitle className="mb-4">Zamówienie</PageTitle>
        {missing ? (
          <ErrorState message="Nie ma takiego zamówienia na Twoim koncie. Sprawdź numer na liście zamówień." />
        ) : (
          <ErrorState message={errorText(loadError)} onRetry={load} />
        )}
        <p className="mt-4">{backLink}</p>
      </section>
    );
  }

  if (!order) return <LoadingState message="Wczytywanie zamówienia…" />;

  const pending = order.status === "PENDING";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <section aria-labelledby="order-title">
        <p className="mb-1 text-[14px]">
          <Link href="/orders" className="text-ink-soft underline underline-offset-[3px] hover:text-ink">
            Wszystkie zamówienia
          </Link>
        </p>
        <div className="mb-1 flex items-center gap-4">
          <PageTitle id="order-title">{order.order_number}</PageTitle>
          <StatusBadge status={order.status} />
        </div>
        <p className="mb-5 text-ink-soft">
          Złożone {formatDate(order.created_at)}
          {order.completed_at && <> · zakończone {formatDate(order.completed_at)}</>}
        </p>

        {loadError && (
          <div className="mb-4">
            <ErrorState message={`Nie udało się odświeżyć zamówienia. ${errorText(loadError)}`} onRetry={load} />
          </div>
        )}

        {/* Stały region komunikatów: czytnik ekranu ogłasza wynik akcji, a fokus trafia tu po jej końcu. */}
        <div ref={noticeRef} tabIndex={-1} role="status" aria-live="polite" className="outline-offset-2">
          {notice && (
            <p
              className={`mb-4 border-[1.5px] px-4 py-3 ${
                notice.kind === "error" ? "border-alert bg-white" : "border-ink bg-tag font-semibold"
              }`}
            >
              {notice.kind === "error" && <strong className="font-semibold text-alert">Błąd: </strong>}
              {notice.text}
            </p>
          )}
        </div>

        <DataTable
          columns={[
            { label: "Produkt", width: "w-[44%]" },
            { label: "Cena za szt.", width: "w-[18%]", align: "right" },
            { label: "Ilość", width: "w-[18%]", align: "center" },
            { label: "Wartość", width: "w-[20%]", align: "right" },
          ]}
        >
          {order.items.map((i) => (
            <Tr key={i.id}>
              <Td className="font-semibold">{i.product_name}</Td>
              <Td align="right">{formatPrice(i.unit_price)}</Td>
              <Td align="center">{formatPieces(i.quantity)}</Td>
              <Td align="right" className="font-semibold">
                {formatPrice(i.line_total)}
              </Td>
            </Tr>
          ))}
        </DataTable>
        <p className="mt-2 text-[13px] text-ink-soft">Ceny z chwili złożenia zamówienia.</p>
      </section>

      <SidePanel label="Podsumowanie zamówienia" title="Podsumowanie">
        <PanelFacts
          items={[
            ["Pozycje", order.items.length],
            ["Liczba sztuk", order.items_count],
          ]}
        />
        <SumTag value={order.total_amount} struck={order.status === "CANCELLED"} className="mx-4 mb-4" />
        <div className="px-4 pb-4">
          {pending ? (
            <>
              <Button block onClick={complete} busy={running !== null}>
                {running === "complete" ? "Kończenie…" : "Zakończ zamówienie"}
              </Button>
              <Button variant="danger" block onClick={cancel} busy={running !== null} className="mt-2">
                {running === "cancel" ? "Anulowanie…" : "Anuluj zamówienie"}
              </Button>
            </>
          ) : (
            <p className="text-[14px] text-ink-soft">
              {order.status === "COMPLETED"
                ? "Zamówienie jest zakończone. Nie można go już zmienić."
                : "Zamówienie anulowane, towar wrócił na magazyn."}
            </p>
          )}
        </div>
      </SidePanel>
    </div>
  );
}
