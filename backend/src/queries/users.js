// Raw SQL for the users table. Every value goes through $1, $2... placeholders.
import { pool } from '../lib/db.js';

// Public columns only. password_hash is never selected unless we need to check a login.
const PUBLIC_COLUMNS = 'id, name, email, role, created_at';

export async function createUser({ name, email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return rows[0];
}

// Only used by login, which needs the hash to compare passwords.
export async function findUserByEmailWithHash(email) {
  const { rows } = await pool.query(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = $1',
    [email],
  );
  return rows[0] ?? null;
}

export async function findUserById(id) {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] ?? null;
}
