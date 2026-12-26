import crypto from 'node:crypto';
import { Hono } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import { sign } from 'hono/jwt';
import { getConfig, normalizeAdminPath } from '../config';
import {
  isSecureRequest,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  type AppEnv,
} from '../middleware/auth';
import { createLoginRateLimiter, createRateLimiter } from '../middleware/rateLimit';

const authRoutes = new Hono<AppEnv>();
const loginLimiter = createLoginRateLimiter({ maxAttempts: 10, windowMs: 15 * 60 * 1000 });
const entryCheckLimiter = createRateLimiter({ maxAttempts: 40, windowMs: 5 * 60 * 1000 });

/** Compares two UTF-8 strings in constant time to avoid timing leaks on the secret `ADMIN_PATH`. */
function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Returns current session authentication state (exposing `adminPath` only when already authenticated). */
authRoutes.get('/me', (c) => {
  const config = getConfig();
  const isAdmin = c.get('isAdmin');
  return c.json({
    authenticated: isAdmin,
    authConfigured: Boolean(config.adminPasswordHash),
    shortcutEnabled: config.adminShortcutEnabled,
    // Only expose the configured secret adminPath to an already authenticated admin
    ...(isAdmin ? { adminPath: config.adminPath } : {}),
  });
});

/** Checks whether a requested pathname matches `ADMIN_PATH` without disclosing the configured path. */
authRoutes.get('/check-entry', entryCheckLimiter, (c) => {
  const config = getConfig();
  const rawPath = c.req.query('path') || '';
  if (!rawPath || rawPath === '/') {
    return c.json({ allowed: false });
  }
  const normalized = normalizeAdminPath(rawPath);
  const allowed = timingSafeStringEqual(normalized, config.adminPath);
  return c.json({ allowed });
});

/** Verifies the admin password with `Bun.password.verify` and issues a signed HttpOnly JWT session cookie. */
authRoutes.post('/login', loginLimiter, async (c) => {
  const config = getConfig();
  if (!config.adminPasswordHash) {
    return c.json(
      {
        error: 'Admin password is not configured. Set ADMIN_PASSWORD in .env and restart the server.',
      },
      503
    );
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON request body.' }, 400);
  }

  const password =
    typeof body === 'object' && body !== null && 'password' in body && typeof body.password === 'string'
      ? body.password
      : '';

  if (!password) {
    return c.json({ error: 'Password is required.' }, 400);
  }

  const valid = await Bun.password.verify(password, config.adminPasswordHash);
  if (!valid) {
    return c.json({ error: 'Incorrect password.' }, 401);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const token = await sign(
    {
      sub: 'admin',
      iat: nowSec,
      exp: nowSec + SESSION_TTL_SECONDS,
    },
    config.jwtSecret,
    'HS256'
  );

  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isSecureRequest(c),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return c.json({ authenticated: true });
});

/** Clears the admin JWT session cookie to sign out of Edit Mode. */
authRoutes.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' });
  return c.json({ authenticated: false });
});

export default authRoutes;
