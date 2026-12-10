// Form validation for the UI. These rules mirror backend/src/schemas.js.
// The browser check gives fast feedback; the server check is the one that counts.
import { z } from 'zod';
import { isValidImei } from './imei.js';

export const loginForm = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerForm = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const imeiForm = z.object({
  imei: z
    .string()
    .trim()
    .regex(/^\d{15}$/, 'IMEI must be exactly 15 digits')
    .refine(isValidImei, 'IMEI check digit is invalid. Check the number and try again.'),
  device_model: z.string().trim().max(100).optional(),
});

export const inventoryForm = z.object({
  title: z.string().trim().min(2, 'Title is required').max(150),
  category: z.string().trim().min(2, 'Category is required').max(60),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
});

export const topupForm = z.object({
  amount: z.coerce.number().min(5, 'Minimum top-up is 5.00').max(50000, 'Maximum top-up is 50,000.00'),
  reference: z.string().trim().max(100).optional(),
});

export const buyServiceForm = z.object({
  imei: z
    .string()
    .trim()
    .regex(/^\d{15}$/, 'IMEI must be exactly 15 digits')
    .refine(isValidImei, 'IMEI check digit is invalid. Check the number and try again.'),
  owner_confirmed: z.literal(true, {
    message: 'Confirm the device is yours or authorised for unlock',
  }),
});
