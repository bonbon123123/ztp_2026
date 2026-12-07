import { NextResponse } from "next/server";
import * as auth from "../../../../../../lib/Service/auth";
import { parseOrderId } from "../../../../../../lib/Service/orderQueryService";
import { createCompleteOrderCommand, parseIdempotencyKey } from "../../../../../../lib/Service/completeOrderCommand";
import { handleCompleteOrder } from "../../../../../../lib/Service/completeOrderHandler";
import { handleError } from "../../../../../../lib/errors";
import { readAuthToken } from "../../../../../../lib/authCookie";

type Ctx = { params: Promise<{ order_id: string }> };

/**
 * @swagger
 * /api/v1/orders/{order_id}/complete:
 *   post:
 *     tags: [Orders]
 *     summary: Zakończenie zamówienia (PENDING → COMPLETED)
 *     description: >
 *       Command + handler w jednej transakcji: sprawdzenie Idempotency-Key, walidacja przejścia statusu
 *       (state machine), status COMPLETED, zapis w processed_commands oraz utworzenie powiadomień
 *       EMAIL (na e-mail użytkownika) i PUSH (topic ntfy "test"), które wysyła worker.
 *       Powtórzenie z tym samym kluczem zwraca bieżące zamówienie bez ponownego wykonania
 *       (nagłówek Idempotent-Replayed: true); inny klucz dla zakończonego zamówienia → 409.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         description: Unikalny identyfikator operacji (np. complete-test-001), do 255 znaków
 *         schema:
 *           type: string
 *           example: complete-test-001
 *     responses:
 *       200:
 *         description: Zamówienie w statusie COMPLETED (także przy powtórzeniu z tym samym kluczem)
 *         headers:
 *           Idempotent-Replayed:
 *             description: "true, gdy odpowiedź pochodzi z wcześniej wykonanego commanda"
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       400:
 *         description: Brak nagłówka Idempotency-Key lub nieprawidłowe id
 *       401:
 *         description: Brak aktywnej sesji
 *       404:
 *         description: Zamówienie nie istnieje lub należy do innego użytkownika
 *       409:
 *         description: Niedozwolone przejście statusu (zamówienie już zakończone) albo klucz użyty dla innej operacji
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: Request, { params }: Ctx) {
  try {
    const user = await auth.getCurrentUser(readAuthToken(req));
    const { order_id } = await params;
    const command = createCompleteOrderCommand({
      userId: user.id,
      orderId: parseOrderId(order_id),
      idempotencyKey: parseIdempotencyKey(req.headers.get("Idempotency-Key")),
      completedBy: user.email,
    });
    const { order, replayed } = await handleCompleteOrder(command);
    return NextResponse.json(order, { headers: { "Idempotent-Replayed": String(replayed) } });
  } catch (e) {
    return handleError(e);
  }
}
