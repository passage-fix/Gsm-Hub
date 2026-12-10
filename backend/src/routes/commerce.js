// Wallet, top-ups, orders and gated downloads.
// Money rules: a wallet balance only changes inside a transaction, and every change is written
// to wallet_ledger. Stock and balance changes for one order happen together or not at all.
import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { pool, withTransaction } from '../lib/db.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { idParamSchema, topupCreateSchema, topupDecideSchema, orderCreateSchema, orderPatchSchema } from '../schemas.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Creates the wallet row the first time it is needed. Safe to call repeatedly.
async function ensureWallet(client, userId) {
  await client.query('INSERT INTO wallets (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [userId]);
}

async function addLedger(client, { userId, amountCents, kind, reference }) {
  await client.query(
    'INSERT INTO wallet_ledger (user_id, amount_cents, kind, reference) VALUES ($1, $2, $3, $4)',
    [userId, amountCents, kind, reference ?? null],
  );
}

// ---------- wallet ----------
router.get('/wallet', requireAuth, wrap(async (req, res) => {
  const { rows: wallet } = await pool.query('SELECT balance_cents FROM wallets WHERE user_id = $1', [req.user.id]);
  const { rows: ledger } = await pool.query(
    `SELECT id, amount_cents, kind, reference, created_at
     FROM wallet_ledger WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 50`,
    [req.user.id],
  );
  res.json({ data: { balance_cents: wallet[0]?.balance_cents ?? 0, ledger } });
}));

// ---------- top-up requests ----------
router.post('/wallet/topups', requireAuth, validate(topupCreateSchema), wrap(async (req, res) => {
  const { rows } = await pool.query(
    `INSERT INTO topup_requests (user_id, amount_cents, reference)
     VALUES ($1, $2, $3)
     RETURNING id, amount_cents, reference, status, created_at`,
    [req.user.id, req.body.amount_cents, req.body.reference ?? null],
  );
  res.status(201).json({ data: rows[0] });
}));

router.get('/wallet/topups', requireAuth, wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, amount_cents, reference, status, admin_note, created_at, decided_at
     FROM topup_requests WHERE user_id = $1 ORDER BY created_at DESC`,
    [req.user.id],
  );
  res.json({ data: rows });
}));

router.get('/admin/topups', requireAuth, requireRole('admin'), wrap(async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT t.id, t.amount_cents, t.reference, t.status, t.admin_note, t.created_at, t.decided_at,
            u.name AS user_name, u.email AS user_email
     FROM topup_requests t JOIN users u ON u.id = t.user_id
     ORDER BY (t.status = 'pending') DESC, t.created_at DESC`,
  );
  res.json({ data: rows });
}));

// Approving a top-up credits the wallet. Rejecting it changes nothing else.
router.patch('/admin/topups/:id', requireAuth, requireRole('admin'),
  validate(idParamSchema, 'params'), validate(topupDecideSchema),
  wrap(async (req, res) => {
    const row = await withTransaction(async (client) => {
      const { rows } = await client.query('SELECT * FROM topup_requests WHERE id = $1 FOR UPDATE', [req.params.id]);
      const topup = rows[0];
      if (!topup) throw new HttpError(404, 'NOT_FOUND', 'Top-up request not found');
      if (topup.status !== 'pending') throw new HttpError(409, 'ALREADY_DECIDED', 'This request was already decided');

      if (req.body.status === 'approved') {
        await ensureWallet(client, topup.user_id);
        await client.query(
          'UPDATE wallets SET balance_cents = balance_cents + $2, updated_at = now() WHERE user_id = $1',
          [topup.user_id, topup.amount_cents],
        );
        await addLedger(client, {
          userId: topup.user_id,
          amountCents: topup.amount_cents,
          kind: 'topup',
          reference: `top-up #${topup.id}`,
        });
      }

      const { rows: updated } = await client.query(
        `UPDATE topup_requests SET status = $2, admin_note = $3, decided_at = now()
         WHERE id = $1 RETURNING id, amount_cents, reference, status, admin_note, decided_at`,
        [topup.id, req.body.status, req.body.admin_note ?? null],
      );
      return updated[0];
    });
    res.json({ data: row });
  }));

// ---------- orders ----------
// Placing an order: checks the price, takes stock, debits the wallet and records the order.
router.post('/orders', requireAuth, validate(orderCreateSchema), wrap(async (req, res) => {
  const { item_type: itemType, item_id: itemId, imei } = req.body;

  const order = await withTransaction(async (client) => {
    await ensureWallet(client, req.user.id);
    const { rows: walletRows } = await client.query(
      'SELECT balance_cents FROM wallets WHERE user_id = $1 FOR UPDATE',
      [req.user.id],
    );

    let title;
    let price;
    if (itemType === 'service') {
      const { rows } = await client.query(
        'SELECT name, price_cents FROM services WHERE id = $1 AND is_active = TRUE',
        [itemId],
      );
      if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Service not found');
      ({ name: title, price_cents: price } = rows[0]);
    } else {
      // Lock the row so two buyers cannot both take the last item.
      const { rows } = await client.query(
        'SELECT title, price_cents, stock FROM inventory_items WHERE id = $1 FOR UPDATE',
        [itemId],
      );
      if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Item not found');
      if (rows[0].stock < 1) throw new HttpError(409, 'OUT_OF_STOCK', 'This item is out of stock');
      ({ title, price_cents: price } = rows[0]);
      await client.query('UPDATE inventory_items SET stock = stock - 1, updated_at = now() WHERE id = $1', [itemId]);
    }

    if ((walletRows[0]?.balance_cents ?? 0) < price) {
      throw new HttpError(402, 'INSUFFICIENT_FUNDS', 'Your wallet balance is too low. Top up first.');
    }

    await client.query(
      'UPDATE wallets SET balance_cents = balance_cents - $2, updated_at = now() WHERE user_id = $1',
      [req.user.id, price],
    );
    if (price > 0) {
      await addLedger(client, { userId: req.user.id, amountCents: -price, kind: 'order', reference: `${itemType} ${title}` });
    }

    const { rows } = await client.query(
      `INSERT INTO orders (user_id, item_type, item_id, item_title, amount_cents, imei)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, item_type, item_title, amount_cents, imei, status, created_at`,
      [req.user.id, itemType, itemId, title, price, imei ?? null],
    );
    return rows[0];
  });

  res.status(201).json({ data: order });
}));

// Customers see only their own orders. The delivery note appears only once the order is delivered.
router.get('/orders', requireAuth, wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT o.id, o.item_type, o.item_title, o.amount_cents, o.imei, o.status, o.created_at, o.updated_at,
            CASE WHEN o.status = 'delivered' THEN o.delivery_note END AS delivery_note,
            (o.status = 'delivered' AND i.download_url IS NOT NULL) AS has_download
     FROM orders o
     LEFT JOIN inventory_items i ON o.item_type = 'inventory' AND i.id = o.item_id
     WHERE o.user_id = $1
     ORDER BY o.created_at DESC`,
    [req.user.id],
  );
  res.json({ data: rows });
}));

router.get('/admin/orders', requireAuth, requireRole('admin'), wrap(async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT o.id, o.item_type, o.item_title, o.amount_cents, o.imei, o.status, o.delivery_note,
            o.created_at, o.updated_at, u.name AS user_name, u.email AS user_email
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY (o.status IN ('pending', 'processing')) DESC, o.created_at DESC`,
  );
  res.json({ data: rows });
}));

const FINAL_STATES = ['delivered', 'failed', 'cancelled'];

// Admin moves an order along. Failed or cancelled orders are refunded and their stock is returned.
router.patch('/admin/orders/:id', requireAuth, requireRole('admin'),
  validate(idParamSchema, 'params'), validate(orderPatchSchema),
  wrap(async (req, res) => {
    const row = await withTransaction(async (client) => {
      const { rows } = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [req.params.id]);
      const order = rows[0];
      if (!order) throw new HttpError(404, 'NOT_FOUND', 'Order not found');
      if (FINAL_STATES.includes(order.status)) {
        throw new HttpError(409, 'ORDER_FINAL', `This order is already ${order.status}`);
      }

      const next = req.body.status;
      if (next === 'failed' || next === 'cancelled') {
        await ensureWallet(client, order.user_id);
        await client.query(
          'UPDATE wallets SET balance_cents = balance_cents + $2, updated_at = now() WHERE user_id = $1',
          [order.user_id, order.amount_cents],
        );
        if (order.amount_cents > 0) {
          await addLedger(client, {
            userId: order.user_id,
            amountCents: order.amount_cents,
            kind: 'refund',
            reference: `order #${order.id} ${next}`,
          });
        }
        if (order.item_type === 'inventory') {
          await client.query('UPDATE inventory_items SET stock = stock + 1, updated_at = now() WHERE id = $1', [order.item_id]);
        }
      }

      const { rows: updated } = await client.query(
        `UPDATE orders SET status = $2, delivery_note = COALESCE($3, delivery_note), updated_at = now()
         WHERE id = $1
         RETURNING id, item_type, item_title, amount_cents, imei, status, delivery_note, updated_at`,
        [order.id, next, req.body.delivery_note ?? null],
      );
      return updated[0];
    });
    res.json({ data: row });
  }));

// Download gate: the buyer (or an admin) gets the file only when the order is delivered.
// The link is read from the database and never taken from the request.
router.get('/orders/:id/download', requireAuth, validate(idParamSchema, 'params'), wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT o.user_id, o.status, i.download_url
     FROM orders o
     LEFT JOIN inventory_items i ON o.item_type = 'inventory' AND i.id = o.item_id
     WHERE o.id = $1`,
    [req.params.id],
  );
  const order = rows[0];
  // Same answer for "not yours" and "does not exist", so order numbers cannot be guessed.
  // Postgres returns bigint IDs as text, so compare as numbers.
  if (!order || (Number(order.user_id) !== req.user.id && req.user.role !== 'admin')) {
    throw new HttpError(404, 'NOT_FOUND', 'Order not found');
  }
  if (order.status !== 'delivered') throw new HttpError(403, 'NOT_DELIVERED', 'This order has not been delivered yet');
  if (!order.download_url) throw new HttpError(404, 'NO_DOWNLOAD', 'This order has no download');
  res.redirect(302, order.download_url);
}));

export default router;
