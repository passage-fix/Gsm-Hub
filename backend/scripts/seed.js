// Inserts test data: one admin user plus sample services and inventory.
// Usage: npm run seed   (needs ADMIN_EMAIL and ADMIN_PASSWORD in .env)
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { pool } from '../src/lib/db.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in backend/.env first.');
  process.exit(1);
}

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    // ON CONFLICT DO NOTHING: running the seed twice does not create duplicates.
    await client.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ('Admin', $1, $2, 'admin')
       ON CONFLICT (email) DO NOTHING`,
      [ADMIN_EMAIL.toLowerCase(), hash],
    );

    await client.query(
      `INSERT INTO services (name, description, price_cents)
       SELECT * FROM (VALUES
         ('IMEI Check', 'Check a phone IMEI for carrier lock and blacklist status.', 1500),
         ('Device Unlock', 'Remote unlock request for eligible devices.', 5000),
         ('Digital Marketing Setup', 'Social media and listing setup for your shop.', 20000)
       ) AS s(name, description, price_cents)
       WHERE NOT EXISTS (SELECT 1 FROM services)`,
    );

    await client.query(
      `INSERT INTO inventory_items (title, category, price_cents, stock)
       SELECT * FROM (VALUES
         ('Netflix Gift Card 1 Month', 'Gift Cards', 1200, 25),
         ('Windows 11 Activation Key', 'Software', 3500, 10),
         ('Phone eSIM Data 5GB', 'eSIM', 800, 40)
       ) AS i(title, category, price_cents, stock)
       WHERE NOT EXISTS (SELECT 1 FROM inventory_items)`,
    );

    await client.query('COMMIT');
    console.log('Seed complete.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
