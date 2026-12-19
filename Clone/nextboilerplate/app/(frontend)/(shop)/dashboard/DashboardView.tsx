"use client";
import { useEffect, useState } from "react";
import { apiGet, errorText } from "../../lib/apiClient";
import { formatDate, formatPieces } from "../../lib/orders";
import type { DashboardSummary, OrderSummary } from "../../lib/types";
import { useShop } from "../../components/ShopProvider";
import { StatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";
import { ButtonLink } from "../../components/Button";
import { PageTitle, ShelfRail, SidePanel, SumTag } from "../../components/Panel";
import { OrdersTable } from "../../components/OrdersTable";

// Dashboard: jedno żądanie GET /orders/dashboard/summary (liczniki, ostatnie zamówienie, 5 ostatnich).
export default function DashboardView() {
  const { user } = useShop();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    apiGet<DashboardSummary>("/orders/dashboard/summary")
      .then((s) => {
        if (!alive) return;
        setSummary(s);
        setError(null);
      })
      .catch((e) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [reload]);

  const heading = (
    <header className="mb-5">
      <PageTitle>Dashboard</PageTitle>
      <p className="text-lg">Dzień dobry, {user.first_name}.</p>
    </header>
  );

  if (error && !summary) {
    return (
      <section>
        {heading}
        <ErrorState message={`Nie udało się wczytać podsumowania. ${error}`} onRetry={() => setReload((r) => r + 1)} />
      </section>
    );
  }
  if (!summary) {
    return (
      <section>
        {heading}
        <LoadingState message="Wczytywanie podsumowania…" />
      </section>
    );
  }

  // Liczniki jak etykiety na listwie półki: każda w kolorze swojego statusu (jak StatusBadge).
  const counters = (
    <div className="mb-8">
      <dl aria-label="Liczba zamówień według statusu" className="grid grid-cols-4 gap-x-5">
        <Counter label="Wszystkie zamówienia" value={summary.total_orders} tone="plain" />
        <Counter label="W realizacji" value={summary.pending_orders} tone="pending" />
        <Counter label="Zrealizowane" value={summary.completed_orders} tone="completed" />
        <Counter label="Anulowane" value={summary.cancelled_orders} tone="cancelled" />
      </dl>
      <ShelfRail />
    </div>
  );

  if (summary.total_orders === 0) {
    return (
      <section>
        {heading}
        <EmptyState title="Nie masz jeszcze zamówień">
          <p>Wybierz produkty z półki, a zamówienia pojawią się tutaj.</p>
          <ButtonLink href="/products" className="mt-4 inline-block px-5">
            Przejdź do produktów
          </ButtonLink>
        </EmptyState>
      </section>
    );
  }

  // Ostatnie zamówienie jest w panelu obok, więc lista pokazuje tylko wcześniejsze.
  const earlier = summary.recent_orders.filter((o) => o.id !== summary.last_order?.id);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <div>
        {heading}
        {counters}
        <section aria-labelledby="recent-title">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2 id="recent-title" className="font-display text-2xl font-bold uppercase tracking-[0.03em]">
              Wcześniejsze zamówienia
            </h2>
            <ButtonLink variant="plain" href="/orders">
              Wszystkie zamówienia
            </ButtonLink>
          </div>
          {earlier.length > 0 ? (
            <OrdersTable orders={earlier} />
          ) : (
            <EmptyState title="Brak wcześniejszych zamówień" compact>
              Na razie masz tylko zamówienie z panelu obok.
            </EmptyState>
          )}
        </section>
      </div>

      {summary.last_order && <LastOrder order={summary.last_order} />}
    </div>
  );
}

const TONES = {
  plain: "bg-white text-ink border-ink",
  pending: "bg-tag text-ink border-tag-edge",
  completed: "bg-ink text-white border-ink",
  cancelled: "bg-white text-alert border-alert",
} as const;

function Counter({ label, value, tone }: { label: string; value: number; tone: keyof typeof TONES }) {
  return (
    <div className={`flex flex-col-reverse border-[1.5px] border-b-0 px-4 pb-3 pt-2.5 ${TONES[tone]}`}>
      <dt className="text-[13px] font-semibold uppercase tracking-[0.06em]">{label}</dt>
      <dd className="font-display text-[44px] font-bold leading-none">{value}</dd>
    </div>
  );
}

function LastOrder({ order }: { order: OrderSummary }) {
  const cancelled = order.status === "CANCELLED";
  return (
    <SidePanel label="Ostatnie zamówienie" title="Ostatnie zamówienie">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">{order.order_number}</span>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-[14px] text-ink-soft">
          {formatDate(order.created_at)} · {formatPieces(order.items_count)}
        </p>
      </div>
      <SumTag value={order.total_amount} struck={cancelled} className="mx-4 mb-4" />
      <div className="px-4 pb-4">
        <ButtonLink variant="secondary" block href={`/orders/${order.id}`}>
          Szczegóły zamówienia
        </ButtonLink>
      </div>
    </SidePanel>
  );
}
