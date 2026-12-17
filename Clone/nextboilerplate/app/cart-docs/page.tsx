import SwaggerDocs from "../(frontend)/components/dev/SwaggerDocs";

export const metadata = { title: "Cart API" };

export default function CartDocs() {
  return <SwaggerDocs url="/api/docs/cart" />;
}
