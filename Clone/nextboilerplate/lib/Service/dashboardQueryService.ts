import * as orderRepo from "../Repository/order";
import { OrderStatus, type OrderSummary } from "../Model/cart";

// CQRS — strona Query (mini BFF): dane zagregowane pod dashboard użytkownika, jednym żądaniem.

export const RECENT_ORDERS_LIMIT = 5;

export type DashboardSummary = {
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  last_order: OrderSummary | null;
  recent_orders: OrderSummary[]; // najnowsze, najwyżej RECENT_ORDERS_LIMIT
};

/** GET /orders/dashboard/summary — liczniki statusów oraz ostatnie zamówienia zalogowanego użytkownika. */
export async function getDashboardSummary(userId: number): Promise<DashboardSummary> {
  const orders = await orderRepo.findByUser(userId); // od najnowszego
  const count = (status: OrderStatus) => orders.filter((o) => o.status === status).length;
  return {
    total_orders: orders.length,
    pending_orders: count(OrderStatus.PENDING),
    completed_orders: count(OrderStatus.COMPLETED),
    cancelled_orders: count(OrderStatus.CANCELLED),
    last_order: orders[0] ?? null,
    recent_orders: orders.slice(0, RECENT_ORDERS_LIMIT),
  };
}
