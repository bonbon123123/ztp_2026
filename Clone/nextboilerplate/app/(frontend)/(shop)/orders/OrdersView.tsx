"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiGet, errorText } from "../../lib/apiClient";
import { formatPrice } from "../../lib/money";
import { formatDate, formatPieces, plural } from "../../lib/orders";
import type { OrderSummary } from "../../lib/types";
import { StatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";

export default function OrdersView() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    apiGet<OrderSummary[]>("/orders")
      .then((o) => {
        if (!alive) return;
        setOrders(o);
        setError(null);
      })
      .catch((e) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [reload]);

  return (
    <section aria-labelledby="orders-title" className="max-w-[1016px]">
      <div className="mb-4 flex items-baseline justify-between">
        <h1 id="orders-title" className="font-display text-[34px] font-bold uppercase tracking-[0.02em]">
          Zamówienia
        </h1>
        {orders && orders.length > 0 && <span className="text-ink-soft">{orders.length} {plural(orders.length, "zamówienie", "zamówienia", "zamówień")}</span>}
      </div>

      {error && !orders ? (
        <ErrorState message={error} onRetry={() => setReload((r) => r + 1)} />
      ) : !orders ? (
        <LoadingState message="Wczytywanie zamówień…" />
      ) : orders.length === 0 ? (
        <EmptyState title="Nie masz jeszcze zamówień">
          Dodaj produkty z{" "}
          <Link href="/products" className="font-semibold text-ink underline">
            półki
          </Link>{" "}
          i złóż zamówienie w koszyku.
        </EmptyState>
      ) : (
        <table className="w-full border-collapse border-[1.5px] border-ink bg-white">
          <thead>
            <tr className="border-b-[1.5px] border-ink text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
              <th className="px-4 py-2.5 font-semibold">Numer</th>
              <th className="px-4 py-2.5 font-semibold">Złożone</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 text-right font-semibold">Produkty</th>
              <th className="px-4 py-2.5 text-right font-semibold">Suma</th>
              <th className="w-px px-4 py-2.5">
                <span className="sr-only">Szczegóły</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-[#ddd] last:border-b-0 hover:bg-rail/60">
                <td className="px-4 py-3">
                  <Link href={`/orders/${o.id}`} className="font-semibold underline-offset-[3px] hover:underline">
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
                <td className="px-4 py-3">
                  {/* Jedno miejsce fokusu na wiersz (numer); ten link tylko dla myszy. */}
                  <Link
                    href={`/orders/${o.id}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="whitespace-nowrap font-semibold underline underline-offset-[3px] hover:no-underline"
                  >
                    Szczegóły
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
