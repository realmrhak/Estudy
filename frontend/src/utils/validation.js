// Lightweight client-side validators. Server uses Zod as the source of truth;
// these helpers give instant feedback before the request is sent.

export const isEmail = (v) =>
  typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

export const minLength = (v, n) => typeof v === 'string' && v.length >= n;

export const maxLength = (v, n) => typeof v === 'string' && v.length <= n;

// Sanitize user-provided strings before rendering as plain text.
// React already escapes text nodes, but this is a defence-in-depth for
// any place we pass user input through attributes or interpolation.
export function sanitizeText(v) {
  if (typeof v !== 'string') return '';
  return v
    .replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;'))
    .trim();
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isNonEmpty(email)) errors.email = 'Email is required';
  else if (!isEmail(email)) errors.email = 'Enter a valid email address';
  if (!isNonEmpty(password)) errors.password = 'Password is required';
  else if (!minLength(password, 6)) errors.password = 'Password must be at least 6 characters';
  return errors;
}

export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!isNonEmpty(name)) errors.name = 'Full name is required';
  else if (!minLength(name, 2)) errors.name = 'Name must be at least 2 characters';
  else if (!maxLength(name, 60)) errors.name = 'Name must be under 60 characters';
  if (!isNonEmpty(email)) errors.email = 'Email is required';
  else if (!isEmail(email)) errors.email = 'Enter a valid email address';
  if (!isNonEmpty(password)) errors.password = 'Password is required';
  else if (!minLength(password, 6)) errors.password = 'Use at least 6 characters';
  else if (!maxLength(password, 128)) errors.password = 'Password is too long';
  return errors;
}

// Generic pagination helper for list components
export function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
