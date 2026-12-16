import { NextResponse } from "next/server";
import * as auth from "../../../../../../lib/Service/auth";
import { getDashboardSummary } from "../../../../../../lib/Service/dashboardQueryService";
import { handleError } from "../../../../../../lib/errors";
import { readAuthToken } from "../../../../../../lib/authCookie";

/**
 * @swagger
 * /api/v1/orders/dashboard/summary:
 *   get:
 *     tags: [Orders]
 *     summary: Podsumowanie zamówień pod dashboard (mini BFF)
 *     description: >
 *       Dane zagregowane jednym żądaniem: liczba wszystkich zamówień, liczby wg statusu,
 *       ostatnie zamówienie i lista 5 ostatnich zamówień zalogowanego użytkownika.
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Podsumowanie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardSummary'
 *       401:
 *         description: Brak aktywnej sesji
 */
export async function GET(req: Request) {
  try {
    const user = await auth.getCurrentUser(readAuthToken(req));
    return NextResponse.json(await getDashboardSummary(user.id));
  } catch (e) {
    return handleError(e);
  }
}
