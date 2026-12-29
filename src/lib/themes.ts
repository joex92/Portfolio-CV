import type {
  BackgroundPattern,
  BuiltInThemeId,
  CustomTheme,
  CustomThemeColors,
  ThemeId,
} from '../types/portfolio';

export interface BackgroundPatternOption {
  id: BackgroundPattern;
  label: string;
  hint: string;
}

export const BACKGROUND_PATTERN_OPTIONS: BackgroundPatternOption[] = [
  { id: 'dots', label: 'Technical Dots', hint: 'Fine dot matrix' },
  { id: 'grid', label: 'Drafting Grid', hint: '40px square grid' },
  { id: 'blueprint', label: 'Blueprint Grid', hint: 'Major + minor drafting lines' },
  { id: 'crosshatch', label: 'Diagonal Hatch', hint: '45° architectural hatch' },
  { id: 'scanlines', label: 'CRT Scanlines', hint: 'Oscilloscope horizontal lines' },
  { id: 'isometric', label: 'Isometric Mesh', hint: '60°/120° geometric lattice' },
  { id: 'radial-glow', label: 'Ambient Glow', hint: 'Soft spotlight wash' },
  { id: 'linear-gradient', label: 'Studio Gradient', hint: 'Directional 2-tone wash' },
  { id: 'noise', label: 'Paper Grain', hint: 'Subtle tactile film grain' },
  { id: 'image', label: 'Custom Image', hint: 'Uploaded or library artwork' },
  { id: 'none', label: 'Solid Clean', hint: 'Flat color only' },
];

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  polarity: 'dark' | 'light';
  description: string;
  swatches: [string, string, string]; // [bg, fg, accent]
  builtIn: boolean;
  radius: '0px' | '3px' | '8px';
  gridPattern: BackgroundPattern;
  colors: CustomThemeColors;
}

export const THEME_STORAGE_KEY = 'portfolio_theme';
export const THEME_VARS_STORAGE_KEY = 'portfolio_theme_vars';
export const LAST_DARK_THEME_KEY = 'portfolio_last_dark_theme';
export const LOCAL_CUSTOM_THEME_KEY = 'portfolio_local_custom_theme';
export const LOCAL_CUSTOM_THEME_ID = 'local-custom';

export const BUILT_IN_THEMES: ThemeDefinition[] = [
  {
    id: 'studio-dark',
    name: 'Studio Dark',
    polarity: 'dark',
    description: 'Charcoal studio & electric cyan',
    swatches: ['#0b0d11', '#f3f5f8', '#38bdf8'],
    builtIn: true,
    radius: '3px',
    gridPattern: 'dots',
    colors: {
      bg: '#0b0d11',
      bgElevated: '#12151c',
      fg: '#f3f5f8',
      fgMuted: '#9ba3b4',
      accent: '#38bdf8',
      border: '#232836',
    },
  },
  {
    id: 'gallery-light',
    name: 'Gallery Light',
    polarity: 'light',
    description: 'Warm archival paper & vermilion ink',
    swatches: ['#f6f4ef', '#141413', '#c2410c'],
    builtIn: true,
    radius: '3px',
    gridPattern: 'dots',
    colors: {
      bg: '#f6f4ef',
      bgElevated: '#ffffff',
      fg: '#141413',
      fgMuted: '#4f4e49',
      accent: '#c2410c',
      border: '#dad4c8',
    },
  },
  {
    id: 'synth-amber',
    name: 'Synth Amber',
    polarity: 'dark',
    description: 'Oscilloscope charcoal & phosphor amber',
    swatches: ['#0d0b08', '#f7e9cf', '#f59e0b'],
    builtIn: true,
    radius: '3px',
    gridPattern: 'grid',
    colors: {
      bg: '#0d0b08',
      bgElevated: '#15110b',
      fg: '#f7e9cf',
      fgMuted: '#baa37d',
      accent: '#f59e0b',
      border: '#332717',
    },
  },
  {
    id: 'blueprint-cyan',
    name: 'Blueprint Cyan',
    polarity: 'dark',
    description: 'Drafting navy & technical cyan grid',
    swatches: ['#071324', '#e7f4ff', '#00d9ff'],
    builtIn: true,
    radius: '3px',
    gridPattern: 'grid',
    colors: {
      bg: '#071324',
      bgElevated: '#0c1d35',
      fg: '#e7f4ff',
      fgMuted: '#98b9da',
      accent: '#00d9ff',
      border: '#18365d',
    },
  },
  {
    id: 'brutalist-mono',
    name: 'Brutalist Mono',
    polarity: 'light',
    description: 'High-contrast monochrome & sharp borders',
    swatches: ['#ffffff', '#000000', '#000000'],
    builtIn: true,
    radius: '0px',
    gridPattern: 'dots',
    colors: {
      bg: '#ffffff',
      bgElevated: '#ffffff',
      fg: '#000000',
      fgMuted: '#262626',
      accent: '#000000',
      border: '#000000',
    },
  },
];

// Keep backwards-compatible alias
export const THEMES = BUILT_IN_THEMES;

/** Checks whether a theme ID matches one of the 5 built-in CSS presets. */
export function isBuiltInThemeId(id: string | null | undefined): id is BuiltInThemeId {
  return BUILT_IN_THEMES.some((t) => t.id === id);
}

/** Converts a stored `CustomTheme` record into a UI `ThemeDefinition` with swatches. */
export function customThemeToDefinition(theme: CustomTheme): ThemeDefinition {
  return {
    id: theme.id,
    name: theme.name,
    polarity: theme.polarity,
    description: theme.description || 'Custom palette',
    swatches: [theme.colors.bg, theme.colors.fg, theme.colors.accent],
    builtIn: false,
    radius: theme.radius,
    gridPattern: theme.gridPattern,
    colors: theme.colors,
  };
}

// Color math utilities to derive a complete harmonious theme from 6 core hex colors
/** Expands 3-digit hex colors (e.g. `#abc`) into canonical 6-digit `#rrggbb` strings. */
function normalizeHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    return (
      '#' +
      clean
        .split('')
        .map((c) => c + c)
        .join('')
    );
  }
  return `#${clean.padEnd(6, '0').slice(0, 6)}`;
}

/** Parses a hex color string into `[r, g, b]` channel integers (0–255). */
function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16) || 0,
    parseInt(norm.slice(2, 4), 16) || 0,
    parseInt(norm.slice(4, 6), 16) || 0,
  ];
}

/** Encodes `[r, g, b]` integers into a clamped `#rrggbb` hex color string. */
function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Linearly blends two hex colors (`weightB` in `0..1`) to derive subtle surfaces and hover borders. */
function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
}

/** Converts a hex color and opacity into a CSS `rgba(...)` string for soft accent washes and grids. */
function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Picks high-contrast dark (`#0a0a0a`) or white (`#ffffff`) ink based on WCAG relative luminance. */
export function getContrastingInk(hex: string): '#0a0a0a' | '#ffffff' {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.42 ? '#0a0a0a' : '#ffffff';
}

export const CUSTOM_CSS_VAR_KEYS = [
  '--bg',
  '--bg-elevated',
  '--bg-subtle',
  '--fg',
  '--fg-muted',
  '--fg-faint',
  '--border',
  '--border-strong',
  '--accent',
  '--accent-fg',
  '--accent-soft',
  '--danger',
  '--danger-soft',
  '--success',
  '--warning',
  '--grid-dot',
  '--grid-line',
  '--bg-image',
  '--bg-size',
  '--bg-position',
  '--bg-repeat',
  '--bg-attachment',
  '--radius',
  '--border-w',
  '--shadow-drawer',
] as const;

/** Sanitizes a URL for safe embedding inside a CSS `url("...")` background declaration. */
function sanitizeCssUrl(raw: string): string {
  return raw.trim().replace(/["'\\()\r\n]/g, '');
}

/** Builds an inline SVG fractal-noise data URI tile for tactile paper/film grain backgrounds. */
function buildNoiseDataUri(isDark: boolean, opacity: number): string {
  const fill = isDark ? '%23ffffff' : '%23000000';
  const clamped = Math.max(0.03, Math.min(0.45, opacity)).toFixed(2);
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'>` +
    `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/></filter>` +
    `<rect width='180' height='180' filter='url(%23n)' opacity='${clamped}' fill='${fill}'/>` +
    `</svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}

/** Computes CSS background layer properties (`--bg-image`, `--bg-size`, `--bg-position`, `--bg-repeat`, `--bg-attachment`) for a theme. */
export function buildBackgroundLayerVars(theme: Pick<
  CustomTheme,
  | 'colors'
  | 'polarity'
  | 'gridPattern'
  | 'bgSecondary'
  | 'bgGradientAngle'
  | 'bgPatternOpacity'
  | 'bgImageUrl'
  | 'bgImageFit'
>): {
  image: string;
  size: string;
  position: string;
  repeat: string;
  attachment: string;
} {
  const isDark = theme.polarity === 'dark';
  const baseBg = normalizeHex(theme.colors.bg);
  const accent = normalizeHex(theme.colors.accent);
  const fg = normalizeHex(theme.colors.fg);
  const secondary = theme.bgSecondary
    ? normalizeHex(theme.bgSecondary)
    : mixHex(baseBg, accent, isDark ? 0.24 : 0.14);
  const angle = typeof theme.bgGradientAngle === 'number' ? theme.bgGradientAngle : 135;
  const intensity =
    typeof theme.bgPatternOpacity === 'number'
      ? Math.max(0.04, Math.min(1, theme.bgPatternOpacity))
      : isDark
        ? 0.16
        : 0.13;

  switch (theme.gridPattern) {
    case 'none':
      return {
        image: 'none',
        size: 'auto',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };

    case 'dots': {
      const dotColor = hexAlpha(fg, intensity);
      return {
        image: `radial-gradient(circle at 1px 1px, ${dotColor} 1.15px, transparent 0)`,
        size: '24px 24px',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'grid': {
      const lineColor = hexAlpha(accent, Math.min(0.85, intensity * 0.85));
      return {
        image: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
        size: '40px 40px, 40px 40px',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'blueprint': {
      const major = hexAlpha(accent, Math.min(0.9, intensity * 1.15));
      const minor = hexAlpha(accent, Math.min(0.6, intensity * 0.45));
      return {
        image: [
          `linear-gradient(to right, ${major} 1px, transparent 1px)`,
          `linear-gradient(to bottom, ${major} 1px, transparent 1px)`,
          `linear-gradient(to right, ${minor} 1px, transparent 1px)`,
          `linear-gradient(to bottom, ${minor} 1px, transparent 1px)`,
        ].join(', '),
        size: '80px 80px, 80px 80px, 20px 20px, 20px 20px',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'crosshatch': {
      const lineA = hexAlpha(fg, Math.min(0.75, intensity * 0.7));
      const lineB = hexAlpha(accent, Math.min(0.65, intensity * 0.45));
      return {
        image: [
          `repeating-linear-gradient(45deg, ${lineA} 0px, ${lineA} 1px, transparent 1px, transparent 18px)`,
          `repeating-linear-gradient(-45deg, ${lineB} 0px, ${lineB} 1px, transparent 1px, transparent 18px)`,
        ].join(', '),
        size: 'auto',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'scanlines': {
      const scan = hexAlpha(accent, Math.min(0.8, intensity * 0.8));
      return {
        image: `repeating-linear-gradient(0deg, ${scan} 0px, ${scan} 1px, transparent 1px, transparent 5px)`,
        size: 'auto',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'isometric': {
      const iso = hexAlpha(accent, Math.min(0.8, intensity * 0.75));
      return {
        image: [
          `repeating-linear-gradient(30deg, ${iso} 0px, ${iso} 1px, transparent 1px, transparent 28px)`,
          `repeating-linear-gradient(150deg, ${iso} 0px, ${iso} 1px, transparent 1px, transparent 28px)`,
        ].join(', '),
        size: 'auto',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'radial-glow': {
      const glowAlpha = Math.max(0.12, Math.min(0.85, intensity * 1.65));
      const glowA = hexAlpha(secondary, glowAlpha);
      const glowB = hexAlpha(accent, glowAlpha * 0.55);
      return {
        image: [
          `radial-gradient(ellipse 75% 55% at 15% 8%, ${glowA} 0%, transparent 70%)`,
          `radial-gradient(ellipse 65% 50% at 88% 92%, ${glowB} 0%, transparent 72%)`,
        ].join(', '),
        size: '100% 100%',
        position: '0 0',
        repeat: 'no-repeat',
        attachment: 'fixed',
      };
    }

    case 'linear-gradient': {
      return {
        image: `linear-gradient(${angle}deg, ${baseBg} 0%, ${secondary} 100%)`,
        size: '100% 100%',
        position: '0 0',
        repeat: 'no-repeat',
        attachment: 'fixed',
      };
    }

    case 'noise': {
      return {
        image: buildNoiseDataUri(isDark, Math.min(0.45, intensity * 1.1)),
        size: '180px 180px',
        position: '0 0',
        repeat: 'repeat',
        attachment: 'scroll',
      };
    }

    case 'image': {
      const safeUrl = sanitizeCssUrl(theme.bgImageUrl || '');
      if (!safeUrl) {
        return {
          image: 'none',
          size: 'auto',
          position: '0 0',
          repeat: 'repeat',
          attachment: 'scroll',
        };
      }
      // bgPatternOpacity controls image visibility (e.g. 0.35 = 35% image, 65% baseBg veil)
      const visibility =
        typeof theme.bgPatternOpacity === 'number'
          ? Math.max(0.08, Math.min(1, theme.bgPatternOpacity))
          : 0.35;
      const veilAlpha = Number((1 - visibility).toFixed(2));
      const veil = hexAlpha(baseBg, veilAlpha);
      const fit = theme.bgImageFit || 'cover';
      const layers =
        veilAlpha > 0
          ? `linear-gradient(${veil}, ${veil}), url("${safeUrl}")`
          : `url("${safeUrl}")`;

      if (fit === 'tile') {
        return {
          image: layers,
          size: veilAlpha > 0 ? 'auto, auto' : 'auto',
          position: '0 0',
          repeat: 'repeat',
          attachment: 'scroll',
        };
      }
      if (fit === 'contain') {
        return {
          image: layers,
          size: veilAlpha > 0 ? '100% 100%, contain' : 'contain',
          position: 'center center',
          repeat: 'no-repeat',
          attachment: 'fixed',
        };
      }
      return {
        image: layers,
        size: veilAlpha > 0 ? '100% 100%, cover' : 'cover',
        position: 'center center',
        repeat: 'no-repeat',
        attachment: 'fixed',
      };
    }
  }
}

/** Computes the full map of CSS custom properties for a `CustomTheme` from its core colors and background settings. */
export function buildCustomThemeCssVars(theme: CustomTheme): Record<string, string> {
  const { colors, polarity, radius, gridPattern } = theme;
  const isDark = polarity === 'dark';

  const bgSubtle = mixHex(colors.bgElevated, colors.fg, isDark ? 0.06 : 0.055);
  const fgFaint = mixHex(colors.fgMuted, colors.bg, 0.34);
  const borderStrong = mixHex(colors.border, colors.fg, isDark ? 0.24 : 0.22);
  const accentFg = getContrastingInk(colors.accent);
  const accentSoft = hexAlpha(colors.accent, isDark ? 0.16 : 0.11);

  const gridDot =
    gridPattern === 'dots' ? hexAlpha(colors.fg, isDark ? 0.14 : 0.11) : 'transparent';
  const gridLine =
    gridPattern === 'grid' ? hexAlpha(colors.accent, isDark ? 0.1 : 0.09) : 'transparent';

  const bgLayer = buildBackgroundLayerVars(theme);

  return {
    '--bg': normalizeHex(colors.bg),
    '--bg-elevated': normalizeHex(colors.bgElevated),
    '--bg-subtle': bgSubtle,
    '--fg': normalizeHex(colors.fg),
    '--fg-muted': normalizeHex(colors.fgMuted),
    '--fg-faint': fgFaint,
    '--border': normalizeHex(colors.border),
    '--border-strong': borderStrong,
    '--accent': normalizeHex(colors.accent),
    '--accent-fg': accentFg,
    '--accent-soft': accentSoft,
    '--danger': isDark ? '#f87171' : '#dc2626',
    '--danger-soft': isDark ? 'rgba(248, 113, 113, 0.14)' : 'rgba(220, 38, 38, 0.1)',
    '--success': isDark ? '#34d399' : '#059669',
    '--warning': isDark ? '#fbbf24' : '#d97706',
    '--grid-dot': gridDot,
    '--grid-line': gridLine,
    '--bg-image': bgLayer.image,
    '--bg-size': bgLayer.size,
    '--bg-position': bgLayer.position,
    '--bg-repeat': bgLayer.repeat,
    '--bg-attachment': bgLayer.attachment,
    '--radius': radius,
    '--border-w': radius === '0px' ? '1.5px' : '1px',
    '--shadow-drawer': isDark
      ? '0 24px 60px rgba(0, 0, 0, 0.7)'
      : '0 24px 60px rgba(20, 20, 19, 0.18)',
  };
}

/** Applies a custom theme's derived CSS custom properties directly onto `document.documentElement`. */
export function applyCustomThemeToRoot(theme: CustomTheme): Record<string, string> {
  const root = document.documentElement;
  const vars = buildCustomThemeCssVars(theme);
  root.style.colorScheme = theme.polarity;
  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }
  return vars;
}

/** Removes inline custom theme variables from `<html>` so built-in `[data-theme]` stylesheets take over. */
export function clearCustomThemeFromRoot(): void {
  const root = document.documentElement;
  root.style.removeProperty('color-scheme');
  for (const key of CUSTOM_CSS_VAR_KEYS) {
    root.style.removeProperty(key);
  }
}

/** Loads a visitor's locally customized color theme from `localStorage`, if present. */
export function loadLocalCustomTheme(): CustomTheme | null {
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOM_THEME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomTheme;
    if (parsed && parsed.colors && parsed.colors.bg && parsed.colors.accent) {
      return { ...parsed, id: LOCAL_CUSTOM_THEME_ID };
    }
  } catch {
    // ignore malformed local storage
  }
  return null;
}

/** Saves or clears a visitor's local custom color theme in `localStorage`. */
export function saveLocalCustomTheme(theme: CustomTheme | null): void {
  try {
    if (!theme) {
      localStorage.removeItem(LOCAL_CUSTOM_THEME_KEY);
    } else {
      localStorage.setItem(
        LOCAL_CUSTOM_THEME_KEY,
        JSON.stringify({ ...theme, id: LOCAL_CUSTOM_THEME_ID })
      );
    }
  } catch {
    // ignore quota errors
  }
}
