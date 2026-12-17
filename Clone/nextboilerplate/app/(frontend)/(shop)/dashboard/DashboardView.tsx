"use client";
import Link from "next/link";
import { useShop } from "../../components/ShopProvider";

// Widok startowy po zalogowaniu. Podsumowanie zamówień (GET /orders/dashboard/summary) dochodzi w etapie 4.2.
export default function DashboardView() {
  const { user, cart } = useShop();
  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-[34px] font-bold uppercase tracking-[0.02em]">Dashboard</h1>
      <p className="mt-1 text-lg">
        Dzień dobry, {user.first_name} {user.last_name}.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/products"
          className="bg-ink px-5 py-3 font-display text-lg font-bold uppercase tracking-[0.06em] text-tag hover:bg-ink-soft"
        >
          Przejdź do produktów
        </Link>
        <Link href="/cart" className="border-[1.5px] border-ink px-5 py-3 font-semibold hover:bg-rail">
          Koszyk{cart ? `: ${cart.items_count} szt.` : ""}
        </Link>
      </div>
    </section>
  );
}
