import { Pool, PoolClient } from "pg";

// Testy integracyjne projektu 4 (backend pod frontend): anulowanie zamówienia ze zwrotem na magazyn
// oraz endpoint podsumowania pod dashboard. Mechanizm jak w basket.test.ts: każdy test w transakcji
// wycofywanej na końcu, a BEGIN/COMMIT/ROLLBACK handlerów zamienione na savepointy.

const realPool = new Pool({ connectionString: process.env.DATABASE_URL });
let mockClient: PoolClient;

const TX_TO_SAVEPOINT: Record<string, string> = {
  BEGIN: "SAVEPOINT handler_tx",
  COMMIT: "RELEASE SAVEPOINT handler_tx",
  ROLLBACK: "ROLLBACK TO SAVEPOINT handler_tx",
};

jest.mock("../lib/db", () => ({
  pool: {
    query: (text: string, params?: unknown[]) => mockClient.query(text, params),
    connect: async () => ({
      query: (text: string, params?: unknown[]) => mockClient.query(TX_TO_SAVEPOINT[text] ?? text, params),
      release: () => {},
    }),
  },
}));

import { POST as REGISTER } from "../app/api/v1/auth/register/route";
import { POST as LOGIN } from "../app/api/v1/auth/login/route";
import { POST as ADD_ITEM } from "../app/api/v1/cart/items/route";
import { POST as CHECKOUT } from "../app/api/v1/cart/checkout/route";
import { GET as GET_ORDER } from "../app/api/v1/orders/[order_id]/route";
import { POST as COMPLETE } from "../app/api/v1/orders/[order_id]/complete/route";
import { POST as CANCEL } from "../app/api/v1/orders/[order_id]/cancel/route";
import { GET as SUMMARY } from "../app/api/v1/orders/dashboard/summary/route";

const BASE = "http://localhost/api/v1";
const RUN = Date.now();
const PASSWORD = "StrongPass1!";
const email = (name: string) => `${name}.${RUN}@example.com`;

function request(path: string, opts: { method?: string; body?: unknown; token?: string; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...opts.headers };
  if (opts.token) headers.Cookie = `auth_token=${opts.token}`;
  return new Request(`${BASE}/${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
}

const orderCtx = (id: number | string) => ({ params: Promise.resolve({ order_id: String(id) }) });
const cancelRequest = (orderId: number | string, token?: string) =>
  CANCEL(request(`orders/${orderId}/cancel`, { method: "POST", token }), orderCtx(orderId));
const completeRequest = (orderId: number, token: string) =>
  COMPLETE(
    request(`orders/${orderId}/complete`, { method: "POST", token, headers: { "Idempotency-Key": `lab4-${orderId}-${RUN}` } }),
    orderCtx(orderId)
  );
const summaryRequest = (token?: string) => SUMMARY(request("orders/dashboard/summary", { token }));

async function registerAndLogin(name: string) {
  const mail = email(name);
  const reg = await REGISTER(
    request("auth/register", {
      method: "POST",
      body: { email: mail, password: PASSWORD, confirm_password: PASSWORD, first_name: "Jan", last_name: "Kowalski" },
    })
  );
  expect(reg.status).toBe(201);
  const res = await LOGIN(request("auth/login", { method: "POST", body: { email: mail, password: PASSWORD } }));
  expect(res.status).toBe(200);
  return /auth_token=([^;]*)/.exec(res.headers.get("set-cookie") ?? "")![1];
}

async function createProduct(suffix: string, price: number, quantity: number) {
  const { rows } = await mockClient.query(
    `INSERT INTO products (name, price, quantity, category_id)
     VALUES ($1, $2, $3, (SELECT id FROM categories ORDER BY id LIMIT 1)) RETURNING id`,
    [`L${suffix}${RUN % 1_000_000}`, price, quantity]
  );
  return rows[0].id as number;
}

const stock = async (id: number) =>
  (await mockClient.query("SELECT quantity FROM products WHERE id = $1", [id])).rows[0].quantity as number;

/** Złożenie zamówienia z podanych pozycji (koszyk → checkout). */
async function placeOrder(token: string, items: [number, number][]) {
  for (const [product_id, quantity] of items) {
    const res = await ADD_ITEM(request("cart/items", { method: "POST", token, body: { product_id, quantity } }));
    expect(res.status).toBe(201);
  }
  const res = await CHECKOUT(request("cart/checkout", { method: "POST", token }));
  expect(res.status).toBe(201);
  return res.json();
}

beforeEach(async () => {
  mockClient = await realPool.connect();
  await mockClient.query("BEGIN");
});

afterEach(async () => {
  await mockClient.query("ROLLBACK");
  mockClient.release();
});

afterAll(async () => {
  const { rows } = await realPool.query("SELECT COUNT(*)::int AS n FROM users WHERE email LIKE $1", [`%.${RUN}@%`]);
  expect(rows[0].n).toBe(0);
  await realPool.end();
});

describe("Anulowanie zamówienia", () => {
  it("PENDING → CANCELLED: 200, pozycje w odpowiedzi, sztuki wracają na magazyn", async () => {
    const token = await registerAndLogin("cancel");
    const p1 = await createProduct("a", 3.5, 10);
    const p2 = await createProduct("b", 12, 5);
    const order = await placeOrder(token, [[p1, 2], [p2, 1]]);
    expect([await stock(p1), await stock(p2)]).toEqual([8, 4]);

    const res = await cancelRequest(order.id, token);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ id: order.id, status: "CANCELLED", completed_at: null });
    expect(body.items).toHaveLength(2);
    expect([await stock(p1), await stock(p2)]).toEqual([10, 5]);

    const details = await (await GET_ORDER(request(`orders/${order.id}`, { token }), orderCtx(order.id))).json();
    expect(details.status).toBe("CANCELLED");
  });

  it("ponowny cancel: 409, magazyn nie rośnie drugi raz", async () => {
    const token = await registerAndLogin("cancel2");
    const p1 = await createProduct("c", 3.5, 10);
    const order = await placeOrder(token, [[p1, 3]]);
    expect((await cancelRequest(order.id, token)).status).toBe(200);

    const again = await cancelRequest(order.id, token);
    expect(again.status).toBe(409);
    expect((await again.json()).error).toContain("CANCELLED do CANCELLED");
    expect(await stock(p1)).toBe(10);
  });

  it("cancel zakończonego zamówienia: 409, status i magazyn bez zmian", async () => {
    const token = await registerAndLogin("cancel3");
    const p1 = await createProduct("d", 3.5, 10);
    const order = await placeOrder(token, [[p1, 4]]);
    expect((await completeRequest(order.id, token)).status).toBe(200);

    const res = await cancelRequest(order.id, token);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toContain("COMPLETED do CANCELLED");
    expect(await stock(p1)).toBe(6);
  });

  it("complete po cancel: 409", async () => {
    const token = await registerAndLogin("cancel4");
    const p1 = await createProduct("e", 3.5, 10);
    const order = await placeOrder(token, [[p1, 1]]);
    expect((await cancelRequest(order.id, token)).status).toBe(200);

    const res = await completeRequest(order.id, token);
    expect(res.status).toBe(409);
    expect((await res.json()).error).toContain("CANCELLED do COMPLETED");
  });

  it("cudze i nieistniejące zamówienie: 404; nieprawidłowe id: 400; bez sesji: 401", async () => {
    const owner = await registerAndLogin("wlasciciel");
    const p1 = await createProduct("f", 3.5, 10);
    const order = await placeOrder(owner, [[p1, 2]]);
    const other = await registerAndLogin("obcy");

    expect((await cancelRequest(order.id, other)).status).toBe(404);
    expect((await cancelRequest(999_999_999, owner)).status).toBe(404);
    expect((await cancelRequest("abc", owner)).status).toBe(400);
    expect((await cancelRequest(order.id)).status).toBe(401);
    expect(await stock(p1)).toBe(8); // nic nie wróciło na magazyn
  });
});

describe("Dashboard summary", () => {
  it("brak zamówień: zera, last_order null, pusta lista ostatnich", async () => {
    const token = await registerAndLogin("pusty");
    const res = await summaryRequest(token);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      total_orders: 0,
      pending_orders: 0,
      completed_orders: 0,
      cancelled_orders: 0,
      last_order: null,
      recent_orders: [],
    });
  });

  it("liczy statusy, last_order = najnowsze, recent_orders najwyżej 5 od najnowszego", async () => {
    const token = await registerAndLogin("dashboard");
    const p1 = await createProduct("g", 2, 100);
    const ids: number[] = [];
    for (let i = 0; i < 6; i++) ids.push((await placeOrder(token, [[p1, 1]])).id);
    expect((await completeRequest(ids[0], token)).status).toBe(200);
    expect((await completeRequest(ids[1], token)).status).toBe(200);
    expect((await cancelRequest(ids[2], token)).status).toBe(200);

    const summary = await (await summaryRequest(token)).json();
    expect(summary).toMatchObject({ total_orders: 6, pending_orders: 3, completed_orders: 2, cancelled_orders: 1 });
    expect(summary.last_order).toMatchObject({ id: ids[5], status: "PENDING" });
    expect(summary.recent_orders.map((o: { id: number }) => o.id)).toEqual([...ids].reverse().slice(0, 5));
  });

  it("widzi tylko własne zamówienia; bez sesji: 401", async () => {
    const owner = await registerAndLogin("wlasny");
    const p1 = await createProduct("h", 2, 10);
    await placeOrder(owner, [[p1, 1]]);
    const other = await registerAndLogin("innyuser");
    expect((await (await summaryRequest(other)).json()).total_orders).toBe(0);
    expect((await summaryRequest()).status).toBe(401);
  });
});
