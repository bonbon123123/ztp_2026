import SwaggerDocs from "../(frontend)/components/dev/SwaggerDocs";

export const metadata = { title: "Products API" };

export default function ProductDocs() {
  return <SwaggerDocs url="/api/docs/products" />;
}
