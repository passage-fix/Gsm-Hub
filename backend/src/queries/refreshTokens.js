// Raw SQL for refresh tokens. We only ever store and look up the SHA-256 hash.
import { pool } from '../lib/db.js';

export async function insertRefreshToken({ userId, tokenHash, expiresAt }) {
  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, tokenHash, expiresAt],
  );
}

// Returns a row only if the token exists, is not revoked and has not expired.
export async function findActiveRefreshToken(tokenHash) {
  const { rows } = await pool.query(
    `SELECT id, user_id FROM refresh_tokens
     WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function revokeRefreshToken(tokenHash) {
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL',
    [tokenHash],
  );
}
