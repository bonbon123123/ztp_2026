import { useId, type ReactNode } from "react";
import { PriceTag } from "./PriceTag";

// Elementy wspólne dla widoków: tytuł strony, panel boczny z paskiem tytułu, liczby w panelu,
// suma jako cenówka i listwa półki.

export function PageTitle({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <h1 id={id} className={`font-display text-[34px] font-bold uppercase tracking-[0.02em] ${className}`}>
      {children}
    </h1>
  );
}

/**
 * Panel obok treści (koszyk, podsumowanie, ostatnie zamówienie): biały, z ramką i paskiem tytułu.
 * Nazwą regionu jest tytuł (aria-labelledby). `label` tylko wtedy, gdy nazwa ma być dokładniejsza niż
 * tytuł (np. „Podsumowanie koszyka” przy tytule „Podsumowanie”).
 */
export function SidePanel({ label, title, children }: { label?: string; title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <aside
      aria-label={label}
      aria-labelledby={label ? undefined : titleId}
      className="sticky top-6 self-start border-[1.5px] border-ink bg-white"
    >
      <h2 id={titleId} className="border-b-[1.5px] border-ink px-4 py-2.5 font-display text-2xl font-bold uppercase tracking-[0.03em]">
        {title}
      </h2>
      {children}
    </aside>
  );
}

/** Lista „etykieta: wartość” w panelu (Pozycje, Liczba sztuk). */
export function PanelFacts({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="px-4 py-3">
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between py-1">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Suma jako cenówka. `struck`: anulowane — szare tło i przekreślona cena. */
export function SumTag({
  value,
  size = "lg",
  struck = false,
  className = "",
}: {
  value: number;
  size?: "md" | "lg";
  struck?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex items-end justify-between px-4 pb-3 pt-2.5 ${struck ? "bg-off text-ink-soft" : "bg-tag"} ${className}`}
    >
      <span className="text-[13px] font-semibold uppercase tracking-[0.08em]">Suma</span>
      <PriceTag value={value} size={size} struck={struck} />
    </div>
  );
}

/** Listwa półki pod rzędem cenówek (i pod licznikami na dashboardzie). Tylko ozdoba. */
export function ShelfRail({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`-mx-2 h-3.5 border-b-[3px] border-t-2 border-b-rail-dark border-t-rail-edge bg-rail ${className}`}
    />
  );
}
