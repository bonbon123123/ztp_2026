// Ikony rysowane jedną kreską 2px, kwadratowe zakończenia (pasują do prostokątnej cenówki).
type Name = "minus" | "plus" | "remove";

const PATHS: Record<Name, string> = {
  minus: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  remove: "M6 6l12 12M18 6L6 18",
};

export function Icon({ name, size = 16 }: { name: Name; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
