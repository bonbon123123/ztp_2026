"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiGet, errorText } from "../../lib/apiClient";
import { formatPrice } from "../../lib/money";
import { formatDate, formatPieces } from "../../lib/orders";
import type { DashboardSummary, OrderSummary } from "../../lib/types";
import { useShop } from "../../components/ShopProvider";
import { PriceTag } from "../../components/PriceTag";
import { StatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";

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
      <h1 className="font-display text-[34px] font-bold uppercase tracking-[0.02em]">Dashboard</h1>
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
      <div aria-hidden="true" className="-mx-2 h-3.5 border-b-[3px] border-t-2 border-b-rail-dark border-t-rail-edge bg-rail" />
    </div>
  );

  if (summary.total_orders === 0) {
    return (
      <section>
        {heading}
        <EmptyState title="Nie masz jeszcze zamówień">
          <p>Wybierz produkty z półki, a zamówienia pojawią się tutaj.</p>
          <Link
            href="/products"
            className="mt-4 inline-block bg-ink px-5 py-3 font-display text-lg font-bold uppercase tracking-[0.06em] text-tag hover:bg-ink-hover"
          >
            Przejdź do produktów
          </Link>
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
            <Link href="/orders" className="font-semibold underline underline-offset-[3px] hover:no-underline">
              Wszystkie zamówienia
            </Link>
          </div>
          {earlier.length > 0 ? (
            <RecentOrders orders={earlier} />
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

function RecentOrders({ orders }: { orders: OrderSummary[] }) {
  return (
    <table className="w-full table-fixed border-collapse border-[1.5px] border-ink bg-white">
      <colgroup>
        <col className="w-[28%]" />
        <col className="w-[22%]" />
        <col className="w-[22%]" />
        <col className="w-[14%]" />
        <col className="w-[14%]" />
      </colgroup>
      <thead>
        <tr className="border-b-[1.5px] border-ink text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
          <th className="px-4 py-2.5 font-semibold">Numer</th>
          <th className="px-4 py-2.5 font-semibold">Złożone</th>
          <th className="px-4 py-2.5 font-semibold">Status</th>
          <th className="px-4 py-2.5 text-right font-semibold">Produkty</th>
          <th className="px-4 py-2.5 text-right font-semibold">Suma</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id} className="border-b border-line last:border-b-0 hover:bg-rail/60">
            <td className="px-4 py-3">
              <Link href={`/orders/${o.id}`} className="font-semibold underline underline-offset-[3px] hover:no-underline">
                <span className="sr-only">Zamówienie </span>
                {o.order_number}
              </Link>
            </td>
            <td className="px-4 py-3 text-ink-soft">{formatDate(o.created_at)}</td>
            <td className="px-4 py-3">
              <StatusBadge status={o.status} />
            </td>
            <td className="px-4 py-3 text-right">{formatPieces(o.items_count)}</td>
            <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total_amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LastOrder({ order }: { order: OrderSummary }) {
  const cancelled = order.status === "CANCELLED";
  return (
    <aside aria-label="Ostatnie zamówienie" className="sticky top-6 self-start border-[1.5px] border-ink bg-white">
      <h2 className="border-b-[1.5px] border-ink px-4 py-2.5 font-display text-2xl font-bold uppercase tracking-[0.03em]">
        Ostatnie zamówienie
      </h2>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">{order.order_number}</span>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-[14px] text-ink-soft">
          {formatDate(order.created_at)} · {formatPieces(order.items_count)}
        </p>
      </div>
      <div
        className={`mx-4 mb-4 flex items-end justify-between px-4 pb-3 pt-2.5 ${cancelled ? "bg-off text-ink-soft" : "bg-tag"}`}
      >
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em]">Suma</span>
        <PriceTag value={order.total_amount} size="lg" struck={cancelled} />
      </div>
      <div className="px-4 pb-4">
        <Link
          href={`/orders/${order.id}`}
          className="block border-[1.5px] border-ink py-2.5 text-center font-semibold hover:bg-rail"
        >
          Szczegóły zamówienia
        </Link>
      </div>
    </aside>
  );
}
