-- 004: digital inventory (digital goods such as software keys, e-SIM plans, accounts)
CREATE TABLE inventory_items (
  id           BIGSERIAL PRIMARY KEY,
  title        TEXT        NOT NULL,
  category     TEXT        NOT NULL,
  price_cents  INTEGER     NOT NULL CHECK (price_cents >= 0),
  stock        INTEGER     NOT NULL CHECK (stock >= 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX inventory_items_category_idx ON inventory_items (category);
