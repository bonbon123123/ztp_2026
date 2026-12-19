import Link from "next/link";
import type { ComponentProps } from "react";

// Jeden zestaw przycisków sklepu: <Button> (akcja) i <ButtonLink> (nawigacja) mają te same warianty.
// Dodatkowe efekty dokłada się w miejscu użycia przez `className` (doklejane na końcu) albo propsy.
// `className` służy do rzeczy, których wariant nie ustawia (marginesy, szerokość, flex); klasy
// sprzeczne z wariantem (np. inny kolor tła) nie mają gwarantowanej kolejności w Tailwindzie.

const VARIANTS = {
  /** Główna akcja: czarny przycisk z żółtym napisem jak druk cenówki. */
  primary:
    "bg-ink text-center font-display font-bold uppercase tracking-[0.06em] text-tag transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:bg-disabled disabled:text-ink-soft aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-ink",
  /** Akcja drugorzędna: biała z czarną ramką. */
  secondary:
    "border-[1.5px] border-ink text-center font-semibold hover:bg-rail aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-transparent",
  /** Akcja nieodwracalna (anulowanie): jedyny czerwony przycisk. */
  danger:
    "border-[1.5px] border-alert text-center font-semibold text-alert hover:bg-alert hover:text-white aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:hover:bg-transparent aria-disabled:hover:text-alert",
  /** Samodzielna akcja tekstowa: podkreślenie znika po najechaniu („Wyczyść filtry”, „Spróbuj ponownie”, numer zamówienia). */
  plain: "font-semibold underline underline-offset-[3px] hover:no-underline aria-disabled:cursor-wait aria-disabled:opacity-60",
  /**
   * Link w środku zdania („półki z produktami”, „Zaloguj się”): stałe podkreślenie w kolorze druku.
   * Odsunięcie podkreślenia (`underline-offset-[3px]`) dokłada miejsce użycia, gdy go chce.
   */
  inline: "font-semibold text-ink underline",
  /** Kwadratowy krok ilości (−/+). aria-disabled oznacza tu granicę ilości, nie tylko oczekiwanie. */
  stepper:
    "flex h-[34px] w-[34px] items-center justify-center border-[1.5px] border-ink bg-white hover:bg-tag aria-disabled:cursor-not-allowed aria-disabled:border-rail-dark aria-disabled:text-mute aria-disabled:hover:bg-white",
} as const;

const SIZES = {
  none: "",
  /** Na cenówce, w jednej linii z polem ilości (34 px). */
  sm: "h-[34px] px-2 text-[15px]",
  md: "py-2.5",
  lg: "py-3 text-lg",
} as const;

const DEFAULT_SIZE: Record<Variant, Size> = {
  primary: "lg",
  secondary: "md",
  danger: "md",
  plain: "none",
  inline: "none",
  stepper: "none",
};

type Variant = keyof typeof VARIANTS;
type Size = keyof typeof SIZES;

type StyleProps = {
  variant?: Variant;
  size?: Size;
  /** Na całą szerokość kontenera. */
  block?: boolean;
  className?: string;
};

function buttonClass({ variant = "primary", size, block = false, className = "" }: StyleProps) {
  return [VARIANTS[variant], SIZES[size ?? DEFAULT_SIZE[variant]], block ? "block w-full" : "", className]
    .filter(Boolean)
    .join(" ");
}

type ButtonProps = StyleProps &
  ComponentProps<"button"> & {
    /**
     * Trwa operacja: przycisk zostaje w fokusie (aria-disabled zamiast disabled), wygląda na nieaktywny
     * i ignoruje kliknięcia. Prawdziwe `disabled` tylko dla stanów trwałych (np. brak towaru).
     */
    busy?: boolean;
  };

export function Button({ variant, size, block, className, busy = false, type = "button", onClick, ...rest }: ButtonProps) {
  // Prawdziwe `disabled` wygrywa z busy: bez aria-disabled nie dochodzą style oczekiwania (krycie,
  // kursor, wyłączony hover), więc trwale nieaktywny przycisk zawsze wygląda tak samo.
  const waiting = busy && !rest.disabled;
  return (
    <button
      type={type}
      {...rest}
      aria-disabled={rest.disabled ? undefined : waiting || rest["aria-disabled"] || undefined}
      onClick={(e) => {
        if (waiting) {
          e.preventDefault(); // także wysłanie formularza przyciskiem submit
          return;
        }
        onClick?.(e);
      }}
      className={buttonClass({ variant, size, block, className })}
    />
  );
}

export function ButtonLink({ variant, size, block, className, ...rest }: StyleProps & ComponentProps<typeof Link>) {
  return <Link {...rest} className={buttonClass({ variant, size, block, className })} />;
}
