import { AppError } from "../errors";

// Command Pattern (rozwinięty): komplet danych operacji zakończenia zamówienia w jednym obiekcie.
// Kolejne opcje dochodzą jako nowe pola, a nie kolejne argumenty funkcji. Wykonanie: completeOrderHandler.ts.
export type CompleteOrderCommand = {
  readonly commandName: typeof COMPLETE_ORDER_COMMAND;
  readonly userId: number; // właściciel zamówienia (z sesji)
  readonly orderId: number;
  readonly idempotencyKey: string; // nagłówek Idempotency-Key
  readonly completedBy: string; // e-mail użytkownika — odbiorca powiadomienia EMAIL
  readonly source: string; // skąd przyszło polecenie (API)
  readonly notifyEmail: boolean;
  readonly notifyPush: boolean;
  readonly note: string | null;
};

export const COMPLETE_ORDER_COMMAND = "CompleteOrderCommand";
export const IDEMPOTENCY_KEY_MAX_LENGTH = 255;

/** Walidacja nagłówka Idempotency-Key — wymagany, niepusty, do 255 znaków (400). */
export function parseIdempotencyKey(raw: string | null): string {
  const key = raw?.trim();
  if (!key) throw new AppError(400, "Wymagany nagłówek Idempotency-Key");
  if (key.length > IDEMPOTENCY_KEY_MAX_LENGTH) {
    throw new AppError(400, `Idempotency-Key może mieć najwyżej ${IDEMPOTENCY_KEY_MAX_LENGTH} znaków`);
  }
  return key;
}

export function createCompleteOrderCommand(data: {
  userId: number;
  orderId: number;
  idempotencyKey: string;
  completedBy: string;
  source?: string;
  notifyEmail?: boolean;
  notifyPush?: boolean;
  note?: string | null;
}): CompleteOrderCommand {
  return {
    commandName: COMPLETE_ORDER_COMMAND,
    source: "API",
    notifyEmail: true,
    notifyPush: true,
    note: null,
    ...data,
  };
}
