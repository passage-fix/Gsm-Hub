// requireAuth: checks the httpOnly access-token cookie and sets req.user.
// requireRole: checks req.user.role after requireAuth.
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from '../lib/errors.js';

export function requireAuth(req, _res, next) {
  const token = req.cookies?.access_token;
  if (!token) return next(new HttpError(401, 'UNAUTHENTICATED', 'Please log in'));

  try {
    // algorithms pinned to HS256 so a token signed with another algorithm is rejected.
    const payload = jwt.verify(token, config.jwtAccessSecret, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    next(new HttpError(401, 'TOKEN_INVALID', 'Session expired, please log in again'));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, 'FORBIDDEN', 'You do not have permission to do this'));
    }
    next();
  };
}
