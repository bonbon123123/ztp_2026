"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiPost, errorText } from "../lib/apiClient";
import type { Order } from "../lib/types";
import { useShop } from "./ShopProvider";
import { ErrorState } from "./States";

/**
 * "Złóż zamówienie": POST /cart/checkout (jedna transakcja po stronie serwera: zamówienie, zdjęcie
 * z magazynu, wyczyszczenie koszyka). Idzie przez mutateCart, więc nie nakłada się na inne zmiany
 * koszyka, a po nim koszyk jest pobierany od nowa. Po sukcesie przejście do szczegółów zamówienia.
 */
export function CheckoutButton() {
  const { cart, cartBusy, mutateCart } = useShop();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const empty = !cart || cart.items.length === 0;
  const locked = cartBusy || placing;

  async function placeOrder() {
    if (locked || empty) return;
    setPlacing(true);
    setError(null);
    try {
      let placed: Order | null = null;
      const started = await mutateCart(async () => {
        placed = await apiPost<Order>("/cart/checkout");
        return placed;
      });
      const order = placed as Order | null;
      if (!started) {
        setError("Koszyk jeszcze się zapisuje. Spróbuj ponownie za chwilę.");
      } else if (order) {
        router.push(`/orders/${order.id}?nowe=1`);
        return; // przycisk zostaje w stanie "Składanie…" do przejścia na stronę zamówienia
      }
    } catch (e) {
      setError(errorText(e));
    }
    setPlacing(false);
  }

  return (
    <>
      {error && (
        <div className="mb-3">
          <ErrorState message={error} />
        </div>
      )}
      <button
        type="button"
        onClick={placeOrder}
        disabled={empty}
        aria-disabled={locked || undefined}
        className="block w-full bg-ink py-3 text-center font-display text-lg font-bold uppercase tracking-[0.06em] text-tag hover:bg-ink-hover disabled:cursor-not-allowed disabled:bg-off disabled:text-mute aria-disabled:cursor-wait"
      >
        {placing ? "Składanie zamówienia…" : "Złóż zamówienie"}
      </button>
    </>
  );
}
