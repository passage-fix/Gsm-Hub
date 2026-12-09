// API tests that do NOT need a database: they check auth rules and validation responses.
// The database-backed flow lives in integration.test.js.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';

const app = createApp();
const customerToken = jwt.sign({ sub: '2', role: 'customer' }, process.env.JWT_ACCESS_SECRET, {
  algorithm: 'HS256',
  expiresIn: '5m',
});
const adminToken = jwt.sign({ sub: '1', role: 'admin' }, process.env.JWT_ACCESS_SECRET, {
  algorithm: 'HS256',
  expiresIn: '5m',
});

describe('API guards (no database)', () => {
  it('health check responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });

  it('admin routes reject anonymous users with 401', async () => {
    const res = await request(app).post('/api/services').send({});
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('admin routes reject customers with 403', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .set('Cookie', `access_token=${customerToken}`)
      .send({ title: 'x', category: 'y', price_cents: 1, stock: 1 });
    expect(res.status).toBe(403);
  });

  it('rejects a token signed with the wrong secret', async () => {
    const forged = jwt.sign({ sub: '1', role: 'admin' }, 'wrong-secret-wrong-secret-wrong-1234');
    const res = await request(app).get('/api/auth/me').set('Cookie', `access_token=${forged}`);
    expect(res.status).toBe(401);
  });

  it('IMEI request with a bad check digit returns 400 before touching the database', async () => {
    const res = await request(app)
      .post('/api/imei-requests')
      .set('Cookie', `access_token=${customerToken}`)
      .send({ imei: '490154203237519' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].field).toBe('imei');
  });

  it('login with a missing body returns 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('unknown route returns a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('does not expose the server signature header', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
