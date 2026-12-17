import Getter from "../components/dev/Getter";
import Poster from "../components/dev/Poster";
import Putter from "../components/dev/Putter";
import Deleter from "../components/dev/Deleter";
import HistoryGetter from "../components/dev/HistoryGetter";
import NotificationPoster from "../components/dev/NotificationPoster";
import NotificationList from "../components/dev/NotificationList";
import AuthPanel from "../components/dev/AuthPanel";

export default function Home() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <a href="/product-docs" style={{ textDecoration: "underline" }}>Dokumentacja produktów</a>
        <a href="/notifications-docs" style={{ textDecoration: "underline" }}>Dokumentacja powiadomień</a>
        <a href="/identity-docs" style={{ textDecoration: "underline" }}>Dokumentacja identity</a>
        <a href="/cart-docs" style={{ textDecoration: "underline" }}>Dokumentacja koszyka</a>
      </div>
      <AuthPanel />
      <Getter />
      <Poster />
      <Putter />
      <Deleter />
      <HistoryGetter />
      <NotificationPoster />
      <NotificationList />
    </div>
  );
}
