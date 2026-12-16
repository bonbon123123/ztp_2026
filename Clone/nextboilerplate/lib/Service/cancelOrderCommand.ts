// Command Pattern: komplet danych operacji anulowania zamówienia. Wykonanie: cancelOrderHandler.ts.
// Bez Idempotency-Key — powtórzenie blokuje state machine (CANCELLED → CANCELLED = 409).
export type CancelOrderCommand = {
  readonly commandName: typeof CANCEL_ORDER_COMMAND;
  readonly userId: number; // właściciel zamówienia (z sesji)
  readonly orderId: number;
  readonly source: string; // skąd przyszło polecenie (API)
  readonly reason: string | null;
};

export const CANCEL_ORDER_COMMAND = "CancelOrderCommand";

export function createCancelOrderCommand(data: {
  userId: number;
  orderId: number;
  source?: string;
  reason?: string | null;
}): CancelOrderCommand {
  return {
    commandName: CANCEL_ORDER_COMMAND,
    source: "API",
    reason: null,
    ...data,
  };
}
