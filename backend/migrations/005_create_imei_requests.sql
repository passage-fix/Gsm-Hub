-- 005: IMEI service requests (the project's stand-out feature)
-- A customer submits a 15-digit IMEI; an admin works through the status.
-- The CHECK constraint enforces the format at the database level too,
-- so bad data is rejected even if application validation is bypassed.
CREATE TABLE imei_requests (
  id            BIGSERIAL PRIMARY KEY,
  user_id       BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  imei          CHAR(15)    NOT NULL CHECK (imei ~ '^[0-9]{15}$'),
  device_model  TEXT,
  status        TEXT        NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
  admin_note    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX imei_requests_user_id_idx ON imei_requests (user_id);
