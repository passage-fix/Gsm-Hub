-- 003: services shown on the Services page
-- Prices are stored in cents (integers) to avoid floating-point rounding errors.
CREATE TABLE services (
  id           BIGSERIAL PRIMARY KEY,
  name         TEXT        NOT NULL,
  description  TEXT        NOT NULL,
  price_cents  INTEGER     NOT NULL CHECK (price_cents >= 0),
  is_active    BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
