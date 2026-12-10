// Builds the Express app. Kept separate from server.js so tests can import it without
// starting a real network port.
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import commerceRoutes from './routes/commerce.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // Render/Railway sit behind a proxy; this makes req.ip the real client IP (for rate limiting).
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  // Strict allowlist: only our frontend origins may call the API from a browser.
  app.use(cors({ origin: config.clientUrls, credentials: true }));
  // Small body limit prevents memory-exhaustion attacks with huge JSON bodies.
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use('/api/auth', authRoutes);
  app.use('/api', catalogRoutes);
  app.use('/api', commerceRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
