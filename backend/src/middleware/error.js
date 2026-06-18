const { HttpError } = require('../utils/http');
const env = require('../config/env');

function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const isClientError = status < 500;

  const payload = {
    ok: false,
    error: isClientError
      ? err.message || 'Bad request'
      : 'Internal server error',
  };
  if (err.details) payload.details = err.details;

  // Always log server errors for debugging. In production, omit stack from
  // the response body — it leaks implementation details.
  if (!isClientError) {
    console.error('[error]', status, err.message, env.isProd ? '' : err.stack);
  }
  if (!env.isProd) {
    payload.error = err.message || payload.error;
  }

  res.status(status).json(payload);
}

module.exports = { notFound, errorHandler };
