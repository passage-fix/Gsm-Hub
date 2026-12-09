// The last middleware. Every error ends up here and gets one consistent JSON shape.
// Stack traces are logged on the server only, never sent to the browser.
import { HttpError } from '../lib/errors.js';

// 404 for any route that did not match
export function notFound(req, _res, next) {
  next(new HttpError(404, 'NOT_FOUND', `No route for ${req.method} ${req.path}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  // Postgres error code 23505 = unique_violation (e.g. email already registered)
  if (err?.code === '23505') {
    return res.status(409).json({
      error: { code: 'CONFLICT', message: 'That record already exists' },
    });
  }

  // Body too large or malformed JSON from express.json()
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request is too large' } });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'BAD_JSON', message: 'Request body is not valid JSON' } });
  }

  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
}
