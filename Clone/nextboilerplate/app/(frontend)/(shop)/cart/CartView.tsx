"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiDelete, apiGet, apiPatch, errorText } from "../../lib/apiClient";
import { formatPrice } from "../../lib/money";
import type { Cart, CartItem } from "../../lib/types";
import { useShop } from "../../components/ShopProvider";
import { Icon } from "../../components/Icon";
import { PriceTag } from "../../components/PriceTag";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";

export default function CartView() {
  const { setCart: setSharedCart } = useShop();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyItem, setBusyItem] = useState<number | null>(null);
  const [reload, setReload] = useState(0);

  // Zawsze świeży koszyk z serwera: przy wejściu, po ponowieniu i po każdej operacji.
  useEffect(() => {
    let alive = true;
    apiGet<Cart>("/cart")
      .then((c) => {
        if (!alive) return;
        setCart(c);
        setSharedCart(c);
        setLoadError(null);
      })
      .catch((e) => alive && setLoadError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [reload, setSharedCart]);

  async function run(itemId: number, op: () => Promise<Cart>) {
    setBusyItem(itemId);
    setActionError(null);
    try {
      const next = await op();
      setCart(next);
      setSharedCart(next);
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setBusyItem(null);
      setReload((n) => n + 1);
    }
  }

  const changeQuantity = (item: CartItem, quantity: number) =>
    run(item.item_id, () => apiPatch<Cart>(`/cart/items/${item.item_id}`, { quantity }));

  const remove = (item: CartItem) => run(item.item_id, () => apiDelete<Cart>(`/cart/items/${item.item_id}`));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <section aria-labelledby="cart-title">
        <h1 id="cart-title" className="mb-2.5 font-display text-[34px] font-bold uppercase tracking-[0.02em]">
          Koszyk
        </h1>

        {actionError && (
          <div className="mb-4">
            <ErrorState message={actionError} />
          </div>
        )}

        {loadError && !cart ? (
          <ErrorState message={loadError} onRetry={() => setReload((n) => n + 1)} />
        ) : !cart ? (
          <LoadingState label="Wczytywanie koszyka…" />
        ) : cart.items.length === 0 ? (
          <EmptyState title="Koszyk jest pusty">
            Wybierz coś z{" "}
            <Link href="/products" className="font-semibold text-ink underline underline-offset-[3px]">
              półki z produktami
            </Link>
            .
          </EmptyState>
        ) : (
          <table className="w-full border-collapse border-[1.5px] border-ink bg-white">
            <thead>
              <tr className="border-b-[1.5px] border-ink text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
                <th className="px-4 py-2.5 font-semibold">Produkt</th>
                <th className="px-4 py-2.5 text-right font-semibold">Cena za szt.</th>
                <th className="px-4 py-2.5 font-semibold">Ilość</th>
                <th className="px-4 py-2.5 text-right font-semibold">Wartość</th>
                <th className="w-px px-4 py-2.5">
                  <span className="sr-only">Akcje</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <CartRow
                  key={item.item_id}
                  item={item}
                  busy={busyItem === item.item_id}
                  onQuantity={(q) => changeQuantity(item, q)}
                  onRemove={() => remove(item)}
                />
              ))}
            </tbody>
          </table>
        )}
      </section>

      <aside aria-label="Podsumowanie koszyka" className="sticky top-6 self-start border-[1.5px] border-ink bg-white">
        <h2 className="border-b-[1.5px] border-ink px-4 py-2.5 font-display text-2xl font-bold uppercase tracking-[0.03em]">
          Podsumowanie
        </h2>
        <dl className="px-4 py-3">
          <div className="flex justify-between py-1">
            <dt className="text-ink-soft">Pozycje</dt>
            <dd className="font-semibold">{cart ? cart.items.length : "–"}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-ink-soft">Liczba sztuk</dt>
            <dd className="font-semibold">{cart ? cart.items_count : "–"}</dd>
          </div>
        </dl>
        <div className="mx-4 mb-4 flex items-end justify-between bg-tag px-4 pb-3 pt-2.5">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em]">Suma</span>
          <PriceTag value={cart?.total_amount ?? 0} size="lg" />
        </div>
        <div className="px-4 pb-4">
          <Link href="/products" className="block border-[1.5px] border-ink py-2.5 text-center font-semibold hover:bg-rail">
            Wróć do produktów
          </Link>
        </div>
      </aside>
    </div>
  );
}

function CartRow({
  item,
  busy,
  onQuantity,
  onRemove,
}: {
  item: CartItem;
  busy: boolean;
  onQuantity: (q: number) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(item.quantity);
  const inputId = `cart-qty-${item.item_id}`;

  function commit() {
    if (draft === null) return;
    const q = Number(draft);
    setDraft(null);
    if (Number.isInteger(q) && q >= 1 && q !== item.quantity) onQuantity(q);
  }

  const stepBtn =
    "flex h-[34px] w-[34px] items-center justify-center border-[1.5px] border-ink bg-white hover:bg-tag disabled:cursor-not-allowed disabled:border-rail-dark disabled:text-mute disabled:hover:bg-white";

  return (
    <tr className={`border-b border-[#ddd] last:border-b-0 ${busy ? "opacity-60" : ""}`} aria-busy={busy || undefined}>
      <td className="px-4 py-3">
        <span className="font-semibold">{item.product_name}</span>
        <span className="block text-[12px] text-ink-soft">w magazynie: {item.available_quantity} szt.</span>
      </td>
      <td className="px-4 py-3 text-right">{formatPrice(item.unit_price)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center">
          <button
            type="button"
            className={stepBtn}
            onClick={() => onQuantity(item.quantity - 1)}
            disabled={busy || item.quantity <= 1}
            aria-label={`Zmniejsz ilość: ${item.product_name}`}
          >
            <Icon name="minus" />
          </button>
          <label htmlFor={inputId} className="sr-only">
            Ilość: {item.product_name}
          </label>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={1}
            value={value}
            disabled={busy}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            className="h-[34px] w-14 border-y-[1.5px] border-ink bg-white text-center font-semibold"
          />
          <button
            type="button"
            className={stepBtn}
            onClick={() => onQuantity(item.quantity + 1)}
            disabled={busy || item.quantity >= item.available_quantity}
            aria-label={`Zwiększ ilość: ${item.product_name}`}
          >
            <Icon name="plus" />
          </button>
        </div>
      </td>
      <td className="px-4 py-3 text-right font-semibold">{formatPrice(item.line_total)}</td>
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onRemove}
          disabled={busy}
          className="flex items-center gap-1.5 font-semibold hover:text-alert disabled:opacity-60"
        >
          <Icon name="remove" size={14} />
          Usuń
          <span className="sr-only">: {item.product_name}</span>
        </button>
      </td>
    </tr>
  );
}
