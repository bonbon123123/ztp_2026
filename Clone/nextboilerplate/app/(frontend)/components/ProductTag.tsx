"use client";
import { useState } from "react";
import { PriceTag } from "./PriceTag";
import type { Product } from "../lib/types";

const LOW_STOCK = 3;

type Props = {
  product: Product;
  inCart: number;
  /** Ta cenówka właśnie dodaje do koszyka. */
  busy: boolean;
  /** Trwa inna zmiana koszyka: przycisk zostaje w fokusie, ale nic nie wysyła. */
  locked: boolean;
  /** Koszyk się nie wczytał: nie wiemy, ile sztuk już jest, więc nie dodajemy. */
  cartUnavailable: boolean;
  message: { kind: "ok" | "error"; text: string } | null;
  onAdd: (quantity: number) => void;
};

/** Cenówka produktu: cena, drobny druk (cena za szt., kategoria, stan) i dodawanie do koszyka. */
export function ProductTag({ product, inCart, busy, locked, cartUnavailable, message, onAdd }: Props) {
  const [raw, setRaw] = useState("1");
  const [localError, setLocalError] = useState<string | null>(null);

  const outOfStock = product.quantity <= 0;
  const addable = Math.max(0, product.quantity - inCart);
  const blocked = outOfStock || addable === 0 || cartUnavailable; // stany trwałe: prawdziwe disabled
  const waiting = busy || locked;
  const inputId = `qty-${product.id}`;
  const errorId = `qty-err-${product.id}`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked || busy || blocked) return;
    const qty = Number(raw);
    if (!Number.isInteger(qty) || qty < 1) {
      setLocalError("Podaj liczbę sztuk: co najmniej 1.");
      return;
    }
    if (qty > addable) {
      setLocalError(
        inCart > 0
          ? `Możesz dodać najwyżej ${addable} szt. (${inCart} szt. już w koszyku, w magazynie ${product.quantity}).`
          : `Maks. ${addable} szt.: tyle jest w magazynie.`
      );
      return;
    }
    setLocalError(null);
    onAdd(qty);
    setRaw("1");
  }

  const error = localError ?? (message?.kind === "error" ? message.text : null);

  return (
    <article
      aria-label={product.name}
      className={`relative flex flex-col border-b border-tag-edge px-3.5 pb-3.5 pt-3 ${
        outOfStock ? "border-rail-edge bg-off text-ink-soft" : "bg-tag"
      }`}
    >
      {/* Dziurka cenówki do zawieszenia na haczyku: tylko ozdoba. */}
      <span
        aria-hidden="true"
        className={`absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border bg-white ${
          outOfStock ? "border-rail-edge" : "border-tag-edge"
        }`}
      />
      <h2 className="pr-5 text-[15px] font-semibold leading-snug">{product.name}</h2>
      {outOfStock && (
        <span className="absolute right-3 top-11 -rotate-6 bg-ink px-2 font-display text-lg font-bold tracking-[0.1em] text-white">
          BRAK
        </span>
      )}
      <div className="mt-1.5">
        <PriceTag value={product.price} struck={outOfStock} />
      </div>
      <div className="mt-1 flex justify-between gap-2 text-[12px] leading-tight">
        <span>cena za szt. · {product.category}</span>
        <span className="shrink-0 font-semibold">
          {outOfStock ? "0 szt." : product.quantity <= LOW_STOCK ? `ostatnie ${product.quantity} szt.` : `${product.quantity} szt.`}
        </span>
      </div>
      {inCart > 0 && <p className="mt-1 text-[12px] font-semibold">W koszyku: {inCart} szt.</p>}

      <form onSubmit={submit} noValidate className="mt-auto pt-4">
        <div className="flex gap-1.5">
          {!blocked && (
            <>
              <label htmlFor={inputId} className="sr-only">
                Liczba sztuk: {product.name}
              </label>
              <input
                id={inputId}
                type="number"
                inputMode="numeric"
                min={1}
                max={addable || undefined}
                value={raw}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => {
                  setRaw(e.target.value);
                  setLocalError(null);
                }}
                className={`h-[34px] w-14 shrink-0 bg-white text-center outline-offset-0 ${
                  error ? "border-2 border-alert" : "border-[1.5px] border-ink"
                }`}
              />
            </>
          )}
          <button
            type="submit"
            disabled={blocked}
            aria-disabled={waiting || undefined}
            className="h-[34px] min-w-0 flex-1 whitespace-nowrap bg-ink px-2 font-display text-[15px] font-bold uppercase tracking-[0.06em] text-tag transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:bg-disabled disabled:text-ink-soft aria-disabled:cursor-wait aria-disabled:opacity-70"
          >
            {outOfStock
              ? "Niedostępny"
              : cartUnavailable
                ? "Brak koszyka"
                : addable === 0
                  ? "Maks. w koszyku"
                  : busy
                    ? "Dodawanie…"
                    : "Do koszyka"}
          </button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="mt-1.5 bg-alert px-1.5 py-0.5 text-[12px] font-semibold leading-snug text-white">
            {error}
          </p>
        )}
        {!error && message?.kind === "ok" && (
          <p role="status" className="mt-1.5 text-[12px] font-semibold leading-snug">
            {message.text}
          </p>
        )}
      </form>
    </article>
  );
}
