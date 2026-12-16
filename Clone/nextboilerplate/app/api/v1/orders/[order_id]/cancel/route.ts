import { NextResponse } from "next/server";
import * as auth from "../../../../../../lib/Service/auth";
import { parseOrderId } from "../../../../../../lib/Service/orderQueryService";
import { createCancelOrderCommand } from "../../../../../../lib/Service/cancelOrderCommand";
import { handleCancelOrder } from "../../../../../../lib/Service/cancelOrderHandler";
import { handleError } from "../../../../../../lib/errors";
import { readAuthToken } from "../../../../../../lib/authCookie";

type Ctx = { params: Promise<{ order_id: string }> };

/**
 * @swagger
 * /api/v1/orders/{order_id}/cancel:
 *   post:
 *     tags: [Orders]
 *     summary: Anulowanie zamówienia (PENDING → CANCELLED)
 *     description: >
 *       Command + handler w jednej transakcji: walidacja przejścia statusu (state machine),
 *       status CANCELLED i zwrot sztuk z pozycji zamówienia na magazyn.
 *       Anulować można tylko zamówienie PENDING — dla COMPLETED i CANCELLED zwraca 409.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: order_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Zamówienie w statusie CANCELLED
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       400:
 *         description: Nieprawidłowe id
 *       401:
 *         description: Brak aktywnej sesji
 *       404:
 *         description: Zamówienie nie istnieje lub należy do innego użytkownika
 *       409:
 *         description: Niedozwolone przejście statusu (zamówienie zakończone lub już anulowane)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: Request, { params }: Ctx) {
  try {
    const user = await auth.getCurrentUser(readAuthToken(req));
    const { order_id } = await params;
    const command = createCancelOrderCommand({
      userId: user.id,
      orderId: parseOrderId(order_id),
      reason: "Zamówienie anulowane przez użytkownika.",
    });
    return NextResponse.json(await handleCancelOrder(command));
  } catch (e) {
    return handleError(e);
  }
}
