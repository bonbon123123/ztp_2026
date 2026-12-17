"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiGet, apiPatch, apiPost, errorText } from "../../lib/apiClient";
import { parsePrice } from "../../lib/money";
import type { Product } from "../../lib/types";
import { useShop } from "../../components/ShopProvider";
import { ProductTag } from "../../components/ProductTag";
import { CartAside } from "../../components/CartAside";
import { EmptyState, ErrorState, LoadingState } from "../../components/States";

const PER_SHELF = 4;
const ALL = "";

type Message = { kind: "ok" | "error"; text: string };

export default function ProductsView() {
  const { cart, cartError, cartBusy, refreshCart, mutateCart } = useShop();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const [category, setCategory] = useState(ALL);
  const [search, setSearch] = useState("");
  const [priceFrom, setPriceFrom] = useState("");
  const [priceTo, setPriceTo] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [pendingId, setPendingId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Record<number, Message>>({});

  useEffect(() => {
    let alive = true;
    apiGet<Product[]>("/products")
      .then((p) => {
        if (!alive) return;
        setProducts(p);
        setLoadError(null);
      })
      .catch((e) => alive && setLoadError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [reload]);

  // Dane pochodne liczone tylko przy zmianie listy albo filtrów.
  const categories = useMemo(
    () => [...new Set((products ?? []).map((p) => p.category))].sort((a, b) => a.localeCompare(b, "pl")),
    [products]
  );

  const min = parsePrice(priceFrom);
  const max = parsePrice(priceTo);
  const priceInvalid = (priceFrom.trim() !== "" && min === null) || (priceTo.trim() !== "" && max === null);
  const rangeInverted = min !== null && max !== null && min > max;

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("pl");
    return (products ?? []).filter(
      (p) =>
        (category === ALL || p.category === category) &&
        (q === "" || p.name.toLocaleLowerCase("pl").includes(q)) &&
        (!onlyAvailable || p.quantity > 0) &&
        (min === null || p.price >= min) &&
        (max === null || p.price <= max)
    );
  }, [products, category, search, onlyAvailable, min, max]);

  const shelves = useMemo(() => {
    const rows: Product[][] = [];
    for (let i = 0; i < filtered.length; i += PER_SHELF) rows.push(filtered.slice(i, i + PER_SHELF));
    return rows;
  }, [filtered]);

  const filtersActive = category !== ALL || search !== "" || priceFrom !== "" || priceTo !== "" || onlyAvailable;

  function clearFilters() {
    setCategory(ALL);
    setSearch("");
    setPriceFrom("");
    setPriceTo("");
    setOnlyAvailable(false);
  }

  const inCartOf = useCallback(
    (productId: number) => cart?.items.find((i) => i.product_id === productId),
    [cart]
  );

  async function add(product: Product, quantity: number) {
    if (cartBusy || !cart) return;
    // Zmiany koszyka idą po kolei (mutateCart), a po każdej przychodzi świeży GET /cart,
    // więc "existing" jest liczone z aktualnego koszyka, nie z nieaktualnej kopii.
    const existing = inCartOf(product.id);
    setPendingId(product.id);
    setMessages(({ [product.id]: _old, ...rest }) => rest);
    try {
      const ran = await mutateCart(() =>
        // Produkt już w koszyku: backend przyjmuje go tylko raz, więc zwiększamy ilość pozycji.
        existing
          ? apiPatch(`/cart/items/${existing.item_id}`, { quantity: existing.quantity + quantity })
          : apiPost("/cart/items", { product_id: product.id, quantity })
      );
      if (ran) setMessages((m) => ({ ...m, [product.id]: { kind: "ok", text: `Dodano ${quantity} szt. do koszyka.` } }));
    } catch (e) {
      setMessages((m) => ({ ...m, [product.id]: { kind: "error", text: errorText(e) } }));
    } finally {
      setPendingId(null);
      setReload((n) => n + 1); // aktualny stan magazynu po każdej operacji
    }
  }

  const field = "h-[34px] border-[1.5px] border-ink bg-white px-2 text-[15px] font-normal text-ink rounded-none";
  const labelCls = "flex flex-col gap-1 text-[12px] font-semibold text-ink-soft";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-8">
      <section aria-labelledby="products-title">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h1 id="products-title" className="font-display text-[34px] font-bold uppercase tracking-[0.02em]">
            Produkty
          </h1>
          {products && (
            <div className="flex items-baseline gap-4 text-[14px]">
              <p className="text-ink-soft" aria-live="polite">
                {filtered.length === products.length
                  ? `${products.length} produktów`
                  : `${filtered.length} z ${products.length} produktów`}
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-semibold underline underline-offset-[3px] hover:no-underline"
                >
                  Wyczyść filtry
                </button>
              )}
            </div>
          )}
        </div>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="mb-5 flex flex-wrap items-end gap-3.5 border-b-2 border-ink pb-3.5"
        >
          <label className={labelCls}>
            Kategoria
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${field} w-44`}>
              <option value={ALL}>Wszystkie</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={`${labelCls} min-w-48 flex-1`}>
            Szukaj po nazwie
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="np. rogal"
              className={`${field} placeholder:text-placeholder`}
            />
          </label>
          <label className={labelCls}>
            Cena od (zł)
            <input
              inputMode="decimal"
              value={priceFrom}
              onChange={(e) => setPriceFrom(e.target.value)}
              placeholder="0,00"
              aria-invalid={priceInvalid || rangeInverted || undefined}
              className={`${field} w-24 placeholder:text-placeholder`}
            />
          </label>
          <label className={labelCls}>
            Cena do (zł)
            <input
              inputMode="decimal"
              value={priceTo}
              onChange={(e) => setPriceTo(e.target.value)}
              placeholder="bez limitu"
              aria-invalid={priceInvalid || rangeInverted || undefined}
              className={`${field} w-24 placeholder:text-placeholder`}
            />
          </label>
          <label className="flex h-[34px] items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-[18px] w-[18px]"
            />
            Tylko dostępne
          </label>
          {(priceInvalid || rangeInverted) && (
            <p role="alert" className="basis-full text-[13px] font-semibold text-alert">
              {priceInvalid ? "Cena musi być liczbą, np. 12,50." : "Cena od jest większa niż cena do."}
            </p>
          )}
        </form>

        {loadError && !products ? (
          <ErrorState message={loadError} onRetry={() => setReload((n) => n + 1)} />
        ) : !products ? (
          <LoadingState message="Wczytywanie produktów…" />
        ) : products.length === 0 ? (
          <EmptyState title="Półki są puste">W sklepie nie ma jeszcze żadnych produktów.</EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState title="Nic nie pasuje do filtrów">
            Zmień kryteria albo{" "}
            <button type="button" onClick={clearFilters} className="font-semibold text-ink underline underline-offset-[3px]">
              wyczyść filtry
            </button>
            .
          </EmptyState>
        ) : (
          <div>
            {loadError && <ErrorState message={`Nie udało się odświeżyć stanów: ${loadError}`} />}
            {shelves.map((row, i) => (
              <div key={i}>
                <div className="grid grid-cols-4 gap-x-5">
                  {row.map((p) => (
                    <ProductTag
                      key={p.id}
                      product={p}
                      inCart={inCartOf(p.id)?.quantity ?? 0}
                      busy={pendingId === p.id}
                      locked={cartBusy}
                      cartUnavailable={!cart}
                      message={messages[p.id] ?? null}
                      onAdd={(q) => add(p, q)}
                    />
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="-mx-2 mb-6 h-3.5 border-b-[3px] border-t-2 border-b-rail-dark border-t-rail-edge bg-rail"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <CartAside cart={cart} error={cartError} onRetry={refreshCart} />
    </div>
  );
}
