// Wspólne stany widoków: ładowanie, błąd i brak danych (lab 4.3).
// Każdy widok sklepu pokazuje je tylko przez te trzy komponenty.
// `compact` to wariant do wąskiego panelu bocznego koszyka. Pełny EmptyState to pusta półka:
// ta sama szyna co pod cenówkami na /products.

export function LoadingState({ message = "Ładowanie danych…", compact = false }: { message?: string; compact?: boolean }) {
  return (
    <div role="status" className={`flex items-center gap-3 text-ink-soft ${compact ? "px-4 py-4" : "py-10"}`}>
      <span className="block h-3 w-3 animate-pulse bg-tag outline outline-1 outline-ink" aria-hidden="true" />
      {message}
    </div>
  );
}

export function ErrorState({ message = "Wystąpił błąd.", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start justify-between gap-6 border-2 border-alert bg-white px-4 py-3">
      <p>
        <strong className="font-semibold text-alert">Błąd: </strong>
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 font-semibold underline underline-offset-[3px] hover:no-underline"
        >
          Spróbuj ponownie
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
  compact = false,
}: {
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  const body = description ?? children;
  if (compact) {
    return (
      <div className="px-4 py-4">
        <p className="font-semibold">{title}</p>
        {body && <div className="text-ink-soft">{body}</div>}
      </div>
    );
  }
  return (
    <div className="border-b-[3px] border-t-2 border-b-rail-dark border-t-rail-edge bg-rail px-6 py-10">
      <p className="font-display text-2xl font-bold uppercase tracking-[0.02em]">{title}</p>
      {body && <div className="mt-1 text-ink-soft">{body}</div>}
    </div>
  );
}
