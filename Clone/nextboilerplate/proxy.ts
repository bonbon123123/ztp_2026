import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Szybka (optymistyczna) ochrona widoków sklepu: bez cookie auth_token nie ma po co renderować strony.
// Ważność sesji sprawdza dopiero backend (GET /api/v1/auth/me w useCurrentUser), więc wygasłe
// cookie przejdzie tutaj, a hook odeśle użytkownika na /login.
const AUTH_COOKIE = "auth_token";

export function proxy(request: NextRequest) {
  if (request.cookies.get(AUTH_COOKIE)?.value) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

// Chronione są tylko widoki sklepu; /login, /register, /dev, /api i dokumentacja zostają publiczne.
export const config = {
  matcher: ["/dashboard/:path*", "/products/:path*", "/cart/:path*", "/orders/:path*"],
};
