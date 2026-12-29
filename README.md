# Self-Hosted Art & Tech Portfolio

A lightweight, self-hosted **Art & Technology Portfolio** web application built with **Bun.js + Hono** and **Vite + React + Tailwind CSS**. Engineered to run cleanly as a single native Bun process within **AlwaysData's Free Tier (1 GB Disk / 256 MB RAM / 0.25 CPU)**, featuring a responsive mobile-first built-in editor, custom color themes, multilingual support, interactive image framing with alpha preservation, server-rendered share thumbnails, and client-side vector PDF + `.docx` export.

---

## Documentation

Full guides live in **[docs/](./docs/README.md)**:

- **[Architecture & Resource Budget](./docs/Architecture.md)** — Single-process Bun + Hono design and 256 MB RAM / 0.25 CPU optimizations
- **[Theme & Procedural Background Studio](./docs/Theme-Studio.md)** — Paired Dark/Light themes, 32 backgrounds (CSS + non-repeating procedural SVG), filters, parallax & Custom CSS
- **[Built-In Editor, Media & Share Previews](./docs/Editor-and-Media.md)** — Stealth admin access, Edit Image Mode, Uploaded Media Library, 42 social icons & SSR Open Graph tags
- **[Multilingual & PDF / DOCX Exports](./docs/Multilingual-and-Exports.md)** — 18-language translation tracks, online provider cascade, vector PDF (Themed & White Paper) & `.docx`
- **[API Reference, Schema & Configuration](./docs/API-and-Schema.md)** — REST endpoints, `data/portfolio.json` schema & `.env` options
- **[Deployment & Updates (AlwaysData)](./docs/Deployment-AlwaysData.md)** — AlwaysData Free Tier setup, GitHub Actions CI/CD & live update workflow
- **[Security & Backup Workflows](./docs/Security-and-Backups.md)** — Auth hardening, upload validation, sanitization & backup/restore

---

## Features

- **Single-Process Native Bun + Hono Server:** Serves the REST API (`/api/*`), zero-copy streamed media (`/uploads/*`), and pre-compiled static React frontend (`dist/`) with server-side Open Graph / Twitter Card `<head>` injection in one low-memory process.
- **Tuned for 256 MB RAM / 0.25 CPU / 1 GB Disk:**
  - Zero headless browsers (no Puppeteer/Playwright) and zero native image binaries (no Sharp).
  - Runtime `dependencies` contain only `hono` and `zod` (~2 MB in `node_modules/`); all frontend/build tooling compiles into `dist/` locally or via GitHub Actions.
  - Strictly bounded in-memory translation cache (max 2 MB / 800 entries), `mtimeMs`-cached JSON & HTML template reads, and 12 MiB OWASP Argon2id password verification.
  - Built-in live **Disk (1 GB)** and **Server Memory RSS (256 MB)** telemetry inside Admin Settings.
- **Mobile-Friendly Built-In Editor & Stealth Admin Access:**
  - Public visitors see **no visible login button or admin icon**.
  - Unlock Edit Mode privately via your secret `ADMIN_PATH` bookmark URL (verified server-side without exposing the path in JS), `Ctrl+Shift+E` (`Cmd+Shift+E` on Mac), or tapping the footer copyright line 5× rapidly on mobile.
  - Includes an **Edit Mode UI Language** selector (11 interface languages + *Auto*) so you can edit content in any language using your preferred editor UI language.
- **Touch-Friendly Reordering:** `sortablejs` drag handles for reordering projects, CV sections, CV entries, gallery photos, and social links on mobile and desktop without interfering with touch scrolling.
- **5 Built-In + Custom Paired Dark/Light Themes (Theme & Background Studio):**
  - Every theme — all 5 built-in presets (*Studio*, *Gallery*, *Synth Amber*, *Blueprint Cyan*, *Brutalist Mono*) and every custom theme — has paired **Dark & Light** modes with automatic hue-preserving HSL mirroring (WCAG AA contrast-guarded) plus optional per-mode overrides.
  - 5-tab live unblurred **Theme Studio** featuring **32 CSS & non-repeating procedural SVG backgrounds** (5 sharp vector + 7 smooth Perlin/turbulence modes), 5%–1000% logarithmic zoom, 2D World Point anchor pad, CSS filters, frosted glass cards, unclamped parallax / 1:1 scroll, and a sanitized **Custom CSS** editor.
- **Multilingual Support (Manual Tracks + Online Auto-Translate):**
  - Modeled after YouTube subtitles: set your **Original Content Language** and **Default Visitor Language** (*Same as Original*, *Auto-detect Browser*, or a specific language), add/edit/upload curated translation tracks (`translation-*.json`), auto-fill draft translations, and optionally enable cached on-demand visitor auto-translation (zero-config online provider with fallback, or optional `DEEPL_API_KEY` / `LIBRETRANSLATE_URL`).
- **42 Linktree-Style Social Icons:** Crisp monochrome brand SVGs (Instagram, TikTok, X, Threads, Bluesky, Mastodon, Bandcamp, SoundCloud, Spotify, Behance, Are.na, GitHub, WhatsApp, Telegram, Ko-fi, Patreon, Linktree, etc.) with searchable visual picker and automatic URL icon detection.
- **Interactive Edit Image Mode + Uploaded Media Library (`browser-image-compression`):**
  - Upload and frame **Share Preview thumbnails**, **Profile Avatars**, **Project Covers**, and **Gallery Images** on a single aspect-locked canvas with all required crop shapes superposed simultaneously (`1.91:1` Share Banner, `16:10` Card, `1:1` Square, and `Circle / Icon`), plus one-click **Save All Needed Files (3)** for Share Preview (`1200×630` Banner, `800×800` Square, `512×512` Icon).
  - Preserves **PNG/WebP alpha transparency** OR composites onto any chosen solid background color, then optimizes and uploads **only the modified image** in optimal format (WebP for covers/avatars, PNG with alpha or JPEG for universal share crawlers).
  - Built-in **Uploaded Media Library** (`GET /api/uploads`) across every media uploader (Profile Avatar, Project Cover, Project Gallery multi-select, and Share Preview slots) so previously uploaded files can be reused without duplicating files on disk.
- **Server-Rendered Share Preview Metadata:** Edit `og:title`, `og:description`, `og:image` (banner + square), favicon/apple-touch-icon, `twitter:card`, `twitter:creator`, `canonical`, and `theme-color` with a live link preview card—injected server-side into `<head>` for WhatsApp, X, LinkedIn, Discord, Slack, and iMessage crawlers.
- **Native Vector PDF & Client-Side DOCX Export:**
  - **PDF:** Dedicated `@media print` + `@page` rules with **Full Portfolio** (1-column aspect-preserving galleries) and **Compact CV** modes, **Themed** (Continuous multi-page or Repeat-page background) and **White Paper** ink-saver styles, automatic hiding of empty sections, `break-inside: avoid` rules, and clickable URLs.
  - **DOCX:** Client-side `.docx` generation via `docx` directly from live localized portfolio JSON (**Full Portfolio** and **Compact CV**).

---

## Quick Start (Local Development)

### Prerequisites
- [Bun](https://bun.sh) v1.1+ (`curl -fsSL https://bun.sh/install | bash` on macOS/Linux, or `irm bun.sh/install.ps1 | iex` on Windows PowerShell)

### 1. Install Dependencies
```bash
bun install
```

### 2. Configure `.env`
Copy the template and set your own password, JWT secret, and stealth admin path:
```bash
cp .env.example .env
```

Edit `.env`:
```env
ADMIN_PASSWORD=your-strong-password
JWT_SECRET=replace-with-at-least-32-random-characters
ADMIN_PATH=/studio-login
ADMIN_SHORTCUT=true
IP=0.0.0.0
PORT=3000
```

> **Optional Argon2id Hash:** To avoid storing a plaintext password in `.env`, run:
> ```bash
> bun run hash-password "your-strong-password"
> ```
> and paste the generated `$argon2id$...` line into `.env`. (Plaintext values are also hashed in memory on boot via `Bun.password`.)

> **Accessing Edit Mode (Hidden from Public Visitors):**
> 1. Visit your secret URL (`http://localhost:5173/studio-login` or your `ADMIN_PATH`) — bookmark it on desktop and phone.
> 2. Press **`Ctrl + Shift + E`** (`Cmd + Shift + E` on macOS) — set `ADMIN_SHORTCUT=false` for URL-only access.
> 3. On mobile/tablet, tap the footer `© ...` copyright line **5 times quickly**.

### 3. Run Locally
```bash
# Development (Hono API watcher on :3001 + Vite HMR on :5173)
bun run dev

# Production build & single-process start (http://localhost:3000)
bun run build
bun run start
```

### Available Scripts
| Command | Description |
| :--- | :--- |
| `bun install` | Install all local dev & build dependencies |
| `bun run dev` | Start Hono API watcher + Vite dev server with proxy |
| `bun run build` | Compile static React frontend into `dist/` (run locally or in CI, not on 256 MB server) |
| `bun run start` | Run the single-process native Bun + Hono server |
| `bun run hash-password "..."` | Generate an Argon2id hash tuned for 256 MB RAM hosts |
| `bun run typecheck` | Run TypeScript static type checking across client & server |

---

## Deploying to AlwaysData Free Tier (1 GB Disk / 256 MB RAM / 0.25 CPU)

AlwaysData's free tier provides **1 GB shared disk**, **256 MB RAM**, and **0.25 CPU**, with native **User Program** support, automatic HTTPS, and injected `IP` / `PORT` environment variables.

> **Important (256 MB RAM Limit):** Do **not** run `vite build` on the AlwaysData server—bundling React/Vite can spike past 256 MB RAM and get OOM-killed. Always build `dist/` **locally** or via the included **GitHub Actions workflow**, and run `bun install --production` on AlwaysData so only `hono` and `zod` are installed on the server.

### Option 1: Build Locally & Sync via SSH / `rsync`

1. **Build locally:**
   ```bash
   bun install
   bun run build
   ```

2. **Prepare AlwaysData over SSH** (`ssh <account>@ssh-<account>.alwaysdata.net`):
   ```bash
   mkdir -p ~/portfolio
   # Ensure Bun is available (install if not already preinstalled on your host):
   which bun || curl -fsSL https://bun.sh/install | bash
   ```

3. **Upload the built app from your local machine** (without overwriting live `data/`, `uploads/`, or `.env`):
   ```bash
   rsync -avz --delete \
     --exclude 'data/' --exclude 'uploads/' --exclude '.env' --exclude 'node_modules/' \
     dist server scripts package.json bun.lock \
     <account>@ssh-<account>.alwaysdata.net:~/portfolio/
   ```
   *(Or on Windows without `rsync`, use `scp -r dist server scripts package.json bun.lock <account>@ssh-<account>.alwaysdata.net:~/portfolio/`.)*

4. **Install production-only runtime deps & configure `.env` on AlwaysData:**
   ```bash
   ssh <account>@ssh-<account>.alwaysdata.net
   export PATH="$HOME/.bun/bin:$PATH"
   cd ~/portfolio
   bun install --production --frozen-lockfile
   nano .env   # Set ADMIN_PASSWORD, JWT_SECRET, ADMIN_PATH (leave IP & PORT unset; AlwaysData injects them)
   ```

5. **Create the AlwaysData User Program (Web → Sites → Add a site):**
   - **Type:** `User program`
   - **Command:** `/home/<account>/.bun/bin/bun run server/index.ts` *(or `bun run start` if Bun is on system PATH)*
   - **Working directory:** `/home/<account>/portfolio`
   - **Addresses:** `<account>.alwaysdata.net` or your custom domain
   - **Hot restart (Advanced configuration):** Leave as **`Not supported`** (AlwaysData performs a fast stop/start when restarting Bun)
   - **SSL:** Enable automatic Let's Encrypt HTTPS in **Web → Sites → Edit** (the server reads `X-Forwarded-Proto: https` to mark session cookies `Secure` and generate `https://` Open Graph URLs).

### Option 2: Automated Deploy via GitHub Actions

This repository includes [.github/workflows/deploy-alwaysdata.yml](.github/workflows/deploy-alwaysdata.yml), which builds `dist/` on GitHub's Ubuntu runner, syncs `dist/`, `server/`, `scripts/`, `package.json`, and `bun.lock` over SSH while preserving live `data/`, `uploads/`, and `.env`, runs `bun install --production`, and optionally restarts your AlwaysData site automatically.

See **[docs/Deployment-AlwaysData.md](./docs/Deployment-AlwaysData.md)** for the full step-by-step walkthrough (generating the SSH keypair on Windows/macOS/Linux, adding the public key in AlwaysData, finding your API token & Site ID, and configuring the optional Wiki sync workflow).

Configure these **GitHub Repository Secrets & Variables** (*Settings → Secrets and variables → Actions*):
- **Secrets:**
  - `ALWAYSDATA_SSH_KEY` — Private SSH key authorized in AlwaysData (*Remote access → SSH*)
  - `ALWAYSDATA_SSH_HOST` — e.g. `ssh-<account>.alwaysdata.net`
  - `ALWAYSDATA_SSH_USER` — Your AlwaysData SSH username
  - `ALWAYSDATA_API_KEY` *(optional)* — AlwaysData API token to auto-restart the site after deploy
- **Variables:**
  - `ALWAYSDATA_REMOTE_DIR` — e.g. `~/portfolio`
  - `ALWAYSDATA_ACCOUNT` *(optional)* — Your AlwaysData account name (used with `ALWAYSDATA_API_KEY`)
  - `ALWAYSDATA_SITE_ID` *(optional)* — Numeric Site ID from AlwaysData's Sites URL (used with `ALWAYSDATA_API_KEY`)

### Verify Production Health & Resources
- Visit `https://<your-domain>/api/health` → returns `{"ok":true,"uptime":...}`.
- Visit `https://<your-domain>/` → clean public portfolio with server-injected Open Graph / Twitter metadata and zero visible login controls.
- Visit `https://<your-domain><ADMIN_PATH>`, sign in, and open **Backup & Access** to monitor live **1 GB Disk** usage and **256 MB Server RAM (RSS)** headroom.

---

## Updating the Live Site (New Versions)

What you need to do when shipping updates depends on which files changed:

| What Changed | Rebuild `dist/`? | Restart AlwaysData Site? |
| :--- | :---: | :---: |
| **Portfolio content** (edited in live UI → `data/portfolio.json`, `uploads/`) | No | No — live immediately |
| **Frontend code** (`src/`, `index.html`, CSS) | Yes (locally or CI) | No — server auto-detects updated `dist/index.html` |
| **Backend code or env** (`server/`, `.env`) | Only if `src/` also changed | Yes — click **Restart** (or auto-restart via API) |
| **Runtime dependencies** (`package.json`, `bun.lock`) | Yes | Yes — run `bun install --production --frozen-lockfile` + restart |

### Method A: Automated Update via GitHub Actions (Recommended)
Once your AlwaysData SSH secrets are configured in GitHub:
```bash
git add -A
git commit -m "Describe your update"
git push origin main
```
GitHub Actions automatically runs `bun run typecheck` and `bun run build`, syncs `dist/`, `server/`, `scripts/`, `package.json`, and `bun.lock` to AlwaysData **without touching live `data/`, `uploads/`, or `.env`**, updates production deps, and restarts the User Program (if `ALWAYSDATA_API_KEY` is configured).

### Method B: Manual Update via SSH (`scp` / `rsync`)
1. **Verify and build locally** (never run `vite build` on AlwaysData's 256 MB server):
   ```bash
   bun run typecheck
   bun run build
   ```
2. **Replace `dist/` and sync updated app files** (preserves live `data/`, `uploads/`, and `.env`):
   - **macOS / Linux / WSL (`rsync`):**
     ```bash
     rsync -avz --delete \
       --exclude 'data/' --exclude 'uploads/' --exclude '.env' --exclude 'node_modules/' \
       dist server scripts package.json bun.lock \
       <account>@ssh-<account>.alwaysdata.net:~/portfolio/
     ```
   - **Windows PowerShell (`scp`):**
     ```powershell
     ssh <account>@ssh-<account>.alwaysdata.net "rm -rf ~/portfolio/dist"
     scp -r dist server scripts package.json bun.lock <account>@ssh-<account>.alwaysdata.net:~/portfolio/
     ```
3. **Apply server/dependency updates (only if needed):**
   - If `package.json` or `bun.lock` changed, SSH in and run:
     ```bash
     ssh <account>@ssh-<account>.alwaysdata.net 'export PATH="$HOME/.bun/bin:$PATH"; cd ~/portfolio && bun install --production --frozen-lockfile'
     ```
   - If `server/`, `.env`, or runtime dependencies changed, restart the User Program in AlwaysData (**Web → Sites → Restart**). Frontend-only updates (`dist/`) take effect on browser refresh with no restart required.

---

## GitHub Backup Workflow

All portfolio content lives in pretty-printed `data/portfolio.json` and client-compressed images live in `uploads/` (optimized to WebP/JPEG/PNG via `browser-image-compression` + Edit Image Mode so git repositories and AlwaysData's 1 GB shared disk stay fast and compact):

- **Option A — In-App Backup (Mobile & Desktop):** Open **Admin → Backup & Access → Export JSON Backup** to download a timestamped snapshot, or **Import JSON Backup** to restore one with Zod schema validation.
- **Option B — Direct Git Backup from AlwaysData:**
  ```bash
  cd ~/portfolio
  git add data/portfolio.json uploads/
  git commit -m "Update portfolio content"
  git push origin main
  ```
  The server checks `data/portfolio.json` modification time on read, so running `git pull` on AlwaysData updates the live site immediately without restarting.

---

## Project Structure

```text
├── .github/workflows/    # GitHub Actions CI build & AlwaysData deploy workflow
├── docs/                 # Project documentation guides (wiki-sync ready)
├── server/               # Bun + Hono backend, Zod schemas, stealth auth, SSR OG meta, bounded translate cache
├── src/                  # React + Tailwind v4 frontend, Theme Studio, Translations Studio, Edit Image Mode, PDF/DOCX export
├── scripts/              # Local dev runner & low-memory Argon2id password hash CLI
├── data/portfolio.json   # Structured GitHub-friendly portfolio database (auto-seeded)
├── uploads/              # Client-optimized WebP/PNG/JPEG artwork & seeded SVG covers
├── .env.example          # Environment variables template
└── vite.config.ts        # Frontend bundler & local dev proxy config
```
