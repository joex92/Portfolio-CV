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

The included workflow [.github/workflows/deploy-alwaysdata.yml](../.github/workflows/deploy-alwaysdata.yml) runs automatically on every push to `main` (and can also be triggered manually from the **Actions** tab):
1. Installs dependencies on GitHub's Ubuntu runner, runs `bun run typecheck` and `bun run build`.
2. Syncs `dist/`, `server/`, `scripts/`, `package.json`, and `bun.lock` to AlwaysData over SSH (`rsync --delete`) while **excluding `data/`, `uploads/`, `.env`, `node_modules/`, and `.git/`**.
3. Runs `bun install --production --frozen-lockfile` on AlwaysData.
4. Optionally calls AlwaysData's REST API to restart the User Program automatically.

#### Step 1 — One-Time Server Prep on AlwaysData
Before the first deploy, SSH into AlwaysData once to ensure Bun is installed and `.env` exists:
```bash
ssh <account>@ssh-<account>.alwaysdata.net
mkdir -p ~/portfolio
which bun || curl -fsSL https://bun.sh/install | bash
nano ~/portfolio/.env   # Set ADMIN_PASSWORD, JWT_SECRET, ADMIN_PATH (leave IP & PORT unset)
```

#### Step 2 — Generate a Dedicated SSH Key Pair Locally
You generate the SSH key yourself (do **not** reuse a personal passphrase-protected key — GitHub Actions runs non-interactively and requires an **empty passphrase**):

- **Windows PowerShell** *(press **Enter twice** when prompted for a passphrase)*:
  ```powershell
  ssh-keygen -t ed25519 -C "github-actions-alwaysdata" -f "$env:USERPROFILE\.ssh\alwaysdata_deploy"
  ```
- **macOS / Linux / WSL**:
  ```bash
  ssh-keygen -t ed25519 -C "github-actions-alwaysdata" -f ~/.ssh/alwaysdata_deploy -N ""
  ```

This produces two files inside your `.ssh` directory:
- `alwaysdata_deploy.pub` → **Public key** (paste into **AlwaysData**)
- `alwaysdata_deploy` → **Private key** (paste into **GitHub Secret `ALWAYSDATA_SSH_KEY`** — never commit this file to Git)

#### Step 3 — Add the Public Key to AlwaysData
Copy the public key to your clipboard:
- **Windows PowerShell:** `Get-Content "$env:USERPROFILE\.ssh\alwaysdata_deploy.pub" | Set-Clipboard`
- **macOS:** `pbcopy < ~/.ssh/alwaysdata_deploy.pub`
- **Linux:** `cat ~/.ssh/alwaysdata_deploy.pub`

Then in the **AlwaysData Admin Panel**:
1. Open **Remote access → SSH**.
2. Click the **Edit** (pencil) button next to your SSH user.
3. Paste the `ssh-ed25519 AAAA... github-actions-alwaysdata` line into the **Public key** box (on its own line if other keys already exist) and click **Submit**.

#### Step 4 — Optional: Get AlwaysData API Credentials for Auto-Restart
Frontend-only changes (`dist/`) reload automatically without restarting Bun, while backend (`server/`) or dependency changes require restarting the User Program. To let GitHub Actions restart it automatically:
1. **API Token (`ALWAYSDATA_API_KEY`):** In the AlwaysData Admin Panel, click your account icon (top-right) → **Profile → API tokens → Add a token** (grant access to your account) and copy the token.
2. **Account Name (`ALWAYSDATA_ACCOUNT`):** Your AlwaysData account slug (the `<account>` part of `<account>.alwaysdata.net`).
3. **Site ID (`ALWAYSDATA_SITE_ID`):** Open **Web → Sites**, click **Edit** on your portfolio site, and copy the numeric ID from the browser URL (e.g. `.../site/123456/` → `123456`).

*(If you skip Step 4, deployments still succeed and simply skip the automatic restart step.)*

#### Step 5 — Add Secrets & Variables in GitHub
First copy the **private** key (`alwaysdata_deploy`) to your clipboard:
- **Windows PowerShell:** `Get-Content -Raw "$env:USERPROFILE\.ssh\alwaysdata_deploy" | Set-Clipboard`
- **macOS:** `pbcopy < ~/.ssh/alwaysdata_deploy`
- **Linux:** `cat ~/.ssh/alwaysdata_deploy`

In your GitHub repository, open **Settings → Secrets and variables → Actions**:

1. Under the **Secrets** tab → **New repository secret**:

   | Secret Name | Required | Value |
   | :--- | :---: | :--- |
   | `ALWAYSDATA_SSH_KEY` | Yes | Entire contents of `alwaysdata_deploy`, **including** `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END OPENSSH PRIVATE KEY-----` |
   | `ALWAYSDATA_SSH_HOST` | Yes | `ssh-<account>.alwaysdata.net` |
   | `ALWAYSDATA_SSH_USER` | Yes | Your AlwaysData SSH username (`<account>`) |
   | `ALWAYSDATA_API_KEY` | Optional | AlwaysData API token from Step 4 |

2. Under the **Variables** tab → **New repository variable**:

   | Variable Name | Required | Value |
   | :--- | :---: | :--- |
   | `ALWAYSDATA_REMOTE_DIR` | Recommended | Target directory on AlwaysData (defaults to `~/portfolio` if omitted) |
   | `ALWAYSDATA_ACCOUNT` | Optional | Your AlwaysData account name (used with `ALWAYSDATA_API_KEY`) |
   | `ALWAYSDATA_SITE_ID` | Optional | Numeric Site ID from Step 4 (used with `ALWAYSDATA_API_KEY`) |

#### Step 6 — Trigger & Verify the First Deploy
Push to `main` (or open **Actions → Build & Deploy to AlwaysData → Run workflow**) and check that both jobs turn green:
- **Typecheck & Build Static Frontend** — verifies TypeScript and builds `dist/`
- **Sync dist/ to AlwaysData** — uploads the build, installs production runtime deps (`hono`, `zod`), and restarts the site (if API credentials were set)

---

### Optional GitHub Action — Auto-Sync `docs/` to GitHub Wiki

The workflow [.github/workflows/sync-wiki.yml](../.github/workflows/sync-wiki.yml) mirrors `docs/` into your repository's **Wiki** tab automatically on every push to `main` that touches `docs/**`:
- Uses GitHub's built-in `GITHUB_TOKEN` (`permissions: contents: write`) — **no extra secrets required**.
- Maps `docs/README.md` → `Home.md`, keeps `_Sidebar.md` and `_Footer.md`, rewrites sibling `./Page.md` links to extensionless Wiki slugs, and rewrites `../` source links to full GitHub `/blob/main/...` URLs.
- If the Wiki isn't enabled yet, the job logs a reminder warning and exits cleanly without breaking CI.

**One-Time Activation:**
1. Push your repo to GitHub.
2. Go to **Settings → General → Features** and enable **Wikis**.
3. Open the **Wiki** tab, click **Create the first page**, and click **Save Page** once (this initializes `<repo>.wiki.git`).
4. Open **Actions → Sync Docs to GitHub Wiki → Run workflow** to publish all pages immediately (future edits to `docs/` sync automatically on push).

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
