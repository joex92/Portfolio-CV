import type { MiddlewareHandler } from 'hono';

interface Bucket {
  timestamps: number[];
}

/** Creates an in-memory sliding-window IP rate limiter middleware to protect sensitive endpoints. */
export function createRateLimiter(options?: {
  maxAttempts?: number;
  windowMs?: number;
  message?: string;
}): MiddlewareHandler {
  const maxAttempts = options?.maxAttempts ?? 10;
  const windowMs = options?.windowMs ?? 15 * 60 * 1000;
  const store = new Map<string, Bucket>();

  return async (c, next) => {
    const ip =
      c.req.header('x-forwarded-for')?.split(',')[0].trim() ||
      c.req.header('x-real-ip') ||
      'local';

    const now = Date.now();
    const bucket = store.get(ip) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

    if (bucket.timestamps.length >= maxAttempts) {
      const oldest = bucket.timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      c.header('Retry-After', String(retryAfterSec));
      return c.json(
        {
          error:
            options?.message ||
            `Too many requests. Try again in ${Math.ceil(retryAfterSec / 60)} minute(s).`,
        },
        429
      );
    }

    bucket.timestamps.push(now);
    store.set(ip, bucket);

    if (store.size > 500) {
      for (const [key, entry] of store.entries()) {
        if (entry.timestamps.every((t) => now - t >= windowMs)) {
          store.delete(key);
        }
      }
    }

    await next();
  };
}

/** Convenience factory returning a rate limiter tuned for admin login brute-force protection. */
export const createLoginRateLimiter = (options?: {
  maxAttempts?: number;
  windowMs?: number;
}) =>
  createRateLimiter({
    maxAttempts: options?.maxAttempts ?? 10,
    windowMs: options?.windowMs ?? 15 * 60 * 1000,
    message: 'Too many login attempts. Please wait a few minutes and try again.',
  });
