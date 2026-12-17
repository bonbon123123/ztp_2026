"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { apiGet, errorText } from "../lib/apiClient";
import { useCurrentUser } from "../lib/useCurrentUser";
import type { Cart, User } from "../lib/types";
import { Navbar } from "./Navbar";
import { ErrorState, LoadingState } from "./States";

type ShopContext = {
  user: User;
  cart: Cart | null;
  cartError: string | null;
  /** Trwa zmiana koszyka: kolejne zmiany czekają, aż ta się skończy. */
  cartBusy: boolean;
  refreshCart: () => Promise<void>;
  /** Odświeża koszyk, jeśli był już wczytany (wejście do widoku z innej strony); pierwszy odczyt robi provider. */
  revalidateCart: () => void;
  /** Jedna zmiana koszyka naraz; po niej świeży GET /cart. Zwraca false, gdy inna zmiana jeszcze trwa. */
  mutateCart: (op: () => Promise<unknown>) => Promise<boolean>;
};

const Ctx = createContext<ShopContext | null>(null);

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop poza ShopProvider");
  return ctx;
}

/** Chroniony układ sklepu: najpierw sesja (useCurrentUser), potem navbar z koszykiem i widok. */
export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { user, error, retry } = useCurrentUser();
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [cartBusy, setCartBusy] = useState(false);
  const busyRef = useRef(false);
  const requestRef = useRef(0);

  // Ostatni wysłany GET wygrywa: starsza odpowiedź nie nadpisze nowszej.
  const refreshCart = useCallback(async () => {
    const id = ++requestRef.current;
    try {
      const c = await apiGet<Cart>("/cart");
      if (id !== requestRef.current) return;
      setCart(c);
      setCartError(null);
    } catch (e) {
      if (id !== requestRef.current) return;
      setCartError(errorText(e));
    }
  }, []);

  const revalidateCart = useCallback(() => {
    if (requestRef.current > 0) void refreshCart();
  }, [refreshCart]);

  const mutateCart = useCallback(
    async (op: () => Promise<unknown>) => {
      if (busyRef.current) return false;
      busyRef.current = true;
      setCartBusy(true);
      try {
        await op();
        return true;
      } finally {
        await refreshCart();
        busyRef.current = false;
        setCartBusy(false);
      }
    },
    [refreshCart]
  );

  // Pierwszy odczyt koszyka po potwierdzeniu sesji (ta sama zasada "ostatni GET wygrywa").
  useEffect(() => {
    if (!user) return;
    const id = ++requestRef.current;
    apiGet<Cart>("/cart")
      .then((c) => {
        if (id !== requestRef.current) return;
        setCart(c);
        setCartError(null);
      })
      .catch((e) => id === requestRef.current && setCartError(errorText(e)));
  }, [user]);

  return (
    <div className="shop flex min-h-screen flex-1 flex-col bg-white">
      {user ? (
        <Ctx.Provider value={{ user, cart, cartError, cartBusy, refreshCart, revalidateCart, mutateCart }}>
          <Navbar user={user} cartCount={cart?.items_count ?? null} />
          <main className="flex-1 px-8 pb-16 pt-6">{children}</main>
        </Ctx.Provider>
      ) : (
        <>
          <div className="h-14 bg-ink" />
          <main className="px-8 pt-6">
            {error ? <ErrorState message={error} onRetry={retry} /> : <LoadingState message="Sprawdzanie sesji…" />}
          </main>
        </>
      )}
    </div>
  );
}
