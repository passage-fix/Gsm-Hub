// Raw SQL for services, inventory and IMEI requests.
import { pool } from '../lib/db.js';
import { buildUpdateSet } from '../lib/sql.js';

// ---------- services ----------
export async function listActiveServices() {
  const { rows } = await pool.query(
    `SELECT id, name, description, price_cents
     FROM services WHERE is_active = TRUE ORDER BY name`,
  );
  return rows;
}

export async function createService(data) {
  const { rows } = await pool.query(
    `INSERT INTO services (name, description, price_cents, is_active)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, description, price_cents, is_active`,
    [data.name, data.description, data.price_cents, data.is_active ?? true],
  );
  return rows[0];
}

const SERVICE_FIELDS = ['name', 'description', 'price_cents', 'is_active'];

export async function updateService(id, patch) {
  const { sets, values } = buildUpdateSet(patch, SERVICE_FIELDS);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE services SET ${sets.join(', ')}, updated_at = now()
     WHERE id = $${values.length}
     RETURNING id, name, description, price_cents, is_active`,
    values,
  );
  return rows[0] ?? null;
}

// ---------- inventory ----------
export async function listInventory() {
  const { rows } = await pool.query(
    'SELECT id, title, category, price_cents, stock FROM inventory_items ORDER BY category, title',
  );
  return rows;
}

export async function createInventoryItem(data) {
  const { rows } = await pool.query(
    `INSERT INTO inventory_items (title, category, price_cents, stock, download_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, title, category, price_cents, stock`,
    [data.title, data.category, data.price_cents, data.stock, data.download_url ?? null],
  );
  return rows[0];
}

const INVENTORY_FIELDS = ['title', 'category', 'price_cents', 'stock', 'download_url'];

export async function updateInventoryItem(id, patch) {
  const { sets, values } = buildUpdateSet(patch, INVENTORY_FIELDS);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE inventory_items SET ${sets.join(', ')}, updated_at = now()
     WHERE id = $${values.length}
     RETURNING id, title, category, price_cents, stock`,
    values,
  );
  return rows[0] ?? null;
}

// ---------- IMEI requests ----------
const IMEI_COLUMNS = `r.id, r.imei, r.device_model, r.status, r.admin_note,
                      r.created_at, r.updated_at, r.user_id, u.name AS user_name`;

export async function createImeiRequest({ userId, imei, deviceModel }) {
  const { rows } = await pool.query(
    `INSERT INTO imei_requests (user_id, imei, device_model)
     VALUES ($1, $2, $3)
     RETURNING id, imei, device_model, status, admin_note, created_at, updated_at, user_id`,
    [userId, imei, deviceModel ?? null],
  );
  return rows[0];
}

export async function listImeiRequestsForUser(userId) {
  const { rows } = await pool.query(
    `SELECT ${IMEI_COLUMNS} FROM imei_requests r JOIN users u ON u.id = r.user_id
     WHERE r.user_id = $1 ORDER BY r.created_at DESC`,
    [userId],
  );
  return rows;
}

export async function listAllImeiRequests() {
  const { rows } = await pool.query(
    `SELECT ${IMEI_COLUMNS} FROM imei_requests r JOIN users u ON u.id = r.user_id
     ORDER BY r.created_at DESC`,
  );
  return rows;
}

const IMEI_FIELDS = ['status', 'admin_note'];

export async function updateImeiRequest(id, patch) {
  const { sets, values } = buildUpdateSet(patch, IMEI_FIELDS);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE imei_requests SET ${sets.join(', ')}, updated_at = now()
     WHERE id = $${values.length}
     RETURNING id, imei, device_model, status, admin_note, created_at, updated_at, user_id`,
    values,
  );
  return rows[0] ?? null;
}
