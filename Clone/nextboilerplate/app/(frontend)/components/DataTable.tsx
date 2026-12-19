import type { ComponentProps, ReactNode } from "react";

// Szkielet tabel sklepu (koszyk, zamówienie, lista zamówień): ramka, stałe szerokości kolumn
// (table-fixed, żeby kolumny nie skakały między stanami), nagłówek drobnym drukiem i wiersze z linią.

type Align = "left" | "right" | "center";
const ALIGN: Record<Align, string> = { left: "", right: "text-right", center: "text-center" };

export type Column = {
  label: ReactNode;
  /** Klasa szerokości, np. "w-[44%]" (pełny literał, żeby Tailwind ją znalazł). */
  width: string;
  align?: Align;
  /** Nagłówek tylko dla czytnika ekranu (np. kolumna akcji). */
  srOnly?: boolean;
};

export function DataTable({ columns, children }: { columns: Column[]; children: ReactNode }) {
  return (
    <table className="w-full table-fixed border-collapse border-[1.5px] border-ink bg-white">
      <colgroup>
        {columns.map((c, i) => (
          <col key={i} className={c.width} />
        ))}
      </colgroup>
      <thead>
        <tr className="border-b-[1.5px] border-ink text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
          {columns.map((c, i) => (
            <th key={i} scope="col" className={`px-4 py-2.5 font-semibold ${ALIGN[c.align ?? "left"]}`}>
              {c.srOnly ? <span className="sr-only">{c.label}</span> : c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export function Tr({ hover = false, className = "", ...rest }: ComponentProps<"tr"> & { hover?: boolean }) {
  return <tr className={`border-b border-line last:border-b-0 ${hover ? "hover:bg-rail/60" : ""} ${className}`} {...rest} />;
}

export function Td({ align = "left", className = "", ...rest }: ComponentProps<"td"> & { align?: Align }) {
  return <td className={`px-4 py-3 ${ALIGN[align]} ${className}`} {...rest} />;
}
