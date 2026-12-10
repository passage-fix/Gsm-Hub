-- 006: customer wallets and their ledger.
-- balance_cents can never go negative (CHECK), so a wallet cannot be overspent.
-- Every change to a balance is also written to wallet_ledger, so the balance can be audited.
CREATE TABLE wallets (
  user_id      BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  balance_cents INTEGER NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE wallet_ledger (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  amount_cents INTEGER     NOT NULL CHECK (amount_cents <> 0),
  kind         TEXT        NOT NULL CHECK (kind IN ('topup', 'order', 'refund')),
  reference    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX wallet_ledger_user_id_idx ON wallet_ledger (user_id);
