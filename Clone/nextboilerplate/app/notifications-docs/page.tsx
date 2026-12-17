import SwaggerDocs from "../(frontend)/components/dev/SwaggerDocs";

export const metadata = { title: "Notifications API" };

export default function NotificationsDocs() {
  return <SwaggerDocs url="/api/docs/notifications" />;
}
