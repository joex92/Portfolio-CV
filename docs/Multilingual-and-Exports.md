# Multilingual & PDF / DOCX Exports

The portfolio supports **curated and automatic translations across 18 languages** alongside **zero-backend native vector PDF** and **client-side `.docx`** exports derived directly from the active localized view.

---

## Multilingual System (`TranslationsDrawer.tsx` & `src/lib/i18n.ts`)

Designed after YouTube subtitles — you can author or upload curated translation tracks while optionally allowing visitors to auto-translate into any other language on demand.

### Supported Languages (18)
`en`, `es`, `fr`, `de`, `pt`, `it`, `nl`, `no`, `sv`, `ca`, `pl`, `tr`, `uk`, `ru`, `ja`, `zh-CN`, `ko`, and `ar` (with automatic RTL layout handling).

### Language Defaults (`meta` / `i18n`)
- **Original Content Language (`i18n.defaultLanguage`):** The language your canonical bio, projects, categories, and CV entries are written in.
- **Default Visitor Language (`i18n.visitorDefaultLanguage`):**
  - `original` — Opens in your Original Content Language.
  - `browser` — Detects the visitor's browser `navigator.language` on first visit.
  - Any specific ISO code (e.g. `en`, `es`, `fr`) — Always opens first-time visitors in that language (using your curated track if present, or auto-translation if enabled).
- **Independent Editor UI Language:** Authenticated admins can pin the editor interface chrome to their preferred language in the Admin Toolbar or **Backup & Access** without altering what public visitors see.

### Curated Tracks vs. Online Auto-Translation
- **Curated Translation Tracks (`i18n.translations[lang]`):**
  - Edit translations field-by-field inside **Admin → Languages**.
  - Use **Auto-fill Draft** to seed a new track automatically and refine wording before publishing.
  - Export or import standalone JSON tracks (`translation-<lang>.json`) for external review or version control.
- **On-Demand Visitor Auto-Translation (`POST /api/translate`):**
  - Toggleable via `i18n.autoTranslateEnabled`.
  - Server-side provider cascade in [server/routes/translate.ts](../server/routes/translate.ts):
    1. **DeepL API** (if `DEEPL_API_KEY` is configured in `.env`, supporting both Free `:fx` and Pro endpoints)
    2. **LibreTranslate** (if `LIBRETRANSLATE_URL` is configured, with optional `LIBRETRANSLATE_API_KEY`)
    3. **Zero-Config Default:** Public Google Translate `gtx` endpoint with automatic **MyMemory** fallback
  - Protected by a **2 MB / 800-entry LRU cache**, 4–6 concurrent worker cap, 45,000-character payload ceiling, and per-IP rate limiting (30 requests / 5 min).

---

## Native Vector PDF Export (`src/lib/exportPdf.ts` & `src/styles/print.css`)

Instead of running headless Chromium/Puppeteer (which would exceed AlwaysData's 256 MB RAM ceiling), PDF export uses native browser vector printing (`window.print()`) paired with dedicated `@media print` and `@page` stylesheets:

### Export Layouts
- **Full Portfolio (`full`):** Exports profile header, complete project showcases (including all gallery images rendered in a **1-column full-width aspect-preserving layout** without cropping), and all export-enabled CV sections.
- **Compact CV (`cv`):** Produces a tight, recruiter-friendly resume view focusing on profile details, project summaries, and CV sections.

### PDF Background & Theme Options (`ExportMenu.tsx`)
- **Themed PDF (`data-print-theme="themed"`):**
  - Preserves your active theme's colors (Dark or Light mode), CSS patterns, procedural SVGs, and custom background image, injecting a temporary `@page { background-color: <var(--bg)>; }` rule so outer margins match seamlessly.
  - **Continuous Multi-Page (`data-print-bg="continuous"`):** Expands `<SiteBackground />` procedural bands continuously across every page of a multi-page PDF so patterns flow uninterrupted from page 1 to the last page.
  - **Same / Page (`data-print-bg="repeat-page"`):** Repeats the single-page background cleanly behind every page.
- **White Paper (`data-print-theme="paper"`):**
  - Ink-saver high-contrast black-on-white stylesheet with crisp borders and clickable URLs; automatically disables custom theme CSS during printing.

### Print Quality Safeguards
- **Image Preloading:** Before invoking `window.print()`, `preloadPrintImages()` awaits `img.decode()` on all avatar, cover, gallery, and active background images (with a 3.5s safety timeout) so no images appear blank in the generated PDF.
- **Empty Section Hiding:** Any CV section (or Projects block) with zero export-enabled items is automatically omitted — preventing orphaned section headers in both PDF and DOCX exports.
- **Clean Page Breaks:** Cards and timeline entries use `break-inside: avoid` rules so entries never split awkwardly across page boundaries.

---

## Client-Side DOCX Export (`src/lib/exportDocx.ts`)

Uses the lazy-loaded `docx` library directly in the browser to generate a downloadable `.docx` file from the currently displayed (localized) portfolio data:
- Supports both **Full Portfolio** and **Compact CV** modes.
- Formats structured headings, contact metadata, clickable hyperlinks, project stack tags, Markdown-converted bullet lists, and modular CV sections.
- Respects all `includeInExport` toggles and hides empty sections cleanly.
- Runs 100% client-side with zero server CPU or RAM load.

---

Next: [API Reference, Schema & Configuration →](./API-and-Schema.md)
