"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, errorText } from "../../lib/apiClient";
import { ErrorState } from "../../components/States";
import { useRedirectIfLoggedIn } from "../../lib/useRedirectIfLoggedIn";
import { Field, FormPanel, SubmitButton } from "../../components/FormBits";

const EMPTY = { first_name: "", last_name: "", email: "", password: "", confirm_password: "" };

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useRedirectIfLoggedIn("/dashboard");

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.values(form).some((v) => v.trim() === "")) {
      setError("Wypełnij wszystkie pola.");
      return;
    }
    setBusy(true);
    setError(null);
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
          <Field id="first_name" label="Imię" autoComplete="given-name" value={form.first_name} onChange={set("first_name")} />
          <Field id="last_name" label="Nazwisko" autoComplete="family-name" value={form.last_name} onChange={set("last_name")} />
        </div>
        <Field id="email" label="E-mail" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        <Field
          id="password"
          label="Hasło"
          type="password"
          autoComplete="new-password"
          hint="Co najmniej 8 znaków, wielka litera, cyfra i znak specjalny."
          value={form.password}
          onChange={set("password")}
        />
        <Field
          id="confirm_password"
          label="Powtórz hasło"
          type="password"
          autoComplete="new-password"
          value={form.confirm_password}
          onChange={set("confirm_password")}
        />
        <SubmitButton busy={busy} busyLabel="Tworzenie konta…">
          Utwórz konto
        </SubmitButton>
      </form>
      <p className="mt-5 text-ink-soft">
        Masz już konto?{" "}
        <Link href="/login" className="font-semibold text-ink underline underline-offset-[3px]">
          Zaloguj się
        </Link>
      </p>
    </FormPanel>
  );
}
