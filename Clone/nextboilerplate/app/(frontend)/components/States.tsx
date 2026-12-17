// Wspólne stany widoków: ładowanie, błąd i brak danych.

export function LoadingState({ label = "Wczytywanie…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-ink-soft">
      <span className="block h-3 w-3 animate-pulse bg-tag outline outline-1 outline-ink" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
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

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-[1.5px] border-dashed border-rail-dark bg-rail px-6 py-10">
      <p className="font-display text-2xl font-bold uppercase tracking-[0.02em]">{title}</p>
      {children && <div className="mt-1 text-ink-soft">{children}</div>}
    </div>
  );
}
