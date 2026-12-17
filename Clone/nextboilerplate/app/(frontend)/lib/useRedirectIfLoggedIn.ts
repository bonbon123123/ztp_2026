"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiGet } from "./apiClient";

/** Zalogowany użytkownik nie ma czego szukać na /login i /register: przenosimy go dalej. */
export function useRedirectIfLoggedIn(target: string) {
  const router = useRouter();
  useEffect(() => {
    let alive = true;
    apiGet("/auth/me")
      .then(() => alive && router.replace(target))
      .catch(() => {
        /* brak sesji: zostajemy na formularzu */
      });
    return () => {
      alive = false;
    };
  }, [router, target]);
}
