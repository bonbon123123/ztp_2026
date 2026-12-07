import type { PoolClient } from "pg";
import { AppError } from "../errors";
import { withTransaction } from "../transaction";
import * as orderRepo from "../Repository/order";
import * as processedRepo from "../Repository/processedCommand";
import { OrderStatus, type Order } from "../Model/cart";
import type { CompleteOrderCommand } from "./completeOrderCommand";
import { validateStatusTransition } from "./orderStateMachine";
import { createOrderCompletedNotifications } from "./orderNotificationService";

export type CompleteOrderResult = { order: Order; replayed: boolean };

/**
 * Handler zakończenia zamówienia — cały proces w jednej transakcji:
 * blokada zamówienia → idempotencja → state machine → COMPLETED → processed_commands → powiadomienia.
 */
export function handleCompleteOrder(command: CompleteOrderCommand): Promise<CompleteOrderResult> {
  return withTransaction(async (db) => {
    // 1. Zamówienie użytkownika z blokadą wiersza: równoległe żądania dla tego zamówienia wykonują się po kolei.
    const order = await orderRepo.lockForUser(command.orderId, command.userId, db);
    if (!order) throw new AppError(404, "Zamówienie nie istnieje");

    // 2. Idempotencja: ten sam klucz dla tego samego zamówienia = zwrot bieżącego stanu bez ponownego wykonania.
    const processed = await processedRepo.find(command.commandName, command.idempotencyKey, db);
    if (processed) {
      if (processed.order_id !== command.orderId || processed.user_id !== command.userId) {
        throw new AppError(409, "Idempotency-Key został już użyty dla innej operacji");
      }
      return { order: await loadOrder(db, command), replayed: true };
    }

    // 3. State machine: zakończyć można tylko zamówienie PENDING (inny klucz dla COMPLETED → 409).
    validateStatusTransition(order.status, OrderStatus.COMPLETED);

    // 4. Zmiana statusu.
    await orderRepo.updateStatus(command.orderId, OrderStatus.COMPLETED, db);

    // 5. Zapis wykonanego commanda; konflikt = ten sam klucz zapisany równolegle dla innego zamówienia.
    const saved = await processedRepo.add(
      {
        command_name: command.commandName,
        idempotency_key: command.idempotencyKey,
        user_id: command.userId,
        order_id: command.orderId,
      },
      db
    );
    if (!saved) throw new AppError(409, "Idempotency-Key został już użyty dla innej operacji");

    // 6. Powiadomienia EMAIL i PUSH (moduł notifications, wysyła worker).
    const completed = await loadOrder(db, command);
    await createOrderCompletedNotifications(db, completed, {
      email: command.completedBy,
      notifyEmail: command.notifyEmail,
      notifyPush: command.notifyPush,
    });
    return { order: completed, replayed: false };
  });
}

async function loadOrder(db: PoolClient, command: CompleteOrderCommand): Promise<Order> {
  const order = (await orderRepo.findForUser(command.orderId, command.userId, db))!;
  return { ...order, items: await orderRepo.findItems(command.orderId, db) };
}
