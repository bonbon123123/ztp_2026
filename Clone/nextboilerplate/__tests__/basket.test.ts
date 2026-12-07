import { Pool, PoolClient } from "pg";

// Testy integracyjne pełnego procesu zakupowego (odpowiednik test_basket.py z instrukcji):
// rejestracja/logowanie → koszyk → checkout → zamówienie → zakończenie (Idempotency-Key, state machine)
// → powiadomienia EMAIL i PUSH przetworzone przez worker.
// Baza: każdy test w transakcji wycofywanej na końcu. Handlery z withTransaction (pool.connect)
// dostają tego samego klienta, a ich BEGIN/COMMIT/ROLLBACK zamieniamy na savepointy.
// Wysyłka: prawdziwa — MailHog (8025) i ntfy (8088), uruchomione przez docker compose.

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
import { GET as GET_CART } from "../app/api/v1/cart/route";
import { POST as ADD_ITEM } from "../app/api/v1/cart/items/route";
import { POST as CHECKOUT } from "../app/api/v1/cart/checkout/route";
import { GET as LIST_ORDERS } from "../app/api/v1/orders/route";
import { GET as GET_ORDER } from "../app/api/v1/orders/[order_id]/route";
import { POST as COMPLETE } from "../app/api/v1/orders/[order_id]/complete/route";
import { executeNotification } from "../lib/Service/notification";
import { findReady } from "../lib/Repository/notification";
import { validateStatusTransition, canTransition } from "../lib/Service/orderStateMachine";

const BASE = "http://localhost/api/v1";
const MAILHOG_API = "http://localhost:8025/api/v2";
const NTFY = "http://localhost:8088";
const RUN = Date.now(); // unikalny znacznik przebiegu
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

const completeRequest = (orderId: number, token: string, key?: string) =>
  COMPLETE(
    request(`orders/${orderId}/complete`, { method: "POST", token, headers: key ? { "Idempotency-Key": key } : {} }),
    orderCtx(orderId)
  );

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
  const token = /auth_token=([^;]*)/.exec(res.headers.get("set-cookie") ?? "")![1];
  return { mail, token };
}

/** Produkt testowy (w transakcji testu — znika po ROLLBACK). */
async function createProduct(suffix: string, price: number, quantity: number) {
  const { rows } = await mockClient.query(
    `INSERT INTO products (name, price, quantity, category_id)
     VALUES ($1, $2, $3, (SELECT id FROM categories ORDER BY id LIMIT 1)) RETURNING id`,
    [`T${suffix}${RUN % 1_000_000}`, price, quantity]
  );
  return rows[0].id as number;
}

/** Użytkownik z koszykiem (2 pozycje) i złożonym zamówieniem PENDING. */
async function userWithOrder(name: string) {
  const user = await registerAndLogin(name);
  const p1 = await createProduct("a", 3.5, 10);
  const p2 = await createProduct("b", 12, 5);
  for (const [product_id, quantity] of [[p1, 2], [p2, 1]]) {
    const res = await ADD_ITEM(request("cart/items", { method: "POST", token: user.token, body: { product_id, quantity } }));
    expect(res.status).toBe(201);
  }
  const res = await CHECKOUT(request("cart/checkout", { method: "POST", token: user.token }));
  expect(res.status).toBe(201);
  const order = await res.json();
  return { ...user, order, p1, p2 };
}

const countRows = async (sql: string, params: unknown[]) =>
  (await mockClient.query(sql, params)).rows[0].n as number;

const processedCount = (orderId: number) =>
  countRows("SELECT COUNT(*)::int AS n FROM processed_commands WHERE order_id = $1", [orderId]);

const notificationsFor = async (orderNumber: string) =>
  (
    await mockClient.query("SELECT channel, recipient, status, content FROM notifications WHERE content LIKE $1 ORDER BY channel", [
      `%${orderNumber}%`,
    ])
  ).rows;

const key = (name: string) => `${name}-${RUN}`;

beforeEach(async () => {
  mockClient = await realPool.connect();
  await mockClient.query("BEGIN");
});

afterEach(async () => {
  await mockClient.query("ROLLBACK");
  mockClient.release();
});

afterAll(async () => {
  // dowód, że testy nie zostawiły śladów w bazie
  const { rows } = await realPool.query("SELECT COUNT(*)::int AS n FROM users WHERE email LIKE $1", [`%.${RUN}@%`]);
  expect(rows[0].n).toBe(0);
  const pc = await realPool.query("SELECT COUNT(*)::int AS n FROM processed_commands WHERE idempotency_key LIKE $1", [`%-${RUN}`]);
  expect(pc.rows[0].n).toBe(0);
  await realPool.end();
});

describe("State machine zamówienia", () => {
  it("PENDING → COMPLETED i PENDING → CANCELLED dozwolone; ze stanów końcowych nie ma przejść", () => {
    expect(canTransition("PENDING", "COMPLETED")).toBe(true);
    expect(canTransition("PENDING", "CANCELLED")).toBe(true);
    for (const from of ["COMPLETED", "CANCELLED"] as const) {
      for (const to of ["PENDING", "COMPLETED", "CANCELLED"] as const) {
        expect(canTransition(from, to)).toBe(false);
      }
    }
    expect(() => validateStatusTransition("COMPLETED", "COMPLETED")).toThrow(/niedozwolone/);
  });
});

describe("Pełny proces: koszyk → checkout → zakończenie zamówienia", () => {
  it("rejestracja, logowanie, koszyk, checkout tworzy zamówienie PENDING widoczne w historii", async () => {
    const user = await registerAndLogin("proces");
    const p1 = await createProduct("a", 3.5, 10);
    const res = await ADD_ITEM(request("cart/items", { method: "POST", token: user.token, body: { product_id: p1, quantity: 2 } }));
    expect(res.status).toBe(201);

    const cart = await (await GET_CART(request("cart", { token: user.token }))).json();
    expect(cart).toMatchObject({ items_count: 2, total_amount: 7 });

    const checkout = await CHECKOUT(request("cart/checkout", { method: "POST", token: user.token }));
    expect(checkout.status).toBe(201);
    const order = await checkout.json();
    expect(order).toMatchObject({ status: "PENDING", items_count: 2, total_amount: 7, completed_at: null });
    expect(order.order_number).toMatch(/^ZAM-\d{8}-\d{6}$/);

    const list = await (await LIST_ORDERS(request("orders", { token: user.token }))).json();
    expect(list.map((o: { id: number }) => o.id)).toContain(order.id);
    const cartAfter = await (await GET_CART(request("cart", { token: user.token }))).json();
    expect(cartAfter.items).toHaveLength(0);
  });

  it("complete: 200, status COMPLETED, zapis w processed_commands, powiadomienia EMAIL i PUSH", async () => {
    const { token, mail, order } = await userWithOrder("complete");
    const res = await completeRequest(order.id, token, key("complete-test-001"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Idempotent-Replayed")).toBe("false");
    const body = await res.json();
    expect(body).toMatchObject({ id: order.id, status: "COMPLETED" });
    expect(body.completed_at).not.toBeNull();

    const details = await (await GET_ORDER(request(`orders/${order.id}`, { token }), orderCtx(order.id))).json();
    expect(details.status).toBe("COMPLETED");

    const { rows } = await mockClient.query(
      "SELECT command_name, idempotency_key, order_id FROM processed_commands WHERE order_id = $1",
      [order.id]
    );
    expect(rows).toEqual([{ command_name: "CompleteOrderCommand", idempotency_key: key("complete-test-001"), order_id: order.id }]);

    const notifications = await notificationsFor(order.order_number);
    expect(notifications).toHaveLength(2);
    expect(notifications[0]).toMatchObject({ channel: "EMAIL", recipient: mail, status: "PENDING" });
    expect(notifications[1]).toMatchObject({ channel: "PUSH", recipient: "test", status: "PENDING" });
    expect(notifications[0].content).toContain("Liczba pozycji: 2, liczba sztuk: 3");
    expect(notifications[0].content).toContain("Suma: 19.00 zł");
    expect(notifications[0].content).toContain("Status: COMPLETED");
  });

  it("ten sam Idempotency-Key: 200 z bieżącym zamówieniem, bez drugiego wykonania (brak duplikatów)", async () => {
    const { token, order } = await userWithOrder("idem");
    expect((await completeRequest(order.id, token, key("idem"))).status).toBe(200);

    const again = await completeRequest(order.id, token, key("idem"));
    expect(again.status).toBe(200);
    expect(again.headers.get("Idempotent-Replayed")).toBe("true");
    expect((await again.json()).status).toBe("COMPLETED");

    expect(await processedCount(order.id)).toBe(1);
    expect(await notificationsFor(order.order_number)).toHaveLength(2);
  });

  it("inny klucz dla zakończonego zamówienia: 409 (state machine), nic nowego nie powstaje", async () => {
    const { token, order } = await userWithOrder("inny");
    expect((await completeRequest(order.id, token, key("pierwszy"))).status).toBe(200);

    const res = await completeRequest(order.id, token, key("drugi"));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toContain("COMPLETED do COMPLETED");
    expect(await processedCount(order.id)).toBe(1);
    expect(await notificationsFor(order.order_number)).toHaveLength(2);
  });

  it("brak nagłówka Idempotency-Key: 400, zamówienie zostaje PENDING", async () => {
    const { token, order } = await userWithOrder("brakklucza");
    const res = await completeRequest(order.id, token);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("Idempotency-Key");
    const details = await (await GET_ORDER(request(`orders/${order.id}`, { token }), orderCtx(order.id))).json();
    expect(details.status).toBe("PENDING");
    expect(await processedCount(order.id)).toBe(0);
  });

  it("klucz użyty dla innego zamówienia: 409, drugie zamówienie zostaje PENDING", async () => {
    const first = await userWithOrder("klucz1");
    expect((await completeRequest(first.order.id, first.token, key("wspolny"))).status).toBe(200);

    // drugie zamówienie tego samego użytkownika
    const res = await ADD_ITEM(
      request("cart/items", { method: "POST", token: first.token, body: { product_id: first.p1, quantity: 1 } })
    );
    expect(res.status).toBe(201);
    const second = await (await CHECKOUT(request("cart/checkout", { method: "POST", token: first.token }))).json();

    const conflict = await completeRequest(second.id, first.token, key("wspolny"));
    expect(conflict.status).toBe(409);
    const details = await (await GET_ORDER(request(`orders/${second.id}`, { token: first.token }), orderCtx(second.id))).json();
    expect(details.status).toBe("PENDING");
    // odrzucona operacja nie zostawia śladów: brak wpisu w processed_commands i brak powiadomień
    expect(await processedCount(second.id)).toBe(0);
    expect(await notificationsFor(second.order_number)).toHaveLength(0);
  });

  it("cudze zamówienie: 404; bez sesji: 401", async () => {
    const owner = await userWithOrder("wlasciciel");
    const other = await registerAndLogin("obcy");
    expect((await completeRequest(owner.order.id, other.token, key("obcy"))).status).toBe(404);

    const anon = await COMPLETE(
      request(`orders/${owner.order.id}/complete`, { method: "POST", headers: { "Idempotency-Key": key("anon") } }),
      orderCtx(owner.order.id)
    );
    expect(anon.status).toBe(401);
  });

  it("worker przetwarza powiadomienia o zakończeniu: SENT, wiadomość w MailHog i w ntfy", async () => {
    const { token, mail, order } = await userWithOrder("worker");
    expect((await completeRequest(order.id, token, key("worker"))).status).toBe(200);

    // scheduled_at = teraz + 1 s; worker wybiera scheduled_at <= now(), a now() w transakcji testu stoi
    // w miejscu — przesuwamy termin o 2 s wstecz zamiast czekać.
    const { rows: due } = await mockClient.query(
      "SELECT bool_and(scheduled_at > now()) AS future FROM notifications WHERE content LIKE $1",
      [`%${order.order_number}%`]
    );
    expect(due[0].future).toBe(true); // przed terminem worker ich nie rusza
    await mockClient.query("UPDATE notifications SET scheduled_at = scheduled_at - interval '2 seconds' WHERE content LIKE $1", [
      `%${order.order_number}%`,
    ]);
    // krok workera (processReadyNotifications) ograniczony do powiadomień tego testu — żeby nie wysyłać
    // cudzych rekordów PENDING z bazy deweloperskiej (ich SENT i tak cofnąłby ROLLBACK)
    const ready = (await findReady()).filter((n) => n.content.includes(order.order_number));
    expect(ready).toHaveLength(2);
    for (const n of ready) await executeNotification(n.id);

    const notifications = await notificationsFor(order.order_number);
    expect(notifications.map((n: { status: string }) => n.status)).toEqual(["SENT", "SENT"]);

    const mails = await (await fetch(`${MAILHOG_API}/search?kind=to&query=${encodeURIComponent(mail)}`)).json();
    expect(mails.total).toBeGreaterThanOrEqual(1);
    const ntfy = await (await fetch(`${NTFY}/test/json?poll=1&since=5m`)).text();
    expect(ntfy).toContain(order.order_number);
  });
});
