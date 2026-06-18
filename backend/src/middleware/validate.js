const { HttpError } = require('../utils/http');

/**
 * validate — Express middleware that runs a Zod schema against the chosen
 * request property (body, query, or params). On success, the parsed &
 * sanitized value replaces req[source].
 *
 * Example:
 *   router.post('/register', validate(registerSchema, 'body'), ctrl.register);
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return next(new HttpError(400, 'Validation failed', details));
    }
    req[source] = result.data;
    next();
  };
}

/**
 * sanitizeForRegex — escape user-supplied search strings before building a
 * RegExp from them, to prevent ReDoS and unintended pattern interpretation.
 */
function sanitizeForRegex(s) {
  return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { validate, sanitizeForRegex };
