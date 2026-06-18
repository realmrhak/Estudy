const { verify } = require('../utils/token');
const { collection } = require('../config/db');
const { HttpError } = require('../utils/http');

async function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Missing authorization token'));
  try {
    const payload = verify(token);
    const user = await collection('users').findById(payload.sub);
    if (!user) return next(new HttpError(401, 'User not found'));
    if (user.status === 'banned') return next(new HttpError(403, 'Account is banned'));
    req.user = user;
    next();
  } catch (err) {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, 'Not authenticated'));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, 'Insufficient permissions'));
    next();
  };
}

module.exports = { authRequired, requireRole };