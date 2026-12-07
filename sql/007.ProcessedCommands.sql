-- Projekt 3, etap 3: idempotencja commandów + statusy zamówień

-- wykonane commandy — ten sam (command_name, idempotency_key) nie zostanie wykonany drugi raz
CREATE TABLE IF NOT EXISTS processed_commands (
  id              SERIAL PRIMARY KEY,
  command_name    VARCHAR NOT NULL,
  idempotency_key VARCHAR NOT NULL,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id        INTEGER REFERENCES orders(id) ON DELETE CASCADE, -- zasób, którego dotyczył command
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_processed_command_key UNIQUE (command_name, idempotency_key)
);

-- dozwolone statusy zamówienia (przejścia waliduje state machine w aplikacji)
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('PENDING', 'COMPLETED', 'CANCELLED'));
ALTER TABLE orders ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
