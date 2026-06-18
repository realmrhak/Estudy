require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

function required(name, fallback) {
  const v = process.env[name];
  if (v && v.trim()) return v.trim();
  if (isProd) {
    // In production, refuse to start with placeholder secrets.
    if (fallback && fallback.startsWith('dev-')) {
      console.error(`[env] FATAL: ${name} must be set to a real value in production.`);
      process.exit(1);
    }
    return fallback;
  }
  return fallback;
}

const env = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: NODE_ENV,
  isProd,
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  jwtSecret: required('JWT_SECRET', 'dev-secret-change-me-' + Math.random().toString(36).slice(2)),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || (isProd ? 12 : 10),
  MONGODB_URI: process.env.MONGODB_URI || '', // empty = use in-memory fallback
  seedOnStart: String(process.env.SEED_ON_START || 'true').toLowerCase() === 'true',
  // Rate limit settings (auth endpoints are stricter)
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60 * 1000,
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
  authRateLimitMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 10,
  // Request body size limit
  bodyLimit: process.env.BODY_LIMIT || '1mb',
};

module.exports = env;
