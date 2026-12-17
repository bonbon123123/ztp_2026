"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiGet, apiPost, errorText } from "../../../lib/apiClient";
import { formatPrice } from "../../../lib/money";
import { formatDate, formatPieces } from "../../../lib/orders";
import type { Order } from "../../../lib/types";
import { useShop } from "../../../components/ShopProvider";
import { PriceTag } from "../../../components/PriceTag";
import { StatusBadge } from "../../../components/StatusBadge";
import { ErrorState, LoadingState } from "../../../components/States";

type Action = "complete" | "cancel";
type Notice = { kind: "ok" | "error"; text: string };

export default function OrderView() {
  const { orderId } = useParams<{ orderId: string }>();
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

  const load = useCallback(async () => {
    try {
      const o = await apiGet<Order>(`/orders/${encodeURIComponent(orderId)}`);
      setOrder(o);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof ApiError ? e : new ApiError(0, errorText(e)));
    }
  }, [orderId]);

  // Komunikat "złożone" tylko raz: odświeżenie strony nie powinno go powtarzać.
  useEffect(() => {
    if (justPlaced) window.history.replaceState(null, "", window.location.pathname);
  }, [justPlaced]);

  useEffect(() => {
    let alive = true;
    apiGet<Order>(`/orders/${encodeURIComponent(orderId)}`)
      .then((o) => {
        if (!alive) return;
        setOrder(o);
        setLoadError(null);
      })
      .catch((e) => alive && setLoadError(e instanceof ApiError ? e : new ApiError(0, errorText(e))));
    return () => {
      alive = false;
    };
  }, [orderId]);

  async function complete() {
    if (running || !order) return;
    completeKey.current ??= crypto.randomUUID();
    setRunning("complete");
    setNotice(null);
    try {
      await apiPost<Order>(`/orders/${order.id}/complete`, undefined, { "Idempotency-Key": completeKey.current });
      completeKey.current = null;
      setNotice({ kind: "ok", text: "Zamówienie zakończone." });
    } catch (e) {
      // Odpowiedź z decyzją serwera (4xx) zamyka próbę; brak odpowiedzi lub 5xx — ponowienie z tym samym kluczem.
      if (e instanceof ApiError && e.status >= 400 && e.status < 500) completeKey.current = null;
      setNotice({ kind: "error", text: errorText(e) });
    } finally {
      await load();
      setRunning(null);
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
      await apiPost<Order>(`/orders/${order.id}/cancel`);
      setNotice({ kind: "ok", text: "Zamówienie anulowane. Towar wrócił na magazyn." });
      // Koszyk pokazuje stan magazynu przy pozycjach, więc po zwrocie towaru odświeżamy i jego.
      void refreshCart();
    } catch (e) {
      setNotice({ kind: "error", text: errorText(e) });
    } finally {
      await load();
      setRunning(null);
    }
  }

  const backLink = (
    <Link href="/orders" className="font-semibold underline underline-offset-[3px] hover:no-underline">
      Wszystkie zamówienia
    </Link>
  );

  if (loadError && !order) {
    const missing = loadError.status === 404 || loadError.status === 400;
    return (
      <section className="max-w-[1016px]">
        <h1 className="mb-4 font-display text-[34px] font-bold uppercase tracking-[0.02em]">Zamówienie</h1>
        {missing ? (
          <ErrorState message="Nie ma takiego zamówienia na Twoim koncie. Sprawdź numer na liście zamówień." />
        ) : (
          <ErrorState message={errorText(loadError)} onRetry={load} />
        )}
        <p className="mt-4">{backLink}</p>
      </section>
    );
  }

  if (!order) return <LoadingState label="Wczytywanie zamówienia…" />;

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
          <h1 id="order-title" className="font-display text-[34px] font-bold uppercase tracking-[0.02em]">
            {order.order_number}
          </h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mb-5 text-ink-soft">
          Złożone {formatDate(order.created_at)}
          {order.completed_at && <> · zakończone {formatDate(order.completed_at)}</>}
        </p>

        {notice && (
          <div className="mb-4" aria-live="polite">
            {notice.kind === "error" ? (
              <ErrorState message={notice.text} />
            ) : (
              <p role="status" className="border-[1.5px] border-ink bg-tag px-4 py-3 font-semibold">
                {notice.text}
              </p>
            )}
          </div>
        )}

        <table className="w-full border-collapse border-[1.5px] border-ink bg-white">
          <thead>
            <tr className="border-b-[1.5px] border-ink text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
              <th className="px-4 py-2.5 font-semibold">Produkt</th>
              <th className="px-4 py-2.5 text-right font-semibold">Ilość</th>
              <th className="px-4 py-2.5 text-right font-semibold">Cena za szt.</th>
              <th className="px-4 py-2.5 text-right font-semibold">Wartość</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-b border-[#ddd] last:border-b-0">
                <td className="px-4 py-3 font-semibold">{i.product_name}</td>
                <td className="px-4 py-3 text-right">{formatPieces(i.quantity)}</td>
                <td className="px-4 py-3 text-right">{formatPrice(i.unit_price)}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatPrice(i.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[13px] text-ink-soft">Ceny z chwili złożenia zamówienia.</p>
      </section>

      <aside aria-label="Podsumowanie zamówienia" className="sticky top-6 self-start border-[1.5px] border-ink bg-white">
        <h2 className="border-b-[1.5px] border-ink px-4 py-2.5 font-display text-2xl font-bold uppercase tracking-[0.03em]">
          Podsumowanie
        </h2>
        <dl className="px-4 py-3">
          <div className="flex justify-between py-1">
            <dt className="text-ink-soft">Pozycje</dt>
            <dd className="font-semibold">{order.items.length}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-ink-soft">Liczba sztuk</dt>
            <dd className="font-semibold">{order.items_count}</dd>
          </div>
        </dl>
        <div
          className={`mx-4 mb-4 flex items-end justify-between px-4 pb-3 pt-2.5 ${
            order.status === "CANCELLED" ? "bg-off text-ink-soft" : "bg-tag"
          }`}
        >
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em]">Suma</span>
          <PriceTag value={order.total_amount} size="lg" struck={order.status === "CANCELLED"} />
        </div>
        <div className="px-4 pb-4">
          {pending ? (
            <>
              <button
                type="button"
                onClick={complete}
                aria-disabled={running !== null || undefined}
                className="block w-full bg-ink py-3 text-center font-display text-lg font-bold uppercase tracking-[0.06em] text-tag hover:bg-[#333] aria-disabled:cursor-wait"
              >
                {running === "complete" ? "Kończenie…" : "Zakończ zamówienie"}
              </button>
              <button
                type="button"
                onClick={cancel}
                aria-disabled={running !== null || undefined}
                className="mt-2 block w-full border-[1.5px] border-alert py-2.5 text-center font-semibold text-alert hover:bg-alert hover:text-white aria-disabled:cursor-wait aria-disabled:hover:bg-white aria-disabled:hover:text-alert"
              >
                {running === "cancel" ? "Anulowanie…" : "Anuluj zamówienie"}
              </button>
            </>
          ) : (
            <p className="text-[14px] text-ink-soft">
              {order.status === "COMPLETED"
                ? "Zamówienie jest zakończone. Nie można go już zmienić."
                : "Zamówienie anulowane, towar wrócił na magazyn."}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
