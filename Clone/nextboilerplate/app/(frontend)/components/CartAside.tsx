"use client";
import Link from "next/link";
import { PriceTag } from "./PriceTag";
import { formatPrice } from "../lib/money";
import { EmptyState, ErrorState, LoadingState } from "./States";
import { CheckoutButton } from "./CheckoutButton";
import type { Cart } from "../lib/types";

/** Podgląd koszyka obok półki: pozycje, suma jako cenówka, złożenie zamówienia i przejście do koszyka. */
export function CartAside({ cart, error, onRetry }: { cart: Cart | null; error: string | null; onRetry: () => void }) {
  return (
    <aside aria-label="Koszyk" className="sticky top-6 self-start border-[1.5px] border-ink bg-white">
      <h2 className="border-b-[1.5px] border-ink px-4 py-2.5 font-display text-2xl font-bold uppercase tracking-[0.03em]">
        Koszyk
      </h2>
      {error && (
        <div className="p-4">
          <ErrorState message={`Nie udało się wczytać koszyka. ${error}`} onRetry={onRetry} />
        </div>
      )}
      {!cart ? (
        !error && <LoadingState compact message="Wczytywanie koszyka…" />
      ) : cart.items.length === 0 ? (
        <EmptyState compact title="Koszyk jest pusty." description="Dodaj coś z półki." />
      ) : (
        <ul>
          {cart.items.map((i) => (
            <li key={i.item_id} className="flex justify-between gap-3 border-b border-[#ddd] px-4 py-3">
              <span className="font-semibold">
                {i.product_name} <span className="font-normal text-ink-soft">×{i.quantity}</span>
              </span>
              <span className="shrink-0 font-semibold">{formatPrice(i.line_total)}</span>
            </li>
          ))}
        </ul>
      )}
      {cart && cart.items.length > 0 && (
        <div className="m-4 flex items-end justify-between bg-tag px-4 pb-3 pt-2.5">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em]">Suma</span>
          <PriceTag value={cart.total_amount} size="md" />
        </div>
      )}
      <div className="px-4 pb-4 pt-1">
        <CheckoutButton />
        <Link
          href="/cart"
          className="mt-2 block border-[1.5px] border-ink py-2.5 text-center font-semibold hover:bg-rail"
        >
          Edytuj koszyk
        </Link>
      </div>
    </aside>
  );
}
