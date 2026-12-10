-- 007: top-up requests. A customer says they have paid by bank transfer;
-- an admin checks the bank statement and approves, which credits the wallet.
CREATE TABLE topup_requests (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  amount_cents INTEGER     NOT NULL CHECK (amount_cents > 0),
  reference    TEXT,
  status       TEXT        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at   TIMESTAMPTZ
);

CREATE INDEX topup_requests_user_id_idx ON topup_requests (user_id);
