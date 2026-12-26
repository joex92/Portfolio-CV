import type { Context, MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { verify } from 'hono/jwt';
import { getConfig } from '../config';

export const SESSION_COOKIE_NAME = 'portfolio_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AppVariables = {
  isAdmin: boolean;
};

export type AppEnv = {
  Variables: AppVariables;
};

/** Determines whether the incoming request arrived over HTTPS (including behind AlwaysData's TLS proxy). */
export function isSecureRequest(c: Context): boolean {
  const forwardedProto = c.req.header('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim().toLowerCase() === 'https';
  }
  try {
    return new URL(c.req.url).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Middleware that verifies any signed admin JWT cookie and sets `c.get('isAdmin')` without blocking public routes. */
export const optionalAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  let isAdmin = false;

  if (token) {
    try {
      const payload = await verify(token, getConfig().jwtSecret, 'HS256');
      if (payload && payload.sub === 'admin') {
        isAdmin = true;
      }
    } catch {
      isAdmin = false;
    }
  }

  c.set('isAdmin', isAdmin);
  await next();
};

/** Middleware guard that rejects unauthenticated requests with HTTP 401. */
export const requireAdmin: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.get('isAdmin')) {
    return c.json({ error: 'Authentication required.' }, 401);
  }
  await next();
};
