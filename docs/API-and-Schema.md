# API Reference, Schema & Configuration

All API routes are mounted under `/api/*` by [server/index.ts](../server/index.ts) and use signed HttpOnly JWT cookies (`portfolio_session`) for admin endpoints.

---

## REST API Reference

| Method & Route | Auth | Rate Limit | Description |
| :--- | :---: | :---: | :--- |
| `GET /api/health` | Public | — | Health check returning `{ ok: true, uptime }`. |
| `GET /api/auth/me` | Public | — | Returns `{ authenticated, authConfigured, shortcutEnabled }` (includes `adminPath` only when already authenticated). |
| `GET /api/auth/check-entry?path=...` | Public | 40 / 5 min | Constant-time check verifying if a visited URL path matches `ADMIN_PATH` without leaking the configured path. |
| `POST /api/auth/login` | Public | 10 / 15 min | Verifies `{ password }` via `Bun.password.verify` and sets the 7-day HttpOnly `portfolio_session` JWT cookie. |
| `POST /api/auth/logout` | Public | — | Clears the `portfolio_session` cookie. |
| `GET /api/portfolio` | Public / Admin | — | Returns full `data/portfolio.json` for admins, or draft-filtered JSON (`hidden: true` projects & CV items stripped) for public visitors. |
| `PUT /api/portfolio` | **Admin** | — | Validates payload against `PortfolioDataSchema` (Zod) and atomically writes `data/portfolio.json`. |
| `GET /api/export/json` | **Admin** | — | Downloads a pretty-printed `portfolio-backup-YYYY-MM-DD.json` attachment. |
| `POST /api/import/json` | **Admin** | — | Validates an uploaded JSON snapshot via Zod, backs up existing `data/portfolio.json` to `portfolio.json.bak`, and replaces it atomically. |
| `POST /api/upload` | **Admin** | — | Accepts `multipart/form-data` (`file`, max 5 MB), validates binary magic bytes (WebP, PNG, JPEG, GIF, AVIF), and returns `{ url, filename, bytes, mimeType }`. |
| `DELETE /api/upload/:filename` | **Admin** | — | Deletes a sanitized filename inside `uploads/`. |
| `GET /api/uploads` | **Admin** | — | Lists all image files in `uploads/` (newest user uploads first, then seeded defaults) for the Media Library picker. |
| `GET /api/storage` | **Admin** | — | Returns disk usage (`uploadsBytes`, `uploadsCount`, `dataBytes`, `totalBytes`, `quotaBytes`, `usedPercent`) and live process memory (`ramRssBytes`, `ramLimitBytes`, `ramUsedPercent`). |
| `POST /api/translate` | Public* / Admin | 30 / 5 min | Batch-translates up to 160 strings (max 45,000 chars) via LRU cache and configured provider cascade. (*Public access requires `i18n.autoTranslateEnabled: true`.) |
| `GET /uploads/:filename` | Public | — | Streams files directly via `Bun.file()` with `X-Content-Type-Options: nosniff` and long-lived immutable caching for user uploads. |

---

## Portfolio JSON Schema (`data/portfolio.json`)

Defined and enforced by [server/schema.ts](../server/schema.ts) (`PortfolioDataSchema`):

```jsonc
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-29T00:00:00.000Z",
  "meta": {
    "siteTitle": "Name — Portfolio",
    "defaultTheme": "studio-dark",      // Built-in ID or custom theme ID
    "share": {
      "title": "",
      "description": "",
      "siteName": "",
      "imageUrl": "",                   // 1200x630 OG banner
      "squareImageUrl": "",             // 800x800 square link card
      "iconUrl": "",                    // 512x512 favicon / apple-touch-icon
      "twitterCard": "summary_large_image",
      "twitterHandle": "",
      "canonicalUrl": "",
      "themeColor": ""
    }
  },
  "customThemes": [
    {
      "id": "custom-...",
      "name": "My Theme",
      "polarity": "dark",               // Primary/default polarity ('dark' | 'light')
      "description": "Short label",
      "radius": "3px",                  // '0px' | '3px' | '8px'
      "gridPattern": "noise-pcb",       // Any of the 32 pattern IDs
      "colors": { "bg": "#...", "bgElevated": "#...", "fg": "#...", "fgMuted": "#...", "accent": "#...", "border": "#..." },
      "altColors": { /* Optional opposite-mode overrides; auto-derived if omitted */ },
      "bgSecondary": "#...",            // Optional primary pattern/noise tint
      "altBgSecondary": "#...",         // Optional opposite-mode pattern/noise tint
      "bgPatternOpacity": 0.24,         // Optional primary intensity (0.04..1)
      "altBgPatternOpacity": 0.18,      // Optional opposite-mode intensity (0.04..1)
      "bgScale": 1,                     // 0.05..10 (5%..1000%)
      "bgLineWidth": 1,                 // 0.5..4
      "bgPosX": 50,                     // 0..100 world anchor X%
      "bgPosY": 50,                     // 0..100 world anchor Y%
      "bgSeed": 7,                      // 1..999 deterministic noise seed
      "bgScrollMode": "parallax",       // 'fixed' | 'scroll' | 'parallax'
      "bgParallaxSpeed": 0.25,          // -0.5..1
      "bgAnimation": "none",            // 'none' | 'drift' | 'pulse' | 'orbit' | 'hue'
      "customCss": ""                   // Optional sanitized CSS (max 12,000 chars)
    }
  ],
  "i18n": {
    "defaultLanguage": "es",
    "visitorDefaultLanguage": "original",
    "autoTranslateEnabled": true,
    "enabledLanguages": ["en", "es"],
    "translations": { /* Curated per-language TranslationPack objects */ }
  },
  "profile": { /* name, tagline, roles, bioMarkdown, avatarUrl, location, availability, email, website, socials */ },
  "categories": ["Interactive Systems", "Audio/Visual", "Hardware", "Web/Code"],
  "projects": [ /* id, title, year, category, role, tags, summary, descriptionMarkdown, coverImage, gallery, links, featured, hidden, includeInExport */ ],
  "cvSections": [ /* id, title, kind ('timeline' | 'skills'), showOnWeb, includeInExport, items, skillGroups */ ]
}
```

---

## Environment Variables (`.env`)

Template located in [.env.example](../.env.example):

| Variable | Required | Default | Purpose |
| :--- | :---: | :--- | :--- |
| `ADMIN_PASSWORD` | Yes (for editing) | *(disabled)* | Plaintext password (hashed via Argon2id on boot) **or** pre-computed Argon2id/bcrypt hash from `bun run hash-password "..."`. |
| `JWT_SECRET` | Recommended | Random ephemeral | 32+ character secret for signing `portfolio_session` cookies (leaving unset invalidates sessions on server restart). |
| `ADMIN_PATH` | Optional | `/admin` | Secret bookmark route that opens the login modal (e.g. `/studio-login`). |
| `ADMIN_SHORTCUT` | Optional | `true` | Enables `Ctrl+Shift+E` / `Cmd+Shift+E` shortcut; set `false` for URL/gesture-only entry. |
| `DEFAULT_LANGUAGE` | Optional | Seed default | Initial original language used when auto-seeding a brand-new `data/portfolio.json`. |
| `DEEPL_API_KEY` | Optional | *(unset)* | Enables DeepL batch translation (supports Free `:fx` and Pro keys). |
| `LIBRETRANSLATE_URL` | Optional | *(unset)* | Base URL for a self-hosted or hosted LibreTranslate instance. |
| `LIBRETRANSLATE_API_KEY` | Optional | *(unset)* | Optional API key sent to `LIBRETRANSLATE_URL`. |
| `IP` | Optional | `0.0.0.0` | Server bind address (automatically injected by AlwaysData in production). |
| `PORT` | Optional | `3000` | Server listen port (automatically injected by AlwaysData in production). |

---

Next: [Deployment & Updates (AlwaysData) →](./Deployment-AlwaysData.md)
