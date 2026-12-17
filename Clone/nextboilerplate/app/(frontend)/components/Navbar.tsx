"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { apiPost } from "../lib/apiClient";
import type { User } from "../lib/types";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/products", label: "Produkty" },
  { href: "/cart", label: "Koszyk" },
  { href: "/orders", label: "Zamówienia" },
];

export function Navbar({ user, cartCount }: { user: User; cartCount: number | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    try {
      await apiPost("/auth/logout");
    } catch {
      /* nawet gdy serwer nie odpowie, cookie i tak zostanie usunięte przy następnym logowaniu */
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="on-dark flex h-14 items-center gap-1 bg-ink px-8 text-white">
      <Link href="/dashboard" className="mr-8 font-display text-[22px] font-bold uppercase tracking-[0.04em]">
        Sklep ZTP
      </Link>
      <nav aria-label="Główna" className="flex gap-1">
        {LINKS.map((l) => {
          const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`px-3.5 py-2 transition-colors ${
                active ? "bg-tag font-semibold text-ink" : "text-on-dark-soft hover:bg-white/10 hover:text-white"
              }`}
            >
              {l.label}
              {l.href === "/cart" && cartCount !== null && (
                <>
                  <span className="ml-1.5 tabular-nums" aria-hidden="true">
                    ({cartCount})
                  </span>
                  <span className="sr-only">, {cartCount} szt.</span>
                </>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex items-center gap-5 text-[14px] text-on-dark-soft">
        <span title="Zalogowany użytkownik">{user.email}</span>
        <button
          type="button"
          onClick={logout}
          disabled={leaving}
          className="underline underline-offset-[3px] hover:text-white disabled:opacity-60"
        >
          {leaving ? "Wylogowywanie…" : "Wyloguj"}
        </button>
      </div>
    </header>
  );
}
