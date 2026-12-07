import { AppError } from "../errors";
import * as orderRepo from "../Repository/order";
import type { Order, OrderSummary } from "../Model/cart";
import { parsePositiveId } from "./cartValidators";

// CQRS (lekkie) — strona Query: wyłącznie odczyt zamówień, bez zmian stanu systemu.
// Zmiany stanu idą przez commandy i handlery (checkoutHandler.ts, completeOrderHandler.ts).

/** id zamówienia z parametru ścieżki — wspólne dla odczytu i commandów (400 przy błędnym). */
export function parseOrderId(rawId: string): number {
  const id = parsePositiveId(rawId, "order_id", []);
  if (id === null) throw new AppError(400, "Nieprawidłowe id zamówienia");
  return id;
}

/** GET /orders — historia zamówień zalogowanego użytkownika (od najnowszego). */
export const listOrders = (userId: number): Promise<OrderSummary[]> => orderRepo.findByUser(userId);

/** GET /orders/{id} — szczegóły z pozycjami; cudze zamówienie traktujemy jak nieistniejące (404). */
export async function getOrderDetails(userId: number, rawId: string): Promise<Order> {
  const id = parseOrderId(rawId);
  const order = await orderRepo.findForUser(id, userId);
  if (!order) throw new AppError(404, "Zamówienie nie istnieje");
  return { ...order, items: await orderRepo.findItems(id) };
}
