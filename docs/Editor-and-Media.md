# Built-In Editor, Media & Share Previews

Public visitors see a completely clean, read-only portfolio with **zero login buttons or admin chrome**. Signing in unlocks inline editing, responsive slide-over drawers, touch-friendly reordering, image framing, and server-rendered share preview settings.

---

## Stealth Admin Entry

Three private entry methods open the sign-in modal without exposing admin UI to visitors:

1. **Secret URL (`ADMIN_PATH` in `.env`):** Visit `https://yourdomain.com/studio-login` (or your custom path). The client verifies the path via `GET /api/auth/check-entry?path=...` using constant-time comparison on the server (so the secret path is never embedded in client JavaScript), then cleans the URL bar back to `/`.
2. **Keyboard Shortcut:** Press **`Ctrl + Shift + E`** (`Cmd + Shift + E` on macOS). Can be disabled by setting `ADMIN_SHORTCUT=false` in `.env`.
3. **Mobile Gesture:** Rapidly tap the footer `© <year> <name>` copyright line **5 times** within 2.5 seconds.

Once signed in, the sticky **Admin Toolbar** appears with:
- **Edit Mode / Preview as Visitor** toggle (inspect the exact public view without signing out)
- **Editor UI Language** selector (choose *Auto — Follow Site Language* or pin any of the built-in editor interface languages so you can edit content in one language while using another for editor menus)
- Direct buttons for **Profile**, **Add Project**, **CV Section**, **Themes**, **Languages**, **Share Card**, **Backup & Access**, and **Sign Out**

---

## Content Editing & Touch Reordering

All editors open in responsive slide-over drawers (`SlideOverDrawer.tsx` — right panel on desktop, full-screen sheet on mobile):

- **Profile (`ProfileEditor.tsx`):** Edit avatar, name, tagline, role chips, location, availability badge toggle, Markdown bio (with Write/Preview tabs), email, website, project categories, and social links.
- **Projects (`ProjectEditor.tsx`):** Edit title, year, category, role, stack/tool tags, short summary, full Markdown description, cover image, multi-image gallery, external links, featured badge, draft/hidden flag, and export inclusion toggle.
- **Modular CV Sections (`CvSectionEditor.tsx`):** Add/edit/reorder **Timeline** sections (Experience, Exhibitions, Education, Workshops, etc.) or **Skill Group** sections. Every section and individual item can be toggled independently for **Web visibility** (`showOnWeb` / `hidden`) and **PDF/DOCX export inclusion** (`includeInExport`).
- **Touch-Friendly Drag & Drop (`sortablejs`):** Dedicated `.drag-handle` grips allow reordering projects, CV sections, CV items, gallery photos, and social links smoothly on phones and desktops without hijacking vertical page scrolling.

### 42 Linktree-Style Social & External Link Icons
`SocialIconPicker.tsx` provides 42 monochrome brand/platform SVG icons (GitHub, Instagram, LinkedIn, X, Threads, Bluesky, Mastodon, YouTube, Vimeo, Twitch, TikTok, Bandcamp, SoundCloud, Spotify, Apple Music, Behance, Dribbble, Are.na, CodePen, itch.io, Substack, Medium, WhatsApp, Telegram, Signal, Discord, Snapchat, Ko-fi, Patreon, Linktree, etc.):
- Searchable visual icon picker available for **Profile social links**, **Project external links**, and **CV item links**.
- Pasting a URL automatically detects and selects the matching platform icon.

---

## Interactive Edit Image Mode & Uploaded Media Library

Every image uploader (`ImageUploader.tsx` + `ImageCropModal.tsx`) shares the same two-path workflow so you stay well under AlwaysData's 1 GB disk limit and never upload redundant copies:

### 1. Uploaded Media Library (`GET /api/uploads`)
- Click **Choose from Library** in any uploader (Profile Avatar, Project Cover, Project Gallery multi-select, Theme Background Image, or Share Preview slots) to browse previously uploaded images and seeded SVG covers.
- Reuse any existing file across multiple slots with zero extra disk usage.

### 2. Edit Image Mode (Single Aspect-Locked Canvas)
When uploading a new photo or artwork:
- **Superposed Crop Overlays:** Displays the required crop frames simultaneously on one aspect-locked canvas (`1.91:1` Share Banner, `16:10` Card, `1:1` Square, and `Circle / Icon`) so you can pan and zoom once to verify framing for every placement.
- **Alpha Channel Preservation or Background Fill:** Transparent PNG/WebP artwork can preserve its alpha channel or be composited onto any custom background color before export.
- **Client-Side Optimization (`browser-image-compression`):** Only the cropped, resized, optimized output is uploaded (WebP for avatars/covers/galleries; PNG with alpha or JPEG for maximum social-crawler compatibility on share previews).
- **One-Click "Save All Needed Files (3)" (Share Preview):** Exports and saves the `1200×630` Banner, `800×800` Square, and `512×512` Icon simultaneously from one crop framing without overwriting your Profile Avatar.

---

## Server-Rendered Share Preview Metadata (`ShareMetaDrawer.tsx`)

Social link crawlers (WhatsApp, X, LinkedIn, Discord, Slack, iMessage) do not execute client-side React JavaScript. To ensure link cards always render accurately:

- Edit `og:title`, `og:description`, `og:site_name`, `canonicalUrl`, `twitter:card` (`summary_large_image` or `summary`), `twitter:creator`, `theme-color`, plus independent **Banner (`1200×630`)**, **Square (`800×800`)**, and **Favicon / App Icon (`512×512`)** slots in **Admin → Share Card**.
- On every page request (`GET /`), `server/metaHtml.ts` reads the current `data/portfolio.json`, resolves absolute `https://` URLs from `canonicalUrl` or reverse-proxy headers (`X-Forwarded-Proto` / `X-Forwarded-Host`), and injects all tags directly into `dist/index.html` before sending the response.

---

Next: [Multilingual & PDF / DOCX Exports →](./Multilingual-and-Exports.md)
