import { ShopProvider } from "../components/ShopProvider";

// Widoki sklepu renderują się dopiero po potwierdzeniu sesji w przeglądarce (GET /auth/me),
// więc serwer nie ma czego zweryfikować pod kątem natychmiastowej nawigacji.
export const instant = false;

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopProvider>{children}</ShopProvider>;
}
