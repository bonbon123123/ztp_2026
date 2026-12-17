"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, apiGet, errorText } from "./apiClient";
import type { User } from "./types";

/**
 * Aktualny użytkownik z GET /auth/me. Brak lub wygaśnięcie sesji (401) kończy się przejściem
 * na /login z powrotem na bieżący adres, więc chroniony widok renderuje się dopiero dla zalogowanego.
 */
export function useCurrentUser() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    apiGet<User>("/auth/me")
      .then((u) => {
        if (!alive) return;
        setUser(u);
        setError(null);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}&expired=1`);
        } else {
          setError(errorText(e));
        }
      });
    return () => {
      alive = false;
    };
    // pathname celowo poza zależnościami: sesję sprawdzamy przy wejściu do sklepu i przy ponowieniu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, router]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { user, error, loading: !user && !error, retry };
}
