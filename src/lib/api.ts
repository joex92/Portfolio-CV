import type { AuthState, PortfolioData, StorageStats, UploadedFileItem } from '../types/portfolio';

/** Typed HTTP error carrying status code and optional Zod validation details. */
export class ApiError extends Error {
  status: number;
  details?: string[];

  constructor(message: string, status: number, details?: string[]) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Parses a JSON fetch response and throws an `ApiError` when the HTTP status is not OK. */
async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    const details = Array.isArray(data?.details) ? data.details : undefined;
    throw new ApiError(message, res.status, details);
  }
  return data as T;
}

/** Queries `/api/auth/me` to check whether the current browser session is authenticated as admin. */
export async function fetchAuthState(): Promise<AuthState> {
  const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
  return handleJson<AuthState>(res);
}

/** Checks whether a pathname matches the server's hidden `ADMIN_PATH` without leaking the path. */
export async function checkAdminEntryPath(pathname: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/auth/check-entry?path=${encodeURIComponent(pathname)}`, {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { allowed?: boolean };
    return Boolean(data.allowed);
  } catch {
    return false;
  }
}

/** Authenticates with the server using `ADMIN_PASSWORD` and sets the HttpOnly JWT session cookie. */
export async function loginAdmin(password: string): Promise<{ authenticated: boolean }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return handleJson<{ authenticated: boolean }>(res);
}

/** Signs out the current admin session by clearing the HttpOnly JWT cookie. */
export async function logoutAdmin(): Promise<{ authenticated: boolean }> {
  const res = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  });
  return handleJson<{ authenticated: boolean }>(res);
}

/** Fetches the portfolio JSON payload (draft-filtered when logged out, complete when logged in). */
export async function fetchPortfolio(): Promise<PortfolioData> {
  const res = await fetch('/api/portfolio', {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  return handleJson<PortfolioData>(res);
}

/** Persists the entire updated `PortfolioData` object via `PUT /api/portfolio`. */
export async function savePortfolio(data: PortfolioData): Promise<PortfolioData> {
  const res = await fetch('/api/portfolio', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleJson<PortfolioData>(res);
}

/** Uploads and restores a validated portfolio JSON backup snapshot via `POST /api/import/json`. */
export async function importPortfolioJson(data: unknown): Promise<PortfolioData> {
  const res = await fetch('/api/import/json', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleJson<PortfolioData>(res);
}

/** Fetches disk usage (`uploads/` + `portfolio.json`) and live server RAM telemetry (admin only). */
export async function fetchStorageStats(): Promise<StorageStats> {
  const res = await fetch('/api/storage', { credentials: 'same-origin' });
  return handleJson<StorageStats>(res);
}

/** Fetches all previously uploaded media files in `uploads/` for reuse across editors (admin only). */
export async function fetchUploadedFiles(): Promise<UploadedFileItem[]> {
  const res = await fetch('/api/uploads', {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const data = await handleJson<{ files: UploadedFileItem[] }>(res);
  return data.files;
}

/** Deletes an uploaded file from `uploads/` by filename (admin only). */
export async function deleteUploadedFile(filename: string): Promise<void> {
  const res = await fetch(`/api/upload/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  await handleJson<{ deleted: string }>(res);
}

/** Sends a batch of strings to `/api/translate` for cached online translation between languages. */
export async function translateTexts(
  texts: string[],
  sourceLang: string,
  targetLang: string
): Promise<{ translations: string[]; provider: string }> {
  const res = await fetch('/api/translate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, sourceLang, targetLang }),
  });
  return handleJson<{ translations: string[]; provider: string }>(res);
}
