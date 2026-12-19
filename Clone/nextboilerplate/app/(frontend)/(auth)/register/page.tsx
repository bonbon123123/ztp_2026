"use client";
import { ButtonLink } from "../../components/Button";
import { useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { apiPost, errorText } from "../../lib/apiClient";
import { ErrorState } from "../../components/States";
import { useRedirectIfLoggedIn } from "../../lib/useRedirectIfLoggedIn";
import { Field, FormPanel, SubmitButton } from "../../components/FormBits";
import {
  focusFirstInvalid,
  validateRegister,
  type FieldErrors,
  type RegisterFields,
  type RegisterForm,
} from "../../lib/validation";

const EMPTY: RegisterForm = { first_name: "", last_name: "", email: "", password: "", confirm_password: "" };
const REGISTER_ORDER = ["first_name", "last_name", "email", "password", "confirm_password"] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  // Pola oznaczone przy ostatniej próbie wysłania. Błąd liczymy na bieżąco z aktualnych wartości,
  // więc znika (albo zmienia treść), gdy użytkownik poprawia pole; nieoznaczonym polom nie dokładamy błędów.
  const [flagged, setFlagged] = useState<readonly RegisterFields[]>([]);
  const [busy, setBusy] = useState(false);
  useRedirectIfLoggedIn("/dashboard");

  const current = validateRegister(form);
  const fieldErrors: FieldErrors<RegisterFields> = {};
  for (const k of flagged) if (current[k]) fieldErrors[k] = current[k];

  const set = (key: RegisterFields) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // trwa wysyłanie: Enter w polu nie wysyła drugi raz
    setError(null);
    // Walidacja przed wysłaniem: przy błędach żadne żądanie nie idzie do API.
    const errors = validateRegister(form);
    // flushSync: aria-invalid i komunikat muszą być w DOM, zanim fokus trafi na pole (czytnik ekranu je odczyta).
    flushSync(() => setFlagged(REGISTER_ORDER.filter((k) => errors[k])));
    if (Object.keys(errors).length) {
      focusFirstInvalid(REGISTER_ORDER, errors);
      return;
    }
    setBusy(true);
    try {
      await apiPost("/auth/register", { ...form, email: form.email.trim() });
      router.replace(`/login?registered=1&email=${encodeURIComponent(form.email.trim())}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <FormPanel title="Rejestracja">
      {error && (
        <div className="mb-4">
          <ErrorState message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field id="first_name" label="Imię" autoComplete="given-name" value={form.first_name} error={fieldErrors.first_name} onChange={set("first_name")} />
          <Field id="last_name" label="Nazwisko" autoComplete="family-name" value={form.last_name} error={fieldErrors.last_name} onChange={set("last_name")} />
        </div>
        <Field id="email" label="E-mail" type="email" autoComplete="email" value={form.email} error={fieldErrors.email} onChange={set("email")} />
        <Field
          id="password"
          label="Hasło"
          type="password"
          autoComplete="new-password"
          hint="Co najmniej 8 znaków, wielka litera, cyfra i znak specjalny."
          value={form.password}
          error={fieldErrors.password} onChange={set("password")}
        />
        <Field
          id="confirm_password"
          label="Powtórz hasło"
          type="password"
          autoComplete="new-password"
          value={form.confirm_password}
          error={fieldErrors.confirm_password} onChange={set("confirm_password")}
        />
        <SubmitButton busy={busy} busyLabel="Tworzenie konta…">
          Utwórz konto
        </SubmitButton>
      </form>
      <p className="mt-5 text-ink-soft">
        Masz już konto?{" "}
        <ButtonLink variant="inline" href="/login" className="underline-offset-[3px]">
          Zaloguj się
        </ButtonLink>
      </p>
    </FormPanel>
  );
}
