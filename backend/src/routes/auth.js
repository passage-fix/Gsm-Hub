// /api/auth: register, login, refresh, logout, me.
// Tokens live in httpOnly cookies, so JavaScript on the page can never read them (XSS defence).
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { HttpError } from '../lib/errors.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { registerSchema, loginSchema } from '../schemas.js';
import {
  createUser,
  findUserByEmailWithHash,
  findUserById,
} from '../queries/users.js';
import {
  insertRefreshToken,
  findActiveRefreshToken,
  revokeRefreshToken,
} from '../queries/refreshTokens.js';

const router = Router();

// Only 20 login/register attempts per IP every 15 minutes, to slow down password guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts, try again later' } },
});

const BCRYPT_ROUNDS = 12;
// A real bcrypt hash of a random value, computed once at startup. Used when the email does
// not exist, so login always does the same amount of hashing work.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), BCRYPT_ROUNDS);
const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';

// Cookie settings. SameSite=Lax blocks the cookie on most cross-site requests (CSRF defence).
function cookieOptions(maxAgeMs, path) {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path,
    maxAge: maxAgeMs,
  };
}

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Creates a new access token (15 min) and refresh token (7 days) and sets both cookies.
async function issueSession(res, user) {
  const accessToken = jwt.sign({ sub: String(user.id), role: user.role }, config.jwtAccessSecret, {
    algorithm: 'HS256',
    expiresIn: config.accessTokenTtl,
  });

  const refreshToken = crypto.randomBytes(32).toString('hex');
  const refreshMs = config.refreshTokenDays * 24 * 60 * 60 * 1000;
  await insertRefreshToken({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshMs),
  });

  res.cookie(ACCESS_COOKIE, accessToken, cookieOptions(15 * 60 * 1000, '/'));
  // Refresh cookie is only sent to /api/auth, so it is not attached to every API call.
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(refreshMs, '/api/auth'));
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

// POST /api/auth/register
router.post('/register', authLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const passwordHash = await bcrypt.hash(req.body.password, BCRYPT_ROUNDS);
    const user = await createUser({
      name: req.body.name,
      email: req.body.email,
      passwordHash,
    });
    await issueSession(res, user);
    res.status(201).json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const user = await findUserByEmailWithHash(req.body.email);
    // Always run bcrypt, even when the user does not exist, so response time does not reveal
    // which emails are registered.
    const hash = user?.password_hash ?? DUMMY_HASH;
    const ok = await bcrypt.compare(req.body.password, hash);

    if (!user || !ok) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
    }

    await issueSession(res, user);
    res.json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh - rotates the refresh token and issues a new access token
router.post('/refresh', async (req, res, next) => {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE];
    if (!raw) throw new HttpError(401, 'UNAUTHENTICATED', 'Please log in');

    const row = await findActiveRefreshToken(hashToken(raw));
    if (!row) throw new HttpError(401, 'UNAUTHENTICATED', 'Session expired, please log in again');

    // Rotation: the old refresh token is revoked, so a stolen one can be used only once.
    await revokeRefreshToken(hashToken(raw));
    const user = await findUserById(row.user_id);
    if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Please log in');

    await issueSession(res, user);
    res.json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', async (req, res, next) => {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE];
    if (raw) await revokeRefreshToken(hashToken(raw));
    res.clearCookie(ACCESS_COOKIE, { path: '/' });
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me - who is logged in
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Please log in');
    res.json({ data: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
