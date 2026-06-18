const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { Server: SocketServer } = require('socket.io');

const env = require('./config/env');
const { connect } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');
const { attachMultiplayerGateway } = require('./modules/multiplayer/multiplayer.gateway');
const seed = require('./seed');

const authRoutes = require('./modules/auth/auth.routes');
const categoryRoutes = require('./modules/category/category.routes');
const quizRoutes = require('./modules/quiz/quiz.routes');
const leaderboardRoutes = require('./modules/leaderboard/leaderboard.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const multiplayerRoutes = require('./modules/multiplayer/multiplayer.routes');

async function bootstrap() {
  await connect();
  if (env.seedOnStart) await seed.runIfEmpty();

  const app = express();
  const server = http.createServer(app);

  // --- Security & middleware stack ------------------------------------
  // Trust the first proxy hop (Render, Heroku, etc.) so req.ip & rate-limit
  // keys are based on the real client IP rather than the proxy's IP.
  app.set('trust proxy', 1);

  // Helmet with a permissive-but-safe CSP. We allow inline styles (Tailwind
  // injects some) and Google Fonts. No inline scripts, no eval.
  app.use(
    helmet({
      contentSecurityPolicy: env.isProd
        ? {
            useDefaults: true,
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              imgSrc: ["'self'", 'data:', 'https:'],
              connectSrc: [
                "'self'",
                // Allow WS/AJAX to the deployed API origin (env-driven)
                ...(env.clientOrigin || []),
              ],
              frameAncestors: ["'none'"],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
            },
          }
        : false, // disable CSP in dev to avoid Vite HMR issues
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // CORS — only allow configured origins (comma-separated in production).
  app.use(
    cors({
      origin(origin, cb) {
        // Allow same-origin requests (origin undefined for server-side / curl)
        if (!origin || env.clientOrigin.includes(origin)) return cb(null, true);
        return cb(new Error('CORS blocked: ' + origin));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: env.bodyLimit }));
  app.use(
    morgan(env.isProd ? 'combined' : 'dev', {
      skip: (req) => req.url === '/api/health' && env.isProd,
    })
  );

  // --- Rate limiters --------------------------------------------------
  const globalLimiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: 'Too many requests, please slow down.' },
  });
  app.use('/api', globalLimiter);

  // Stricter limiter on auth endpoints to mitigate brute force.
  const authLimiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.authRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: 'Too many auth attempts. Try again later.' },
  });

  // --- Socket.io ------------------------------------------------------
  const io = new SocketServer(server, {
    cors: { origin: env.clientOrigin, credentials: true },
  });
  attachMultiplayerGateway(io);

  // --- Health ---------------------------------------------------------
  // Lightweight /health endpoint used by Render / load balancers.
  // Returns 200 with a minimal JSON payload — no DB calls so it survives
  // during transient Mongo outages.
  app.get('/api/health', (req, res) =>
    res.status(200).json({
      status: 'ok',
      service: 'estudy-backend',
      time: new Date().toISOString(),
      uptime: process.uptime(),
    })
  );

  // --- Routes ---------------------------------------------------------
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/quiz', quizRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/multiplayer', multiplayerRoutes);

  app.use(notFound);
  app.use(errorHandler);

  server.listen(env.port, () => {
    // Avoid logging sensitive config in production.
    if (env.isProd) {
      console.log(`Estudy API ready on port ${env.port}`);
    } else {
      console.log(`\n  Estudy API ready`);
      console.log(`  http://localhost:${env.port}/api/health`);
      console.log(`  Socket.io listening for multiplayer events`);
      console.log(`  Client origins: ${env.clientOrigin.join(', ')}\n`);
    }
  });
}

bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
