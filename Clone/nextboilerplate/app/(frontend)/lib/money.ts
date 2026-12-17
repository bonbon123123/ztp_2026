// Ceny po polsku: "1 234,50 zł". Do cenówki rozbijamy kwotę na złote i grosze.

const PLN = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPrice = (value: number) => `${PLN.format(value)} zł`;

export function splitPrice(value: number) {
  const [zl, gr] = PLN.format(value).split(",");
  return { zl, gr };
}

/** Wpis użytkownika "12,50" albo "12.50" → liczba; puste pole → null. */
export function parsePrice(raw: string): number | null {
  const cleaned = raw.replace(/\s/g, "").replace(",", ".");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
