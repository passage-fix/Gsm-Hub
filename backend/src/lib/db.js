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
