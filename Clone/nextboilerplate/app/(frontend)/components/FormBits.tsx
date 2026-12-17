// Pola formularzy logowania i rejestracji w jednym stylu.

export function Field({
  id,
  label,
  error,
  hint,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: string }) {
  // Podpowiedź jest ukryta, gdy pole ma błąd: wtedy opisuje je tylko komunikat błędu.
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-10 bg-white px-2.5 text-ink ${error ? "border-2 border-alert" : "border-[1.5px] border-ink"}`}
        {...input}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[12px] text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="text-[13px] font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ busy, children, busyLabel }: { busy: boolean; children: React.ReactNode; busyLabel: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="mt-2 h-12 w-full bg-ink font-display text-lg font-bold uppercase tracking-[0.06em] text-tag transition-colors hover:bg-ink-hover disabled:cursor-wait disabled:opacity-70"
    >
      {busy ? busyLabel : children}
    </button>
  );
}

export function FormPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="w-full max-w-[440px] border-[1.5px] border-ink bg-white">
      <h1 className="border-b-[1.5px] border-ink bg-tag px-6 py-3 font-display text-[34px] font-bold uppercase leading-none tracking-[0.02em]">
        {title}
      </h1>
      <div className="px-6 pb-6 pt-5">{children}</div>
    </section>
  );
}
