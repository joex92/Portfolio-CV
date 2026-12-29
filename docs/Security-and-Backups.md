# Security & Backup Workflows

Security controls are implemented directly in the Bun + Hono server and React frontend with zero external auth services or databases to maintain.

---

## Authentication & Access Hardening

- **Zero Public Admin Surface:** Unauthenticated visitors never receive admin UI components (lazy-loaded chunks aren't even fetched) and `/api/auth/me` omits `adminPath` unless already authenticated.
- **Constant-Time Entry Check:** `GET /api/auth/check-entry` compares normalized paths with `crypto.timingSafeEqual` and is rate-limited (`40 requests / 5 min`) to block brute-force discovery of `ADMIN_PATH`.
- **Argon2id Password Verification:** `ADMIN_PASSWORD` supports pre-computed Argon2id/bcrypt hashes (`bun run hash-password "..."`) or hashes plaintext passwords once into memory on boot using OWASP-compliant Argon2id (`12 MiB` memoryCost, `timeCost: 3`).
- **Signed HttpOnly Session Cookies:** Login (`10 attempts / 15 min` rate limit) issues an HS256 JWT stored in an `HttpOnly`, `SameSite=Lax`, 7-day cookie (`portfolio_session`), automatically marked `Secure` behind HTTPS proxies (`X-Forwarded-Proto: https`).
- **Draft Isolation:** `GET /api/portfolio` passes public responses through `filterPublicPortfolio()` in [server/storage.ts](../server/storage.ts), stripping `hidden: true` projects and CV entries on the server before serialization.

---

## Upload, Rendering & Header Hardening

- **Binary Magic-Byte Image Verification:** `POST /api/upload` ignores spoofable client MIME types and inspects raw file headers in [server/routes/uploads.ts](../server/routes/uploads.ts) to allow **only** genuine `WebP`, `PNG`, `JPEG`, `GIF`, and `AVIF` raster images (blocking SVG XSS uploads and executable payloads; capped at 5 MB).
- **Strict Filename Sanitization:** Both `GET /uploads/:filename` and `DELETE /api/upload/:filename` reject path traversal (`..`), dotfiles (`.gitkeep`), and any characters outside `^[a-zA-Z0-9._-]+$`.
- **Markdown Sanitization:** All Markdown fields (bio, project descriptions, CV entries) pass through `marked` + `DOMPurify` before rendering.
- **Custom Theme CSS Sanitizer:** `sanitizeCustomCss()` strips `</style>`, `@import`, `javascript:`, and `expression()` constructs and enforces a 12,000-character limit.
- **SSR HTML Escaping:** `server/metaHtml.ts` escapes all user-authored share metadata before injecting `<meta>` / `<title>` / `<link>` tags into `dist/index.html`.
- **Default Security Headers:** Every response sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Backup & Restore Workflows

Because all portfolio content lives in a pretty-printed JSON file (`data/portfolio.json`) and optimized images live in `uploads/`, backups are portable and human-readable:

### Option 1 — In-App JSON Backup & Restore (Desktop & Mobile)
1. Open **Admin → Backup & Access**.
2. Click **Export JSON Backup** (`GET /api/export/json`) to download `portfolio-backup-YYYY-MM-DD.json` (includes profile, projects, CV sections, custom themes, share metadata, and all curated translation tracks).
3. To restore, click **Import JSON Backup** (`POST /api/import/json`):
   - Validates the file against `PortfolioDataSchema` (Zod) before touching disk.
   - Automatically copies the current `data/portfolio.json` to `data/portfolio.json.bak` first.
   - Writes atomically via temp-file + `rename()`.

### Option 2 — GitHub Content Backup (Full Data + Media)
`.gitignore` intentionally excludes `node_modules/`, `.env`, and `dist/` while keeping `data/portfolio.json` and `uploads/` trackable:

```bash
cd ~/portfolio
git add data/portfolio.json uploads/
git commit -m "Update portfolio content"
git push origin main
```

When pulling updated content onto AlwaysData (`git pull`), `server/storage.ts` detects the new `mtimeMs` on `data/portfolio.json` and serves the updated data on the very next request with **zero server restart**.

> **Keep `.env` Private:** Never commit `.env` to Git — store production secrets strictly on the server and in GitHub Actions Encrypted Secrets.

---

Back to [Documentation Home](./README.md)
