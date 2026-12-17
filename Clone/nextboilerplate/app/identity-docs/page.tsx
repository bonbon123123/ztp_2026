import SwaggerDocs from "../(frontend)/components/dev/SwaggerDocs";

export const metadata = { title: "Identity API" };

export default function IdentityDocs() {
  return <SwaggerDocs url="/api/docs/identity" />;
}
