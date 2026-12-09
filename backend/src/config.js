// All environment variables are read in one place and validated at startup.
// If something is missing, the server refuses to start instead of failing later.
import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const accessSecret = required('JWT_ACCESS_SECRET');
if (isProd && accessSecret.length < 32) {
  throw new Error('JWT_ACCESS_SECRET must be at least 32 characters in production');
}

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 4000,
  databaseUrl: required('DATABASE_URL'),
  jwtAccessSecret: accessSecret,
  accessTokenTtl: '15m',
  refreshTokenDays: 7,
  // Comma-separated list, e.g. "http://localhost:5173,https://gsm-hub.vercel.app"
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
