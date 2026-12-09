// Unit tests: no database, no network. They check pure logic and validation rules.
import { describe, it, expect } from 'vitest';
import { isValidImei } from '../src/lib/imei.js';
import { buildUpdateSet } from '../src/lib/sql.js';
import { registerSchema, imeiCreateSchema, servicePatchSchema } from '../src/schemas.js';

describe('isValidImei (Luhn check digit)', () => {
  it('accepts a valid 15-digit IMEI', () => {
    expect(isValidImei('490154203237518')).toBe(true);
  });

  it('rejects when the check digit is wrong', () => {
    expect(isValidImei('490154203237519')).toBe(false);
  });

  it('rejects wrong length or non-digits', () => {
    expect(isValidImei('49015420323751')).toBe(false);
    expect(isValidImei('4901542032375180')).toBe(false);
    expect(isValidImei('49015420323751A')).toBe(false);
  });
});

describe('buildUpdateSet (safe PATCH builder)', () => {
  it('only uses allowed columns and numbers the parameters', () => {
    const { sets, values } = buildUpdateSet(
      { name: 'New', role: 'admin', price_cents: 500 },
      ['name', 'price_cents'],
    );
    expect(sets).toEqual(['name = $1', 'price_cents = $2']);
    expect(values).toEqual(['New', 500]);
  });

  it('never puts user text into the SQL string', () => {
    const { sets } = buildUpdateSet({ name: "x'; DROP TABLE users; --" }, ['name']);
    expect(sets.join('')).not.toContain('DROP');
  });
});

describe('request schemas', () => {
  it('registration rejects a short password and normalises the email', () => {
    expect(registerSchema.safeParse({ name: 'Ann', email: 'A@B.COM', password: 'short' }).success).toBe(false);
    const ok = registerSchema.parse({ name: ' Ann ', email: 'A@B.COM', password: 'longenough' });
    expect(ok.email).toBe('a@b.com');
    expect(ok.name).toBe('Ann');
  });

  it('IMEI schema rejects an invalid check digit', () => {
    expect(imeiCreateSchema.safeParse({ imei: '490154203237519' }).success).toBe(false);
    expect(imeiCreateSchema.safeParse({ imei: '490154203237518' }).success).toBe(true);
  });

  it('PATCH schemas reject an empty body', () => {
    expect(servicePatchSchema.safeParse({}).success).toBe(false);
  });
});
