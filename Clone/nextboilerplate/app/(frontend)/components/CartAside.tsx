"use client";
import { formatPrice } from "../lib/money";
import { EmptyState, ErrorState, LoadingState } from "./States";
import { CheckoutButton } from "./CheckoutButton";
import { ButtonLink } from "./Button";
import { SidePanel, SumTag } from "./Panel";
import type { Cart } from "../lib/types";

/** Podgląd koszyka obok półki: pozycje, suma jako cenówka, złożenie zamówienia i przejście do koszyka. */
export function CartAside({ cart, error, onRetry }: { cart: Cart | null; error: string | null; onRetry: () => void }) {
  return (
    <SidePanel label="Koszyk" title="Koszyk">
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
            <li key={i.item_id} className="flex justify-between gap-3 border-b border-line px-4 py-3">
              <span className="font-semibold">
                {i.product_name} <span className="font-normal text-ink-soft">×{i.quantity}</span>
              </span>
              <span className="shrink-0 font-semibold">{formatPrice(i.line_total)}</span>
            </li>
          ))}
        </ul>
      )}
      {cart && cart.items.length > 0 && <SumTag value={cart.total_amount} size="md" className="m-4" />}
      <div className="px-4 pb-4 pt-1">
        <CheckoutButton />
        <ButtonLink variant="secondary" block href="/cart" className="mt-2">
          Edytuj koszyk
        </ButtonLink>
      </div>
    </SidePanel>
  );
}
