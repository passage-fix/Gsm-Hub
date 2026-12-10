// Zod schemas = the request validation for the API. They match docs/api-contract.md.
// Frontend uses the same rules for UX, but the server never trusts the frontend.
import { z } from 'zod';
import { isValidImei } from './lib/imei.js';

const priceCents = z.number().int().min(0).max(100_000_000);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(1).max(1000),
  price_cents: priceCents,
  is_active: z.boolean().optional(),
});

export const servicePatchSchema = serviceCreateSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: 'Send at least one field to update' },
);

export const inventoryCreateSchema = z.object({
  title: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(60),
  price_cents: priceCents,
  stock: z.number().int().min(0).max(1_000_000),
  download_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v.startsWith('https://'), 'Download link must start with https://')
    .optional(),
});

export const inventoryPatchSchema = inventoryCreateSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: 'Send at least one field to update' },
);

export const imeiCreateSchema = z.object({
  imei: z
    .string()
    .trim()
    .regex(/^\d{15}$/, 'IMEI must be exactly 15 digits')
    .refine(isValidImei, 'IMEI check digit is invalid'),
  device_model: z.string().trim().max(100).optional(),
});

export const imeiPatchSchema = z
  .object({
    status: z.enum(['pending', 'in_progress', 'completed', 'rejected']).optional(),
    admin_note: z.string().trim().max(500).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Send at least one field to update' });

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

// ---------- wallet, top-ups and orders ----------
export const topupCreateSchema = z.object({
  amount_cents: z.number().int().min(500, 'Minimum top-up is 5.00').max(5_000_000),
  reference: z.string().trim().max(100).optional(),
});

export const topupDecideSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  admin_note: z.string().trim().max(500).optional(),
});

export const orderCreateSchema = z
  .object({
    item_type: z.enum(['service', 'inventory']),
    item_id: z.number().int().positive(),
    imei: z
      .string()
      .trim()
      .regex(/^\d{15}$/, 'IMEI must be exactly 15 digits')
      .refine(isValidImei, 'IMEI check digit is invalid')
      .optional(),
    owner_confirmed: z.boolean().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.item_type === 'service') {
      if (!v.imei) ctx.addIssue({ code: 'custom', path: ['imei'], message: 'IMEI is required for this service' });
      if (v.owner_confirmed !== true) {
        ctx.addIssue({
          code: 'custom',
          path: ['owner_confirmed'],
          message: 'Confirm the device is yours or authorised for unlock',
        });
      }
    }
  });

export const orderPatchSchema = z.object({
  status: z.enum(['processing', 'delivered', 'failed', 'cancelled']),
  delivery_note: z.string().trim().max(2000).optional(),
});

