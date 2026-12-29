# Deployment & Updates (AlwaysData Free Tier)

This guide covers running locally, deploying as an **AlwaysData User Program** within **1 GB Disk / 256 MB RAM / 0.25 CPU**, automating deployments via GitHub Actions, and shipping updates cleanly.

---

## Local Development

### Prerequisites
- [Bun](https://bun.sh) v1.1+

### Setup & Commands
```bash
bun install
cp .env.example .env
# Edit .env with ADMIN_PASSWORD, JWT_SECRET, ADMIN_PATH
```

| Script | What It Does |
| :--- | :--- |
| `bun run dev` | Starts Hono API watcher (`:3001`) + Vite HMR dev server (`:5173`) concurrently via `scripts/dev.ts`. |
| `bun run typecheck` | Runs `tsc --noEmit` across client and server TypeScript files. |
| `bun run build` | Builds the optimized static frontend into `dist/`. **Always run locally or in CI — never on AlwaysData's 256 MB server.** |
| `bun run start` | Launches the single-process production server (`bun run server/index.ts`). |
| `bun run hash-password "secret"` | Generates a 12 MiB Argon2id hash safe to store in `.env`. |

---

## Deploying to AlwaysData Free Tier

> **Critical Rule (256 MB RAM Limit):** Never run `vite build` on AlwaysData — Vite/Rollup bundling can spike above 256 MB and get OOM-killed. Build `dist/` locally or via GitHub Actions, and run `bun install --production --frozen-lockfile` on the server so only `hono` and `zod` are installed.

### Method 1 — Automated Deploy via GitHub Actions (Recommended)

The included workflow [.github/workflows/deploy-alwaysdata.yml](../.github/workflows/deploy-alwaysdata.yml) runs on every push to `main`:
1. Installs dependencies on GitHub's runner, runs `bun run typecheck` and `bun run build`.
2. Syncs `dist/`, `server/`, `scripts/`, `package.json`, and `bun.lock` to AlwaysData over SSH (`rsync --delete`) while **excluding `data/`, `uploads/`, `.env`, `node_modules/`, and `.git/`**.
3. Runs `bun install --production --frozen-lockfile` on AlwaysData.
4. Optionally calls AlwaysData's REST API to restart the User Program automatically.

Configure in GitHub (**Settings → Secrets and variables → Actions**):

| Kind | Name | Value |
| :--- | :--- | :--- |
| **Secret** | `ALWAYSDATA_SSH_KEY` | Private SSH key authorized in AlwaysData (*Remote access → SSH*) |
| **Secret** | `ALWAYSDATA_SSH_HOST` | `ssh-<account>.alwaysdata.net` |
| **Secret** | `ALWAYSDATA_SSH_USER` | Your AlwaysData SSH username |
| **Secret** *(optional)* | `ALWAYSDATA_API_KEY` | AlwaysData API token for automatic site restart |
| **Variable** | `ALWAYSDATA_REMOTE_DIR` | Target directory on AlwaysData (default `~/portfolio`) |
| **Variable** *(optional)* | `ALWAYSDATA_ACCOUNT` | Your AlwaysData account name (for API restart) |
| **Variable** *(optional)* | `ALWAYSDATA_SITE_ID` | Numeric Site ID from AlwaysData's Sites panel URL |

### Method 2 — Manual Deploy via SSH (`rsync` / `scp`)

1. **Build locally:**
   ```bash
   bun run typecheck
   bun run build
   ```
2. **Ensure Bun exists on AlwaysData:**
   ```bash
   ssh <account>@ssh-<account>.alwaysdata.net 'mkdir -p ~/portfolio && (which bun || curl -fsSL https://bun.sh/install | bash)'
   ```
3. **Sync app files (preserving live `data/`, `uploads/`, and `.env`):**
   - **macOS / Linux / WSL:**
     ```bash
     rsync -avz --delete \
       --exclude 'data/' --exclude 'uploads/' --exclude '.env' --exclude 'node_modules/' \
       dist server scripts package.json bun.lock \
       <account>@ssh-<account>.alwaysdata.net:~/portfolio/
     ```
   - **Windows PowerShell:**
     ```powershell
     ssh <account>@ssh-<account>.alwaysdata.net "rm -rf ~/portfolio/dist"
     scp -r dist server scripts package.json bun.lock <account>@ssh-<account>.alwaysdata.net:~/portfolio/
     ```
4. **Install production-only deps & create `.env` on AlwaysData:**
   ```bash
   ssh <account>@ssh-<account>.alwaysdata.net
   export PATH="$HOME/.bun/bin:$PATH"
   cd ~/portfolio
   bun install --production --frozen-lockfile
   nano .env   # Set ADMIN_PASSWORD, JWT_SECRET, ADMIN_PATH (leave IP & PORT unset; AlwaysData injects them)
   ```

### AlwaysData Site Configuration (**Web → Sites → Add a site**)
- **Type:** `User program`
- **Command:** `/home/<account>/.bun/bin/bun run server/index.ts`
- **Working directory:** `/home/<account>/portfolio`
- **Addresses:** `<account>.alwaysdata.net` or your custom domain
- **Hot restart (Advanced configuration):** Leave as **`Not supported`** (AlwaysData performs a clean stop/start when restarting Bun)
- **SSL:** Enable automatic Let's Encrypt HTTPS (**Web → Sites → Edit**). The server inspects `X-Forwarded-Proto: https` automatically for `Secure` cookies and `https://` Open Graph tags.

---

## Updating the Live Site (Version Update Matrix)

| What Changed | Rebuild `dist/`? | Restart AlwaysData Site? |
| :--- | :---: | :---: |
| **Portfolio content** (edited via live UI → `data/portfolio.json`, `uploads/`) | No | No — live immediately |
| **Frontend code** (`src/`, `index.html`, CSS) | Yes (locally or CI) | No — `server/index.ts` reloads updated `dist/index.html` automatically via `mtimeMs` |
| **Backend code or `.env`** (`server/`, `.env`) | Only if `src/` also changed | Yes — click **Restart** (or auto-restart via GitHub Actions API step) |
| **Runtime dependencies** (`package.json`, `bun.lock`) | Yes | Yes — run `bun install --production --frozen-lockfile` + restart |

---

## Verification & Troubleshooting

- **Health check:** `GET https://<your-domain>/api/health` → `{"ok":true,"uptime":...}`
- **Memory & Disk telemetry:** Sign in via `<ADMIN_PATH>` and open **Backup & Access** to view real-time **1 GB Disk** and **256 MB Server RSS** meters.
- **"Frontend build missing" (HTTP 503):** `dist/index.html` was not uploaded — run `bun run build` locally and sync `dist/`.
- **Admin login cookie not sticking in production:** Confirm HTTPS is enabled on your AlwaysData site and `JWT_SECRET` is set in `.env` (without `JWT_SECRET`, an ephemeral key resets every restart).
- **Bun not found in non-interactive SSH:** Prefix remote commands with `export PATH="$HOME/.bun/bin:$PATH";`.

---

Next: [Security & Backup Workflows →](./Security-and-Backups.md)
