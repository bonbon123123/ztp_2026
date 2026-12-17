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
      <section className="max-w-[1016px]">
        {heading}
        <ErrorState message={`Nie udało się wczytać podsumowania. ${error}`} onRetry={() => setReload((r) => r + 1)} />
      </section>
    );
  }
  if (!summary) {
    return (
      <section className="max-w-[1016px]">
        {heading}
        <LoadingState message="Wczytywanie podsumowania…" />
      </section>
    );
  }

  const counters = (
    <dl aria-label="Liczba zamówień według statusu" className="mb-8 grid grid-cols-4 border-[1.5px] border-ink bg-white">
      <Counter label="Wszystkie zamówienia" value={summary.total_orders} />
      <Counter label="W realizacji" value={summary.pending_orders} />
      <Counter label="Zrealizowane" value={summary.completed_orders} />
      <Counter label="Anulowane" value={summary.cancelled_orders} alert />
    </dl>
  );

  if (summary.total_orders === 0) {
    return (
      <section className="max-w-[1016px]">
        {heading}
        {counters}
        <EmptyState title="Nie masz jeszcze zamówień">
          <p>Wybierz produkty z półki, a zamówienia pojawią się tutaj.</p>
          <Link
            href="/products"
            className="mt-4 inline-block bg-ink px-5 py-3 font-display text-lg font-bold uppercase tracking-[0.06em] text-tag hover:bg-[#333]"
          >
            Przejdź do produktów
          </Link>
        </EmptyState>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <div>
        {heading}
        {counters}
        <section aria-labelledby="recent-title">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2 id="recent-title" className="font-display text-2xl font-bold uppercase tracking-[0.03em]">
              Ostatnie zamówienia
            </h2>
            <Link href="/orders" className="font-semibold underline underline-offset-[3px] hover:no-underline">
              Wszystkie zamówienia
            </Link>
          </div>
          <RecentOrders orders={summary.recent_orders} />
        </section>
      </div>

      {summary.last_order && <LastOrder order={summary.last_order} />}
    </div>
  );
}

function Counter({ label, value, alert = false }: { label: string; value: number; alert?: boolean }) {
  return (
    <div className="flex flex-col-reverse border-r-[1.5px] border-ink px-4 pb-3 pt-2.5 last:border-r-0">
      <dt className="text-[13px] font-semibold uppercase tracking-[0.06em] text-ink-soft">{label}</dt>
      <dd className={`font-display text-[44px] font-bold leading-none ${alert && value > 0 ? "text-alert" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function RecentOrders({ orders }: { orders: OrderSummary[] }) {
  return (
    <table className="w-full border-collapse border-[1.5px] border-ink bg-white">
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
          <tr key={o.id} className="border-b border-[#ddd] last:border-b-0 hover:bg-rail/60">
            <td className="px-4 py-3">
              <Link href={`/orders/${o.id}`} className="font-semibold underline underline-offset-[3px] hover:no-underline">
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
