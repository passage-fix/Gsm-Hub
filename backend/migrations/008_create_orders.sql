-- 008: orders. An order is placed against a service (needs an IMEI) or an inventory item.
-- The amount is copied onto the order, so later price changes do not alter past orders.
CREATE TABLE orders (
  id            BIGSERIAL PRIMARY KEY,
  user_id       BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  item_type     TEXT        NOT NULL CHECK (item_type IN ('service', 'inventory')),
  item_id       BIGINT      NOT NULL,
  item_title    TEXT        NOT NULL,
  amount_cents  INTEGER     NOT NULL CHECK (amount_cents >= 0),
  imei          CHAR(15)    CHECK (imei IS NULL OR imei ~ '^[0-9]{15}$'),
  status        TEXT        NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'processing', 'delivered', 'failed', 'cancelled')),
  delivery_note TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX orders_user_id_idx ON orders (user_id);
