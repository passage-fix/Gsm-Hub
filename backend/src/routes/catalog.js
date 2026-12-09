// /api/services, /api/inventory and /api/imei-requests.
// Reading services and inventory is public. Changing them is admin only.
// IMEI requests belong to a user: customers see their own, admins see all.
import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  serviceCreateSchema,
  servicePatchSchema,
  inventoryCreateSchema,
  inventoryPatchSchema,
  imeiCreateSchema,
  imeiPatchSchema,
  idParamSchema,
} from '../schemas.js';
import {
  listActiveServices,
  createService,
  updateService,
  listInventory,
  createInventoryItem,
  updateInventoryItem,
  createImeiRequest,
  listImeiRequestsForUser,
  listAllImeiRequests,
  updateImeiRequest,
} from '../queries/catalog.js';

const router = Router();

// Helper: wraps async handlers so errors go to the error handler (Express 5 also does this).
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// ---------- services ----------
router.get('/services', wrap(async (_req, res) => {
  res.json({ data: await listActiveServices() });
}));

router.post('/services', requireAuth, requireRole('admin'), validate(serviceCreateSchema),
  wrap(async (req, res) => {
    res.status(201).json({ data: await createService(req.body) });
  }));

router.patch('/services/:id', requireAuth, requireRole('admin'),
  validate(idParamSchema, 'params'), validate(servicePatchSchema),
  wrap(async (req, res) => {
    const row = await updateService(req.params.id, req.body);
    if (!row) throw new HttpError(404, 'NOT_FOUND', 'Service not found');
    res.json({ data: row });
  }));

// ---------- inventory ----------
router.get('/inventory', wrap(async (_req, res) => {
  res.json({ data: await listInventory() });
}));

router.post('/inventory', requireAuth, requireRole('admin'), validate(inventoryCreateSchema),
  wrap(async (req, res) => {
    res.status(201).json({ data: await createInventoryItem(req.body) });
  }));

router.patch('/inventory/:id', requireAuth, requireRole('admin'),
  validate(idParamSchema, 'params'), validate(inventoryPatchSchema),
  wrap(async (req, res) => {
    const row = await updateInventoryItem(req.params.id, req.body);
    if (!row) throw new HttpError(404, 'NOT_FOUND', 'Inventory item not found');
    res.json({ data: row });
  }));

// ---------- IMEI requests ----------
router.post('/imei-requests', requireAuth, validate(imeiCreateSchema),
  wrap(async (req, res) => {
    const row = await createImeiRequest({
      userId: req.user.id,
      imei: req.body.imei,
      deviceModel: req.body.device_model,
    });
    res.status(201).json({ data: row });
  }));

router.get('/imei-requests', requireAuth, wrap(async (req, res) => {
  const rows = req.user.role === 'admin'
    ? await listAllImeiRequests()
    : await listImeiRequestsForUser(req.user.id);
  res.json({ data: rows });
}));

// Only admins change the status. Customers cannot change their own request.
router.patch('/imei-requests/:id', requireAuth, requireRole('admin'),
  validate(idParamSchema, 'params'), validate(imeiPatchSchema),
  wrap(async (req, res) => {
    const row = await updateImeiRequest(req.params.id, req.body);
    if (!row) throw new HttpError(404, 'NOT_FOUND', 'IMEI request not found');
    res.json({ data: row });
  }));

export default router;
