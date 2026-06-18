/**
 * authStorage — single source of truth for where the JWT is stored on the client.
 *
 * WHY: The original codebase used localStorage directly across multiple files.
 * Centralizing it here means we can swap the implementation to httpOnly cookies
 * (or in-memory + refresh tokens) in one place without touching call sites.
 *
 * NOTE ON SECURITY: For a production deployment with the frontend and backend on
 * the SAME domain (or subdomains with cookies scoped to the parent), the
 * recommended approach is httpOnly + Secure + SameSite=Lax cookies set by the
 * backend on /api/auth/login. The current deployment targets (Vercel + Render)
 * are typically on DIFFERENT domains, which makes cross-site cookies fragile.
 * To keep the upgrade drop-in, we keep localStorage for the access token but:
 *   - scope it to a single, clearly-named key
 *   - never store the user object or any PII in storage
 *   - clear it on logout and on 401
 *   - document the migration path here for teams that consolidate to one domain.
 *
 * MIGRATION TO COOKIES (when frontend + backend share a domain):
 *   1. Backend: in auth.controller.js, set `res.cookie('estudy_token', token, {
 *        httpOnly: true, secure: true, sameSite: 'lax', maxAge: 7*24*3600*1000 })`.
 *      Remove the token from the JSON response body.
 *   2. Frontend api/client.js: set `withCredentials: true` (already done here).
 *   3. Replace the two functions below to be no-ops; the browser will send the
 *      cookie automatically. Remove the `Authorization: Bearer ...` header
 *      from the request interceptor.
 */
const TOKEN_KEY = 'estudy_token';

export const authStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage may be unavailable (private mode) — fail silently */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};
