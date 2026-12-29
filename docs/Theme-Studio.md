# Theme & Procedural Background Studio

The portfolio includes **5 built-in presets** and an interactive **5-tab Theme Studio**, where **every theme (built-in or custom) supports paired Dark and Light modes**.

---

## Paired Dark & Light Mode System

### Built-In Presets (`src/styles/themes.css`)

Every built-in preset defines hand-tuned Dark and Light palettes selected via `html[data-theme="<id>"][data-mode="dark" | "light"]`:

| Preset ID | Display Name | Default Mode | Character |
| :--- | :--- | :---: | :--- |
| `studio-dark` | **Studio** | Dark | Charcoal / alabaster surfaces with electric cyan accent |
| `gallery-light` | **Gallery** | Light | Archival warm paper / warm obsidian with vermilion accent |
| `synth-amber` | **Synth Amber** | Dark | Oscilloscope dark / warm parchment with phosphor amber accent |
| `blueprint-cyan` | **Blueprint Cyan** | Dark | Drafting navy / cyanotype paper with technical cyan accent |
| `brutalist-mono` | **Brutalist Mono** | Light | High-contrast monochrome with `0px` sharp corners and `1.5px` borders |

### How Switching Works
- **Theme dropdown (`ThemeSwitcher`):** Selecting any built-in or custom theme switches to that theme's default polarity (`polarity`).
- **Header Sun / Moon button:** Flips the **current theme** between `dark` and `light` without leaving your theme — preserving its background pattern, zoom, noise seed, world anchor point, filters, blend mode, parallax motion, corner radius, and custom CSS.
- **Zero-FOUC Persistence:** `index.html` restores `portfolio_theme`, `portfolio_theme_mode`, `portfolio_theme_vars`, and `portfolio_theme_custom_css` from `localStorage` before first paint.

### Auto-Deriving Opposite Modes for Custom Themes
Custom themes store their primary palette in `polarity` + `colors` (plus `bgSecondary` and `bgPatternOpacity`). Opposite-mode overrides (`altColors`, `altBgSecondary`, `altBgPatternOpacity`) are **optional**:

- When omitted, `deriveOppositeColors()` in [src/lib/themes.ts](../src/lib/themes.ts) automatically generates the opposite mode using **hue-preserving HSL lightness mirroring**.
- `deriveOppositeAccent()` preserves the accent's exact hue and saturation while stepping lightness until it achieves at least **4.5:1 WCAG AA contrast** against the target surface (even for high-luminance hues like pure cyan, yellow, and lime, or deep navy/indigo).
- Switching **Default Polarity (New Visitors)** cleanly swaps primary and opposite palettes so a Light-default theme always stores light colors as primary.
- Clicking **Re-derive from Dark/Light** clears opposite-mode manual overrides and restores automatic HSL mirroring in one click.

---

## Theme Studio (5 Sticky Tabs + Live Unblurred Preview)

Theme Studio (`src/components/editor/ThemeEditorDrawer.tsx`) opens with a **clear, unblurred backdrop** (`transparentBackdrop`) so the live portfolio page remains sharp on screen while adjusting colors, filters, and parallax. Both the **5-tab navigation bar** (with a sticky **Dark | Light** pill toggle) and the **1:1 WYSIWYG Preview** card stay pinned while scrolling.

- **Admin users** can save multiple custom themes into `data/portfolio.json` and optionally set any custom theme as the default for new visitors.
- **Public visitors** can also open Theme Studio to build and save a personal local theme (`local-custom`) in `localStorage`.

### Tab 1 — Colors
- Clone colors, radius, and texture from any of the 5 built-in presets (including both Dark and Light palettes).
- Edit all 6 core tokens live (`bg`, `bgElevated`, `fg`, `fgMuted`, `accent`, `border`) for either Dark or Light mode independently.
- Automatically derives subtle surfaces, faint ink, strong borders, soft accent washes, and WCAG-contrasting button ink (`getContrastingInk`).
- Choose corner radius: `0px` (Sharp), `3px` (Technical), or `8px` (Soft).

### Tab 2 — Background (32 Pure-CSS & Procedural SVG Modes)

Organized into 5 groups:

| Group | Available Patterns |
| :--- | :--- |
| **Technical & Grids** | `dots`, `grid`, `blueprint`, `crosshairs`, `isometric`, `hex` (seamless honeycomb) |
| **Op-Art & Electronic** | `crosshatch`, `scanlines`, `sonar`, `moire`, `waves`, `circuit` (torus-seamless PCB), `topo` (C1-periodic curves), `chevron` |
| **Procedural Noise (Sharp Vector)** | `noise-pcb` (octilinear traces + via pads + ICs), `noise-contour-sharp` (Marching Squares), `noise-shards` (Voronoi/Delaunay facets), `noise-maze` (45°/90° labyrinth), `noise-glitch` (sample-and-hold stepped traces) |
| **Procedural Noise (Smooth SVG Filter)** | `noise-topo` (smooth 1-octave anti-aliased Perlin contours), `noise-flow` (warped continuous strands), `perlin` (clouds), `turbulence` (caustics), `noise-cellular` (threshold ink islands), `noise` (film grain), `brushed` (anisotropic metal) |
| **Gradients & Light** | `radial-glow`, `aurora`, `linear-gradient`, `conic-rays` |
| **Custom & Clean** | `image` (uploaded or from Media Library with `cover` / `contain` / `tile` fit), `none` (solid canvas) |

**Granular Controls:**
- **Per-Mode Pattern / Noise Color & Intensity:** Override `bgSecondary` / `altBgSecondary` and `bgPatternOpacity` / `altBgPatternOpacity` independently for Dark and Light modes, or leave on **Auto** to follow the active accent and auto-scaled intensity.
- **Logarithmic Scale / Zoom (`5%`–`1000%`):** Both tiling CSS patterns and live procedural SVGs stay razor-sharp up to 1000% zoom (procedural modes recalculate geometry/filter frequency in world coordinates rather than upscaling a bitmap).
- **Stroke / Line Width (`0.5px`–`4px`)** & **Angle / Rotation (`0°`–`360°`)** where applicable.
- **Noise Seed (`1`–`999`) + Randomize Field:** Deterministically generates infinite non-repeating procedural compositions.
- **2D World Point Anchor Pad (`WorldPointPad.tsx`):** Interactive `0%–100%` X/Y focal pad controlling the fixed origin point that stays stationary while zooming.

### Tab 3 — FX & Glass
- **Secondary Overlay:** Stack `dots`, `grid`, `scanlines`, or `noise` over any base background.
- **CSS Blend Modes:** `normal`, `multiply`, `screen`, `overlay`, `soft-light`, `difference`, `exclusion`, `color-dodge`.
- **Backdrop-Only CSS Filters:** `blur` (0–24px), `brightness` (40–180%), `contrast` (50–200%), `saturate` (0–250%), `hue-rotate` (0–360°), and `invert` — applied strictly to `.site-bg-layer` so text stays crisp.
- **Card Glassmorphism:** Adjust `--card-bg` opacity (`45%`–`100%`) and frosted `backdrop-filter: blur()` (`0px`–`24px`).

### Tab 4 — Motion
- **Scroll Behavior:**
  - `fixed` — Pinned behind the scrolling page.
  - `scroll` — Moves natively 1:1 with page content (`position: absolute; inset: 0;`).
  - `parallax` — Smooth RAF-coalesced GPU travel (`-0.5×` reverse to `+1.0×` speed) with pre-sized vertical procedural bands (`1600px` seamless world-space slices, up to 12 bands) for constant speed without snapping.
- **Simulate Page Scroll (`0px`–`1800px`):** Live scrubber that animates both the unblurred page behind Theme Studio and the sticky WYSIWYG Preview card simultaneously.
- **Ambient CSS Animation:** `none`, `drift`, `pulse`, `orbit`, or `hue` with configurable cycle duration (`5s`–`60s`), automatically paused under `prefers-reduced-motion: reduce` and frozen cleanly during PDF export.

### Tab 5 — Custom CSS
- Built-in code editor ([src/components/editor/CustomCssEditor.tsx](../src/components/editor/CustomCssEditor.tsx)) with quick snippet toolbar and a **Live Preview** toggle.
- Automatically sanitized via `sanitizeCustomCss()` (strips `</style>`, `@import`, `javascript:`, and `expression()`, capped at 12,000 chars) and temporarily disabled during **White Paper** PDF exports so ink-saver prints stay clean.

---

Next: [Built-In Editor, Media & Share Previews →](./Editor-and-Media.md)
