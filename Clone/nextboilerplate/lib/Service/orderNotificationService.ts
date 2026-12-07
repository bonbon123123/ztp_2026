import type { PoolClient } from "pg";
import type { Order } from "../Model/cart";
import { NotificationChannel } from "../Model/notification";
import { createNotification } from "./notification";

export const PUSH_TOPIC = "test"; // topic ntfy (http://localhost:8088/test)

/** Treść powiadomienia o zakończeniu zamówienia: numer, liczba pozycji i sztuk, suma, status. */
export function buildOrderCompletedContent(order: Order): string {
  return (
    `Zamówienie ${order.order_number} zostało zakończone. ` +
    `Liczba pozycji: ${order.items.length}, liczba sztuk: ${order.items_count}. ` +
    `Suma: ${order.total_amount.toFixed(2)} zł. ` +
    `Status: ${order.status}.`
  );
}

/**
 * Powiadomienia EMAIL i PUSH po zakończeniu zamówienia — przez moduł notifications, w transakcji handlera.
 * scheduled_at = teraz (UTC) + 1 s; wysyła je istniejący worker. Klucz idempotency_key powiadomienia
 * jest wyprowadzony z id zamówienia i kanału, więc drugie powiadomienie tego samego typu nie powstanie (UNIQUE).
 */
export async function createOrderCompletedNotifications(
  db: PoolClient,
  order: Order,
  opts: { email: string; notifyEmail: boolean; notifyPush: boolean }
) {
  const content = buildOrderCompletedContent(order);
  const scheduledAt = new Date(Date.now() + 1000);
  const created = [];
  if (opts.notifyEmail) {
    created.push(
      await createNotification(
        {
          content,
          channel: NotificationChannel.EMAIL,
          recipient: opts.email,
          scheduled_at: scheduledAt,
          idempotency_key: `order_completed_${order.id}_email`,
        },
        db
      )
    );
  }
  if (opts.notifyPush) {
    created.push(
      await createNotification(
        {
          content,
          channel: NotificationChannel.PUSH,
          recipient: PUSH_TOPIC,
          scheduled_at: scheduledAt,
          idempotency_key: `order_completed_${order.id}_push`,
        },
        db
      )
    );
  }
  return created;
}
