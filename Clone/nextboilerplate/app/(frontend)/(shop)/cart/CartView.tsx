"use client";
import { useEffect, useState } from "react";
import { apiDelete, apiPatch, errorText } from "../../lib/apiClient";
import { formatPrice } from "../../lib/money";
import type { CartItem } from "../../lib/types";
import { useShop } from "../../components/ShopProvider";
import { Icon } from "../../components/Icon";
import { CheckoutButton } from "../../components/CheckoutButton";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";
import { Button, ButtonLink } from "../../components/Button";
import { PageTitle, PanelFacts, SidePanel, SumTag } from "../../components/Panel";
import { DataTable, Td, Tr } from "../../components/DataTable";

export default function CartView() {
  const { cart, cartError: loadError, cartBusy, refreshCart, revalidateCart, mutateCart } = useShop();
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingItem, setPendingItem] = useState<number | null>(null);

  // Świeży koszyk przy każdym wejściu do widoku z innej strony. Przy pierwszym wczytaniu strony
  // GET /cart wysyła już ShopProvider, więc drugi identyczny nie jest potrzebny.
  useEffect(() => {
    revalidateCart();
  }, [revalidateCart]);

  // Po każdej operacji mutateCart pobiera koszyk od nowa (GET /cart), także po błędzie.
  async function run(itemId: number, op: () => Promise<unknown>) {
    if (cartBusy) return;
    setPendingItem(itemId);
    setActionError(null);
    try {
      await mutateCart(op);
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setPendingItem(null);
    }
  }

  const changeQuantity = (item: CartItem, quantity: number) =>
    run(item.item_id, () => apiPatch(`/cart/items/${item.item_id}`, { quantity }));

  const remove = (item: CartItem) => run(item.item_id, () => apiDelete(`/cart/items/${item.item_id}`));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <section aria-labelledby="cart-title">
        <PageTitle id="cart-title" className="mb-2.5">
          Koszyk
        </PageTitle>

        {actionError && (
          <div className="mb-4">
            <ErrorState message={actionError} />
          </div>
        )}

        {loadError && !cart ? (
          <ErrorState message={loadError} onRetry={refreshCart} />
        ) : !cart ? (
          <LoadingState message="Wczytywanie koszyka…" />
        ) : cart.items.length === 0 ? (
          <EmptyState title="Koszyk jest pusty">
            Wybierz coś z{" "}
            <ButtonLink variant="inline" href="/products" className="underline-offset-[3px]">
              półki z produktami
            </ButtonLink>
            .
          </EmptyState>
        ) : (
          <DataTable
            columns={[
              { label: "Produkt", width: "w-[44%]" },
              { label: "Cena za szt.", width: "w-[18%]", align: "right" },
              { label: "Ilość", width: "w-[18%]", align: "center" },
              { label: "Wartość", width: "w-[10%]", align: "right" },
              { label: "Akcje", width: "w-[10%]", srOnly: true },
            ]}
          >
            {cart.items.map((item) => (
                <CartRow
                  key={item.item_id}
                  item={item}
                  busy={pendingItem === item.item_id}
                  locked={cartBusy}
                  onQuantity={(q) => changeQuantity(item, q)}
                  onRemove={() => remove(item)}
                />
              ))}
          </DataTable>
        )}
      </section>

      <SidePanel label="Podsumowanie koszyka" title="Podsumowanie">
        <PanelFacts
          items={[
            ["Pozycje", cart ? cart.items.length : "–"],
            ["Liczba sztuk", cart ? cart.items_count : "–"],
          ]}
        />
        <SumTag value={cart?.total_amount ?? 0} className="mx-4 mb-4" />
        <div className="px-4 pb-4">
          <CheckoutButton />
          <ButtonLink variant="secondary" block href="/products" className="mt-2">
            Wróć do produktów
          </ButtonLink>
        </div>
      </SidePanel>
    </div>
  );
}

function CartRow({
  item,
  busy,
  locked,
  onQuantity,
  onRemove,
}: {
  item: CartItem;
  /** Ten wiersz właśnie się zmienia. */
  busy: boolean;
  /** Trwa jakakolwiek zmiana koszyka: kontrolki zostają w fokusie (aria-disabled), ale nic nie wysyłają. */
  locked: boolean;
  onQuantity: (q: number) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(item.quantity);
  const inputId = `cart-qty-${item.item_id}`;
  const canDecrease = item.quantity > 1;
  const canIncrease = item.quantity < item.available_quantity;

  function commit() {
    if (draft === null || locked) return;
    const q = Number(draft);
    setDraft(null);
    if (Number.isInteger(q) && q >= 1 && q !== item.quantity) onQuantity(q);
  }

  // aria-disabled zamiast disabled: przycisk z fokusem nie gubi go, gdy na chwilę przestaje działać.
  return (
    <Tr className={busy ? "opacity-60" : ""} aria-busy={busy || undefined}>
      <Td>
        <span className="font-semibold">{item.product_name}</span>
        <span className="block text-[12px] text-ink-soft">w magazynie: {item.available_quantity} szt.</span>
      </Td>
      <Td align="right">{formatPrice(item.unit_price)}</Td>
      <Td>
        <div className="flex items-center justify-center">
          <Button
            variant="stepper"
            onClick={() => !locked && canDecrease && onQuantity(item.quantity - 1)}
            aria-disabled={locked || !canDecrease || undefined}
            aria-label={`Zmniejsz ilość: ${item.product_name}`}
          >
            <Icon name="minus" />
          </Button>
          <label htmlFor={inputId} className="sr-only">
            Ilość: {item.product_name}
          </label>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={1}
            value={value}
            aria-disabled={locked || undefined}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            className="h-[34px] w-14 border-y-[1.5px] border-ink bg-white text-center font-semibold"
          />
          <Button
            variant="stepper"
            onClick={() => !locked && canIncrease && onQuantity(item.quantity + 1)}
            aria-disabled={locked || !canIncrease || undefined}
            aria-label={`Zwiększ ilość: ${item.product_name}`}
          >
            <Icon name="plus" />
          </Button>
        </div>
      </Td>
      <Td align="right" className="font-semibold">
        {formatPrice(item.line_total)}
      </Td>
      <Td>
        <button
          type="button"
          onClick={() => !locked && onRemove()}
          aria-disabled={locked || undefined}
          className="flex items-center gap-1.5 font-semibold hover:text-alert aria-disabled:cursor-wait aria-disabled:opacity-60"
        >
          <Icon name="remove" size={14} />
          Usuń
          <span className="sr-only">: {item.product_name}</span>
        </button>
      </Td>
    </Tr>
  );
}
