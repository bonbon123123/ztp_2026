import type { OrderStatus } from "./types";

// Statusy zamówienia po polsku i daty w polskim formacie.

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "W realizacji",
  COMPLETED: "Zrealizowane",
  CANCELLED: "Anulowane",
};

const DATE = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Warsaw",
});

export const formatDate = (iso: string) => DATE.format(new Date(iso));

/** "3 szt." — liczba sztuk z polską formą skrótu (skrót jest nieodmienny). */
export const formatPieces = (n: number) => `${n} szt.`;

/** Polska odmiana po liczebniku: 1 zamówienie, 2–4 zamówienia, 5+ zamówień (12–14 też "zamówień"). */
export function plural(n: number, one: string, few: string, many: string) {
  if (n === 1) return one;
  const d = n % 10;
  const t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
}
