import type { Queryable } from "../db";

export type ProcessedCommand = {
  id: number;
  command_name: string;
  idempotency_key: string;
  user_id: number;
  order_id: number | null;
  created_at: string;
};

/** Wykonany wcześniej command o tej nazwie i kluczu (albo undefined). */
export async function find(commandName: string, idempotencyKey: string, db: Queryable): Promise<ProcessedCommand | undefined> {
  const { rows } = await db.query(
    `SELECT id, command_name, idempotency_key, user_id, order_id, created_at
     FROM processed_commands WHERE command_name = $1 AND idempotency_key = $2`,
    [commandName, idempotencyKey]
  );
  return rows[0];
}

/**
 * Zapis wykonanego commanda. ON CONFLICT DO NOTHING: gdy ten sam klucz zapisało w międzyczasie
 * inne żądanie, zwraca false (wywołujący przerywa transakcję) zamiast błędu bazy.
 */
export async function add(
  c: { command_name: string; idempotency_key: string; user_id: number; order_id: number | null },
  db: Queryable
): Promise<boolean> {
  const { rowCount } = await db.query(
    `INSERT INTO processed_commands (command_name, idempotency_key, user_id, order_id)
     VALUES ($1, $2, $3, $4) ON CONFLICT (command_name, idempotency_key) DO NOTHING`,
    [c.command_name, c.idempotency_key, c.user_id, c.order_id]
  );
  return rowCount === 1;
}
