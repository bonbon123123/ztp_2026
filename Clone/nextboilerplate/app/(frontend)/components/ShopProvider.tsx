"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiGet } from "../lib/apiClient";
import { useCurrentUser } from "../lib/useCurrentUser";
import type { Cart, User } from "../lib/types";
import { Navbar } from "./Navbar";
import { ErrorState, LoadingState } from "./States";

type ShopContext = {
  user: User;
  cart: Cart | null;
  setCart: (cart: Cart) => void;
  refreshCart: () => Promise<void>;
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

  const refreshCart = useCallback(async () => {
    setCart(await apiGet<Cart>("/cart"));
  }, []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    apiGet<Cart>("/cart")
      .then((c) => alive && setCart(c))
      .catch(() => {
        /* licznik w navbarze nie jest krytyczny; widok koszyka pokaże błąd sam */
      });
    return () => {
      alive = false;
    };
  }, [user]);

  return (
    <div className="shop flex min-h-screen flex-1 flex-col bg-white">
      {user ? (
        <Ctx.Provider value={{ user, cart, setCart, refreshCart }}>
          <Navbar user={user} cartCount={cart?.items_count ?? null} />
          <main className="flex-1 px-8 pb-16 pt-6">{children}</main>
        </Ctx.Provider>
      ) : (
        <>
          <div className="h-14 bg-ink" />
          <main className="px-8 pt-6">
            {error ? <ErrorState message={error} onRetry={retry} /> : <LoadingState label="Sprawdzanie sesji…" />}
          </main>
        </>
      )}
    </div>
  );
}
