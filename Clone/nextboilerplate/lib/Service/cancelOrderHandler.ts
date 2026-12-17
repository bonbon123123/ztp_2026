import { AppError } from "../errors";
import { withTransaction } from "../transaction";
import * as orderRepo from "../Repository/order";
import * as productRepo from "../Repository/product";
import { OrderStatus, type Order } from "../Model/cart";
import type { CancelOrderCommand } from "./cancelOrderCommand";
import { validateStatusTransition } from "./orderStateMachine";

/**
 * Handler anulowania zamówienia — cały proces w jednej transakcji:
 * blokada zamówienia → state machine → CANCELLED → zwrot sztuk na magazyn.
 */
export function handleCancelOrder(command: CancelOrderCommand): Promise<Order> {
  return withTransaction(async (db) => {
    // 1. Zamówienie użytkownika z blokadą wiersza (cudze = jak nieistniejące).
    const order = await orderRepo.lockForUser(command.orderId, command.userId, db);
    if (!order) throw new AppError(404, "Zamówienie nie istnieje");

    // 2. State machine: anulować można tylko PENDING (COMPLETED/CANCELLED → 409).
    validateStatusTransition(order.status, OrderStatus.CANCELLED);

    // 3. Zmiana statusu.
    await orderRepo.updateStatus(command.orderId, OrderStatus.CANCELLED, db);

    // 4. Zwrot sztuk z pozycji zamówienia na magazyn (checkout je zdjął).
    // Blokady produktów w kolejności id (jak w checkout), żeby nie było zakleszczeń.
    const items = await orderRepo.findItems(command.orderId, db);
    const byProduct = [...items].sort((a, b) => a.product_id - b.product_id);
    for (const item of byProduct) await productRepo.increaseQuantity(item.product_id, item.quantity, db);

    const cancelled = (await orderRepo.findForUser(command.orderId, command.userId, db))!;
    return { ...cancelled, items };
  });
}
