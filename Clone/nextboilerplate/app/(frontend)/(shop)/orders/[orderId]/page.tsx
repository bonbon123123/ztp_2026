import { Suspense } from "react";
import OrderView from "./OrderView";
import { LoadingState } from "../../../components/States";

// Widok kliencki za bramką sesji z (shop)/layout.tsx; id zamówienia czyta z adresu (useParams),
// a useSearchParams wymaga granicy Suspense.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<LoadingState message="Wczytywanie zamówienia…" />}>
      <OrderView />
    </Suspense>
  );
}
