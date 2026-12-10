// One shared connection pool for the whole app.
// Neon requires SSL, so we always enable it and verify the certificate.
import pg from 'pg';
import { config } from '../config.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: { rejectUnauthorized: true },
  max: 10, // Neon free tier allows a limited number of connections
  idleTimeoutMillis: 30_000,
});

// Without this handler, an idle connection error would crash the process.
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err.message);
});

// Runs several queries as one unit. If any query fails, everything is rolled back.
// Used for money movements, so a wallet debit and its order are either both saved or neither.
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
