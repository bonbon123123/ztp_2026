"use client";
import { ButtonLink } from "../../components/Button";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { flushSync } from "react-dom";
import { apiPost, errorText } from "../../lib/apiClient";
import { ErrorState } from "../../components/States";
import { useRedirectIfLoggedIn } from "../../lib/useRedirectIfLoggedIn";
import { Field, FormPanel, SubmitButton } from "../../components/FormBits";
import { focusFirstInvalid, validateLogin, type FieldErrors, type LoginFields } from "../../lib/validation";

const LOGIN_ORDER = ["email", "password"] as const;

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
  const [flagged, setFlagged] = useState<readonly LoginFields[]>([]);
  const [busy, setBusy] = useState(false);
  useRedirectIfLoggedIn(safeNext(params.get("next")));

  // Błędy tylko dla pól oznaczonych przy wysłaniu, liczone z bieżących wartości: znikają po poprawieniu pola.
  const current = validateLogin({ email, password });
  const fieldErrors: FieldErrors<LoginFields> = {};
  for (const k of flagged) if (current[k]) fieldErrors[k] = current[k];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // trwa wysyłanie: Enter w polu nie wysyła drugi raz
    setError(null);
    // Walidacja przed wysłaniem: przy błędach żadne żądanie nie idzie do API.
    const errors = validateLogin({ email, password });
    // flushSync: aria-invalid i komunikat muszą być w DOM, zanim fokus trafi na pole (czytnik ekranu je odczyta).
    flushSync(() => setFlagged(LOGIN_ORDER.filter((k) => errors[k])));
    if (Object.keys(errors).length) {
      focusFirstInvalid(LOGIN_ORDER, errors);
      return;
    }
    setBusy(true);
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
          error={fieldErrors.email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="password"
          label="Hasło"
          type="password"
          autoComplete="current-password"
          value={password}
          error={fieldErrors.password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <SubmitButton busy={busy} busyLabel="Logowanie…">
          Zaloguj
        </SubmitButton>
      </form>
      <p className="mt-5 text-ink-soft">
        Nie masz konta?{" "}
        <ButtonLink variant="inline" href="/register" className="underline-offset-[3px]">
          Zarejestruj się
        </ButtonLink>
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
