// Integration tests: real database. Runs only when TEST_DATABASE_URL is set.
// Use a SEPARATE Neon branch for tests, never the production branch.
// Before running: npm run migrate (with DATABASE_URL pointing at the test branch).
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/lib/db.js';

const hasDb = Boolean(process.env.TEST_DATABASE_URL);
const app = createApp();
const agent = request.agent(app); // keeps cookies between requests, like a browser would

const email = `test-${Date.now()}@example.com`;
const password = 'correct-horse-battery';

describe.skipIf(!hasDb)('auth flow against the database', () => {
  beforeAll(async () => {
    await pool.query('DELETE FROM users WHERE email LIKE $1', ['test-%@example.com']);
  });

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email LIKE $1', ['test-%@example.com']);
    await pool.end();
  });

  it('register -> me -> logout -> me is 401', async () => {
    const reg = await agent.post('/api/auth/register').send({ name: 'Test User', email, password });
    expect(reg.status).toBe(201);
    expect(reg.body.data.password_hash).toBeUndefined();
    expect(reg.body.data.role).toBe('customer');

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(email);

    await agent.post('/api/auth/logout').expect(204);
    const after = await agent.get('/api/auth/me');
    expect(after.status).toBe(401);
  });

  it('login with the wrong password gives the same generic message', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong-password-1' });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Email or password is incorrect');
  });

  it('a customer cannot change an IMEI request status', async () => {
    const login = await request(app).post('/api/auth/login').send({ email, password });
    const cookie = login.headers['set-cookie'].map((c) => c.split(';')[0]).join('; ');

    const created = await request(app)
      .post('/api/imei-requests')
      .set('Cookie', cookie)
      .send({ imei: '490154203237518', device_model: 'Test phone' });
    expect(created.status).toBe(201);

    const patch = await request(app)
      .patch(`/api/imei-requests/${created.body.data.id}`)
      .set('Cookie', cookie)
      .send({ status: 'completed' });
    expect(patch.status).toBe(403);
  });
});
