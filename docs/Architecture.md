# Architecture & Resource Budget

This application runs as a **single native Bun.js + Hono process** that serves the REST API, streams media from `uploads/`, and delivers the pre-built React frontend (`dist/`) with server-injected social metadata.

---

## High-Level System Overview

```mermaid
flowchart LR
  Visitor["Browser / Social Crawler"]
  Server["Bun.js + Hono Server (server/index.ts)"]
  Dist["Compiled Static Frontend (dist/)"]
  Data["JSON Database (data/portfolio.json)"]
  Uploads["Media Storage (uploads/)"]
  Translate["Online Translation Providers\n(DeepL / LibreTranslate / Google / MyMemory)"]

  Visitor -->|"GET / (HTML + SSR OG Meta)"| Server
  Visitor -->|"GET /api/* & /uploads/*"| Server
  Server -->|"mtimeMs-cached template"| Dist
  Server -->|"Atomic read/write + Zod"| Data
  Server -->|"Zero-copy Bun.file stream"| Uploads
  Server -->|"POST /api/translate (2 MB LRU cache)"| Translate
```

---

## Tech Stack

| Layer | Libraries & Tools | Purpose |
| :--- | :--- | :--- |
| **Runtime & HTTP** | Bun.js + `hono` + `zod` | Single-process web server, signed JWT cookies, static serving, strict schema validation |
| **Frontend UI** | Vite 6 + React 19 + Tailwind CSS v4 + `lucide-react` | Responsive portfolio showcase and mobile-friendly slide-over editors |
| **Rich Content** | `marked` + `dompurify` | Markdown rendering for bios, project write-ups, and CV descriptions with XSS sanitization |
| **Reordering** | `sortablejs` | Touch-friendly drag-and-drop sorting for projects, CV sections/entries, galleries, and social links |
| **Media Optimization** | `browser-image-compression` + HTML5 Canvas | Client-side interactive framing, alpha preservation, and WebP/PNG/JPEG compression prior to upload |
| **Document Exports** | Native CSS `@media print` / `@page` + `docx` | Zero-headless-browser vector PDF exports and client-side `.docx` generation |

---

## Server Architecture (`server/`)

- **[server/index.ts](../server/index.ts)** — Entry point binding to `IP` (`0.0.0.0`) and `PORT` (`3000`). Attaches security headers, mounts `/api/*` routes, streams `/uploads/:filename`, serves immutable `/assets/*`, and intercepts `/` and SPA fallback routes to inject live `<head>` metadata.
- **[server/config.ts](../server/config.ts)** — Loads `.env` (with root fallback), normalizes `ADMIN_PATH`, hashes plaintext `ADMIN_PASSWORD` into Argon2id once on boot, and exposes runtime limits (`ALWAYSDATA_QUOTA_BYTES = 1 GB`, `ALWAYSDATA_RAM_LIMIT_BYTES = 256 MB`, `MAX_UPLOAD_BYTES = 5 MB`).
- **[server/storage.ts](../server/storage.ts)** — Auto-seeds `data/portfolio.json` and sample SVG covers on first boot, caches parsed JSON by file `mtimeMs`, serializes disk writes via an async promise queue, and performs atomic `portfolio.json.tmp` → `rename()` saves.
- **[server/schema.ts](../server/schema.ts)** — Canonical Zod schemas shared conceptually with [src/types/portfolio.ts](../src/types/portfolio.ts), validating profile data, projects, CV sections, custom themes (including paired Dark/Light overrides), i18n tracks, and share preview metadata.
- **[server/metaHtml.ts](../server/metaHtml.ts)** — Builds escaped `<title>`, Open Graph (`og:*`), Twitter Card (`twitter:*`), `canonical`, `favicon`, `apple-touch-icon`, and `theme-color` tags between `<!-- META_TAGS_START -->` and `<!-- META_TAGS_END -->` in `dist/index.html`.
- **[server/middleware/auth.ts](../server/middleware/auth.ts)** & **[server/middleware/rateLimit.ts](../server/middleware/rateLimit.ts)** — Optional/required HS256 JWT cookie guards (`portfolio_session`) and in-memory sliding-window rate limiters.

---

## Frontend Architecture (`src/`)

- **Code-Split Bundle (`vite.config.ts` & `src/App.tsx`):** All admin drawers, modals, `sortablejs`, `browser-image-compression`, and `docx` are lazy-loaded so public visitors only download the lean read-only showcase (~173 kB main app chunk + React/Markdown/Icon vendor chunks, zero >500 kB Vite warnings).
- **Theme & Background Engine:**
  - [src/hooks/useTheme.ts](../src/hooks/useTheme.ts) manages built-in themes, saved site custom themes, local visitor custom themes, paired `colorMode` (`dark` / `light`), and live Theme Studio previews.
  - [src/components/layout/SiteBackground.tsx](../src/components/layout/SiteBackground.tsx) renders the full-viewport / full-document backdrop layer, seamless vertical bands (`1600px` max band height, up to 12 bands) for non-repeating procedural SVGs, unclamped GPU parallax, and continuous multi-page PDF expansion.
  - [src/components/layout/ProceduralBackgroundSvg.tsx](../src/components/layout/ProceduralBackgroundSvg.tsx) and [src/lib/proceduralVectorBg.ts](../src/lib/proceduralVectorBg.ts) power both the live page and Theme Studio's 1:1 WYSIWYG preview card.
- **Tailwind CSS v4 Layering (`src/styles/index.css`):** Custom studio component classes (`.studio-card`, `.studio-btn`, `.studio-input`, `.md-prose`, `.site-bg-*`) live inside `@layer components` so Tailwind utility classes always override cleanly.

---

## 256 MB RAM / 0.25 CPU Engineering Decisions

AlwaysData's Free Tier provides **1 GB shared disk**, **256 MB RAM**, and **0.25 CPU**. Every major subsystem respects these limits:

1. **Minimal Production Dependencies:** Only `hono` and `zod` are listed under `dependencies` in `package.json`. React, Vite, Tailwind, `docx`, and `browser-image-compression` are in `devDependencies` and compiled into static `dist/` locally or via GitHub Actions — never built on the 256 MB server.
2. **Zero Heavy Binaries:** No Puppeteer/Playwright (PDF uses native vector `@media print`), no Sharp/ImageMagick (images are framed and compressed on the client via Canvas + `browser-image-compression`).
3. **`mtimeMs`-Based File Caching:** Both `data/portfolio.json` and `dist/index.html` are cached in memory and re-read only when their filesystem modification time changes — meaning live `git pull` or `scp` updates apply immediately without restarting Bun.
4. **Memory-Bounded Translation Cache:** `server/routes/translate.ts` enforces a strict **2 MB / 800-entry** LRU cache with capped worker concurrency (4–6 concurrent requests) to avoid memory spikes or CPU starvation.
5. **12 MiB Argon2id Password Hashing:** Configured with OWASP-compliant `memoryCost: 12288` (12 MiB) and `timeCost: 3` so admin login verification cannot trigger an OOM kill on 256 MB hosts.
6. **Built-In Live Telemetry:** Authenticated admins can inspect live **Disk (1 GB)** and **Process RSS Memory (256 MB)** bars inside **Admin → Backup & Access** (`GET /api/storage`).

---

Next: [Theme & Procedural Background Studio →](./Theme-Studio.md)
