import OrdersView from "./OrdersView";

// Widok kliencki za bramką sesji z (shop)/layout.tsx: nie ma statycznej powłoki do walidacji.
export const instant = false;

export default function Page() {
  return <OrdersView />;
}
