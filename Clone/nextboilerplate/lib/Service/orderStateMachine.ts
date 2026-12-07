import { AppError } from "../errors";
import { OrderStatus } from "../Model/cart";

// State machine zamówienia: PENDING → COMPLETED | CANCELLED; COMPLETED i CANCELLED są stanami końcowymi.
export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, ReadonlySet<OrderStatus>> = {
  [OrderStatus.PENDING]: new Set([OrderStatus.COMPLETED, OrderStatus.CANCELLED]),
  [OrderStatus.COMPLETED]: new Set(),
  [OrderStatus.CANCELLED]: new Set(),
};

export const canTransition = (current: OrderStatus, next: OrderStatus) =>
  ALLOWED_STATUS_TRANSITIONS[current]?.has(next) ?? false;

/** Rzuca 409, gdy przejście jest niedozwolone (np. ponowne zakończenie zamówienia COMPLETED). */
export function validateStatusTransition(current: OrderStatus, next: OrderStatus): void {
  if (!canTransition(current, next)) {
    throw new AppError(409, `Przejście ze statusu ${current} do ${next} jest niedozwolone.`);
  }
}
