// Wspólny klient REST dla widoków sklepu. Frontend i API działają w jednej aplikacji Next.js
// (to samo źródło), więc przeglądarka sama dołącza cookie auth_token: bez CORS i bez drugiego portu.

const API_URL = "/api/v1";

/** Błąd API z kodem HTTP i szczegółami walidacji z formatu { error, details } (lib/errors.ts). */
export class ApiError extends Error {
  constructor(public status: number, message: string, public details: string[] = []) {
    super(message);
  }
}

let redirecting = false;

/**
 * Sesja wygasła w trakcie pracy (401 z dowolnego endpointu poza /auth/*): jedno wspólne przejście
 * na /login z powrotem na bieżący adres. Endpointy /auth/* (logowanie, /me) obsługują 401 same.
 */
function redirectToLogin() {
  if (redirecting || typeof window === "undefined") return;
  redirecting = true;
  const { pathname, search } = window.location;
  // Pełne przeładowanie celowo: znika cały stan aplikacji z poprzedniej sesji.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/login?next=${encodeURIComponent(pathname + search)}&expired=1`);
}

export async function apiRequest<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
  } catch {
    throw new ApiError(0, "Brak połączenia z serwerem. Sprawdź, czy aplikacja działa, i spróbuj ponownie.");
  }

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/")) redirectToLogin();
    const body = await response.json().catch(() => null);
    const details = Array.isArray(body?.details) ? body.details : [];
    throw new ApiError(response.status, body?.error || `Błąd żądania (HTTP ${response.status})`, details);
  }
  if (response.status === 204) return null as T;
  return response.json() as Promise<T>;
}

export const apiGet = <T>(path: string) => apiRequest<T>(path, { method: "GET" });

// headers: nagłówek Idempotency-Key przy kończeniu zamówienia (etap 4.2).
export const apiPost = <T>(path: string, data?: unknown, headers?: HeadersInit) =>
  apiRequest<T>(path, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data), headers });

export const apiPatch = <T>(path: string, data: unknown) =>
  apiRequest<T>(path, { method: "PATCH", body: JSON.stringify(data) });

export const apiDelete = <T>(path: string) => apiRequest<T>(path, { method: "DELETE" });

/** Komunikat do pokazania użytkownikowi: treść błędu i, gdy są, szczegóły walidacji. */
export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    // Szczegóły walidacji mówią więcej niż ogólne "Błąd walidacji", więc pokazujemy same szczegóły.
    const details = e.details.map((d) => {
      const text = d.replace(/^[a-z_]+: /, "");
      return text.charAt(0).toUpperCase() + text.slice(1) + (/[.!?]$/.test(text) ? "" : ".");
    });
    return details.length ? details.join(" ") : e.message;
  }
  return "Coś poszło nie tak. Spróbuj ponownie.";
}
