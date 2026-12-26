import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';

export const ROOT_DIR = path.resolve(import.meta.dir, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
export const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');

export const ALWAYSDATA_QUOTA_BYTES = 1024 * 1024 * 1024; // 1 GB shared disk (AlwaysData Free Tier)
export const ALWAYSDATA_RAM_LIMIT_BYTES = 256 * 1024 * 1024; // 256 MB RAM (AlwaysData Free Tier)
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** Reads `.env` from the repository root as a fallback if Bun is launched from another working directory. */
function loadFallbackDotEnv(): void {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!existsSync(envPath)) return;
  try {
    const raw = readFileSync(envPath, 'utf-8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('[config] Failed to read fallback .env file:', err);
  }
}

/** Checks whether a configured `ADMIN_PASSWORD` value is already an Argon2 or bcrypt hash. */
function isPrehashedPassword(value: string): boolean {
  return (
    value.startsWith('$argon2id$') ||
    value.startsWith('$argon2i$') ||
    value.startsWith('$argon2d$') ||
    value.startsWith('$2a$') ||
    value.startsWith('$2b$') ||
    value.startsWith('$2y$')
  );
}

/** Normalizes `ADMIN_PATH` to a leading-slash, no-trailing-slash path (defaulting to `/admin`). */
export function normalizeAdminPath(raw: string | undefined): string {
  const cleaned = (raw || '/admin').trim();
  const withSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const withoutTrailing = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : '/admin';
  return withoutTrailing === '/' ? '/admin' : withoutTrailing;
}

export interface ServerConfig {
  ip: string;
  port: number;
  jwtSecret: string;
  adminPasswordHash: string | null;
  adminPath: string;
  adminShortcutEnabled: boolean;
  deeplApiKey: string | null;
  libreTranslateUrl: string | null;
  libreTranslateApiKey: string | null;
}

let cachedConfig: ServerConfig | null = null;

/** Initializes and caches server runtime configuration, hashing plaintext `ADMIN_PASSWORD` into Argon2id once on boot. */
export async function initConfig(): Promise<ServerConfig> {
  if (cachedConfig) return cachedConfig;

  loadFallbackDotEnv();

  const ip = process.env.IP || '0.0.0.0';
  const port = Number(process.env.PORT) || 3000;

  let jwtSecret = process.env.JWT_SECRET?.trim() || '';
  if (!jwtSecret) {
    jwtSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[config] JWT_SECRET is not set in .env — using an ephemeral secret (sessions will reset on server restart).'
    );
  }

  let adminPasswordHash: string | null = null;
  const rawPassword = process.env.ADMIN_PASSWORD?.trim() || '';
  if (!rawPassword) {
    console.warn(
      '[config] ADMIN_PASSWORD is not set in .env — admin login is disabled until configured.'
    );
  } else if (isPrehashedPassword(rawPassword)) {
    adminPasswordHash = rawPassword;
  } else {
    adminPasswordHash = await Bun.password.hash(rawPassword, {
      algorithm: 'argon2id',
      memoryCost: 12288, // 12 MiB — strong OWASP Argon2id tuned for 256 MB RAM hosts
      timeCost: 3,
    });
  }

  const adminPath = normalizeAdminPath(process.env.ADMIN_PATH);
  const adminShortcutEnabled =
    (process.env.ADMIN_SHORTCUT || 'true').trim().toLowerCase() !== 'false';

  const deeplApiKey = process.env.DEEPL_API_KEY?.trim() || null;
  const libreTranslateUrl = process.env.LIBRETRANSLATE_URL?.trim().replace(/\/+$/, '') || null;
  const libreTranslateApiKey = process.env.LIBRETRANSLATE_API_KEY?.trim() || null;

  cachedConfig = {
    ip,
    port,
    jwtSecret,
    adminPasswordHash,
    adminPath,
    adminShortcutEnabled,
    deeplApiKey,
    libreTranslateUrl,
    libreTranslateApiKey,
  };

  return cachedConfig;
}

/** Returns the initialized `ServerConfig` singleton or throws if called before `initConfig()`. */
export function getConfig(): ServerConfig {
  if (!cachedConfig) {
    throw new Error('Server config has not been initialized yet.');
  }
  return cachedConfig;
}
