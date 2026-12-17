"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiPost, errorText } from "../../lib/apiClient";
import { ErrorState } from "../../components/States";
import { useRedirectIfLoggedIn } from "../../lib/useRedirectIfLoggedIn";
import { Field, FormPanel, SubmitButton } from "../../components/FormBits";

/**
 * Bezpieczny powrót po zalogowaniu: adres rozwiązany względem naszej domeny musi mieć to samo
 * źródło (origin), inaczej /dashboard. Chroni przed "//evil.com", "/%5Cevil.com", "/%09/evil.com" itp.
 */
function safeNext(raw: string | null) {
  if (!raw || typeof window === "undefined") return "/dashboard";
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/dashboard";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/dashboard";
  }
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useRedirectIfLoggedIn(safeNext(params.get("next")));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Podaj e-mail i hasło.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await apiPost("/auth/login", { email: email.trim(), password });
      router.replace(safeNext(params.get("next")));
      router.refresh();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <FormPanel title="Logowanie">
      {params.get("registered") && (
        <p role="status" className="mb-4 border-[1.5px] border-ink bg-rail px-3 py-2 font-semibold">
          Konto utworzone. Zaloguj się nowym hasłem.
        </p>
      )}
      {(params.get("expired") || params.get("next")) && !params.get("registered") && (
        <p role="status" className="mb-4 border-[1.5px] border-ink bg-rail px-3 py-2">
          Sesja wygasła albo nie jesteś zalogowany. Zaloguj się, aby kontynuować.
        </p>
      )}
      {error && (
        <div className="mb-4">
          <ErrorState message={error} />
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="password"
          label="Hasło"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <SubmitButton busy={busy} busyLabel="Logowanie…">
          Zaloguj
        </SubmitButton>
      </form>
      <p className="mt-5 text-ink-soft">
        Nie masz konta?{" "}
        <Link href="/register" className="font-semibold text-ink underline underline-offset-[3px]">
          Zarejestruj się
        </Link>
      </p>
    </FormPanel>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
