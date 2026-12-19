"use client";
import { useEffect, useState } from "react";
import { apiGet, errorText } from "../../lib/apiClient";
import { plural } from "../../lib/orders";
import type { OrderSummary } from "../../lib/types";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";
import { ButtonLink } from "../../components/Button";
import { PageTitle } from "../../components/Panel";
import { OrdersTable } from "../../components/OrdersTable";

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
    <section aria-labelledby="orders-title">
      <div className="mb-4 flex items-baseline justify-between">
        <PageTitle id="orders-title">Zamówienia</PageTitle>
        {orders && orders.length > 0 && <span className="text-ink-soft">{orders.length} {plural(orders.length, "zamówienie", "zamówienia", "zamówień")}</span>}
      </div>

      {error && !orders ? (
        <ErrorState message={error} onRetry={() => setReload((r) => r + 1)} />
      ) : !orders ? (
        <LoadingState message="Wczytywanie zamówień…" />
      ) : orders.length === 0 ? (
        <EmptyState title="Nie masz jeszcze zamówień">
          Dodaj produkty z{" "}
          <ButtonLink variant="plain" href="/products" className="text-ink">
            półki
          </ButtonLink>{" "}
          i złóż zamówienie w koszyku.
        </EmptyState>
      ) : (
        <OrdersTable orders={orders} />
      )}
    </section>
  );
}
