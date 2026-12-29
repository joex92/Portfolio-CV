# Art & Tech Portfolio — Documentation

Welcome to the documentation for the self-hosted **Art & Tech Portfolio** web application — a single-process **Bun.js + Hono** and **Vite + React 19 + Tailwind CSS v4** portfolio engineered to run comfortably inside **AlwaysData's Free Tier (1 GB Disk / 256 MB RAM / 0.25 CPU)**.

> **GitHub Wiki Auto-Sync (Optional):** All files in `docs/` use standard relative `.md` links so they read cleanly in GitHub's repository viewer and local editors. The workflow [.github/workflows/sync-wiki.yml](../.github/workflows/sync-wiki.yml) automatically mirrors `docs/` to your GitHub **Wiki** tab (`README.md` → `Home.md`, plus `_Sidebar.md`, `_Footer.md`, and link rewriting) on every push to `main`. To activate it once: enable **Settings → General → Features → Wikis**, click **Wiki → Create the first page**, then run **Actions → Sync Docs to GitHub Wiki**.

---

## Documentation Index

| Guide | What It Covers |
| :--- | :--- |
| **[Architecture & Resource Budget](./Architecture.md)** | System diagram, single-process Bun + Hono design, frontend code-splitting, and 256 MB RAM / 0.25 CPU optimizations. |
| **[Theme & Procedural Background Studio](./Theme-Studio.md)** | Paired Dark/Light modes, hue-preserving HSL derivation with WCAG contrast guard, 32 CSS & non-repeating procedural SVG backgrounds, filters, parallax, and Custom CSS. |
| **[Built-In Editor, Media & Share Previews](./Editor-and-Media.md)** | Stealth admin entry, mobile-friendly drawers, `sortablejs` drag-and-drop, interactive Edit Image Mode, Uploaded Media Library, 42 social icons, and SSR Open Graph tags. |
| **[Multilingual & PDF / DOCX Exports](./Multilingual-and-Exports.md)** | Curated translation tracks, online auto-translation provider cascade, vector PDF export (Themed Continuous / Repeat-Page & White Paper), and client-side `.docx` generation. |
| **[API Reference, Schema & Configuration](./API-and-Schema.md)** | Complete REST endpoint table, `data/portfolio.json` Zod schema overview, and `.env` reference. |
| **[Deployment & Updates (AlwaysData)](./Deployment-AlwaysData.md)** | Local development, AlwaysData User Program setup, GitHub Actions CI/CD, live update matrix, and troubleshooting. |
| **[Security & Backup Workflows](./Security-and-Backups.md)** | Stealth auth hardening, magic-byte upload validation, Markdown/CSS sanitization, and JSON/Git backup & restore workflows. |

---

## Quick Reference

```bash
# Install dependencies (local development)
bun install

# Start local dev server (Hono API :3001 + Vite HMR :5173)
bun run dev

# Verify TypeScript types & build static frontend into dist/
bun run typecheck
bun run build

# Start single-process production server (http://localhost:3000)
bun run start
```

### Repository Map

```text
├── .github/workflows/    # CI typecheck, build & AlwaysData SSH deploy workflow
├── docs/                 # Project documentation (this directory)
├── server/               # Bun + Hono API, Zod schemas, stealth auth, SSR meta, storage
├── src/                  # React 19 frontend, Theme Studio, editors, PDF/DOCX exporters
├── scripts/              # Local dev launcher & Argon2id password hashing CLI
├── data/portfolio.json   # GitHub-friendly portfolio database (auto-seeded on first run)
└── uploads/              # Client-optimized artwork, thumbnails, and seeded SVG covers
```
