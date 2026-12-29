import type {
  BackgroundAnimation,
  BackgroundBlendMode,
  BackgroundOverlay,
  BackgroundPattern,
  BackgroundScrollMode,
  BuiltInThemeId,
  CustomTheme,
  CustomThemeColors,
  ThemeId,
} from '../types/portfolio';
import {
  buildSharpProceduralPreviewDataUri,
  type SharpProceduralPattern,
} from './proceduralVectorBg';

export type BackgroundPatternGroup =
  | 'Technical & Grids'
  | 'Op-Art & Electronic'
  | 'Procedural Noise'
  | 'Gradients & Light'
  | 'Custom & Clean';

export interface BackgroundPatternOption {
  id: BackgroundPattern;
  label: string;
  hint: string;
  group: BackgroundPatternGroup;
  tiling: boolean;
}

export const BACKGROUND_PATTERN_GROUPS: BackgroundPatternGroup[] = [
  'Technical & Grids',
  'Op-Art & Electronic',
  'Procedural Noise',
  'Gradients & Light',
  'Custom & Clean',
];

export const BACKGROUND_PATTERN_OPTIONS: BackgroundPatternOption[] = [
  // Technical & Grids
  { id: 'dots', label: 'Technical Dots', hint: 'Fine dot matrix', group: 'Technical & Grids', tiling: true },
  { id: 'grid', label: 'Drafting Grid', hint: 'Clean square grid', group: 'Technical & Grids', tiling: true },
  { id: 'blueprint', label: 'Blueprint Double', hint: 'Major + minor lines', group: 'Technical & Grids', tiling: true },
  { id: 'crosshairs', label: 'Registration +', hint: 'Editorial crop marks', group: 'Technical & Grids', tiling: true },
  { id: 'isometric', label: 'Isometric Mesh', hint: '30° / 150° lattice', group: 'Technical & Grids', tiling: true },
  { id: 'hex', label: 'Honeycomb Hex', hint: 'Seamless hex grid', group: 'Technical & Grids', tiling: true },

  // Op-Art & Electronic
  { id: 'crosshatch', label: 'Diagonal Hatch', hint: '45° drafting hatch', group: 'Op-Art & Electronic', tiling: true },
  { id: 'scanlines', label: 'CRT Scanlines', hint: 'Oscilloscope lines', group: 'Op-Art & Electronic', tiling: true },
  { id: 'sonar', label: 'Sonar Rings', hint: 'Concentric ripples', group: 'Op-Art & Electronic', tiling: false },
  { id: 'moire', label: 'Moiré Field', hint: 'Dual optical grating', group: 'Op-Art & Electronic', tiling: false },
  { id: 'waves', label: 'Sine Harmonics', hint: 'Seamless sine waves', group: 'Op-Art & Electronic', tiling: true },
  { id: 'circuit', label: 'PCB Traces', hint: 'Seamless PCB pathways', group: 'Op-Art & Electronic', tiling: true },
  { id: 'topo', label: 'Vector Topo', hint: 'Seamless contour curves', group: 'Op-Art & Electronic', tiling: true },
  { id: 'chevron', label: 'Chevron Weave', hint: 'Brutalist zig-zag', group: 'Op-Art & Electronic', tiling: true },

  // Procedural Noise — Sharp Non-Repeating Vector Geometry + Smooth Perlin SVG Filters
  { id: 'noise-pcb', label: 'Procedural PCB', hint: 'Sharp non-repeating circuitry', group: 'Procedural Noise', tiling: false },
  { id: 'noise-contour-sharp', label: 'Sharp Topo Mesh', hint: 'Polygonal Marching Squares', group: 'Procedural Noise', tiling: false },
  { id: 'noise-shards', label: 'Crystal Mesh', hint: 'Shattered Voronoi facets', group: 'Procedural Noise', tiling: false },
  { id: 'noise-maze', label: 'Angular Labyrinth', hint: 'Sharp 45°/90° noise paths', group: 'Procedural Noise', tiling: false },
  { id: 'noise-glitch', label: 'Sample & Hold', hint: 'Stepped signal glitch traces', group: 'Procedural Noise', tiling: false },
  { id: 'noise-topo', label: 'Perlin Contours', hint: 'Endless smooth noise lines', group: 'Procedural Noise', tiling: false },
  { id: 'noise-flow', label: 'Perlin Flow Lines', hint: 'Warped continuous strands', group: 'Procedural Noise', tiling: false },
  { id: 'perlin', label: 'Perlin Clouds', hint: 'Smooth fractal Perlin field', group: 'Procedural Noise', tiling: false },
  { id: 'turbulence', label: 'Turbulence Caustics', hint: 'Sharp folded noise ridges', group: 'Procedural Noise', tiling: false },
  { id: 'noise-cellular', label: 'Perlin Islands', hint: 'Threshold ink contours', group: 'Procedural Noise', tiling: false },
  { id: 'noise', label: 'Film Grain', hint: 'Crisp theme-tinted grain', group: 'Procedural Noise', tiling: false },
  { id: 'brushed', label: 'Brushed Metal', hint: 'Anisotropic directional noise', group: 'Procedural Noise', tiling: false },

  // Gradients & Light
  { id: 'radial-glow', label: 'Ambient Glow', hint: 'Dual soft spotlight', group: 'Gradients & Light', tiling: false },
  { id: 'aurora', label: 'Aurora Mesh', hint: '4-point color mesh', group: 'Gradients & Light', tiling: false },
  { id: 'linear-gradient', label: 'Studio Gradient', hint: 'Directional 2-tone', group: 'Gradients & Light', tiling: false },
  { id: 'conic-rays', label: 'Conic Radar', hint: 'Angular sweep rays', group: 'Gradients & Light', tiling: false },

  // Custom & Clean
  { id: 'image', label: 'Custom Image', hint: 'Uploaded or library', group: 'Custom & Clean', tiling: false },
  { id: 'none', label: 'Solid Clean', hint: 'Flat color canvas', group: 'Custom & Clean', tiling: false },
];

export const BACKGROUND_OVERLAY_OPTIONS: { id: BackgroundOverlay; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'dots', label: 'Micro Dots' },
  { id: 'grid', label: 'Fine Grid' },
  { id: 'scanlines', label: 'CRT Scanlines' },
  { id: 'noise', label: 'Film Grain' },
];

export const BACKGROUND_BLEND_OPTIONS: { id: BackgroundBlendMode; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'multiply', label: 'Multiply' },
  { id: 'screen', label: 'Screen' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'soft-light', label: 'Soft Light' },
  { id: 'difference', label: 'Difference' },
  { id: 'exclusion', label: 'Exclusion' },
  { id: 'color-dodge', label: 'Color Dodge' },
];

export const BACKGROUND_SCROLL_OPTIONS: {
  id: BackgroundScrollMode;
  label: string;
  hint: string;
}[] = [
  { id: 'fixed', label: 'Fixed (Pinned)', hint: 'Stays locked while page glides over it' },
  { id: 'scroll', label: 'Scroll (1:1)', hint: 'Moves at exact page scroll speed' },
  { id: 'parallax', label: 'Parallax', hint: 'Moves slower (or reverse) vs. page scroll' },
];

export const BACKGROUND_ANIMATION_OPTIONS: {
  id: BackgroundAnimation;
  label: string;
  hint: string;
}[] = [
  { id: 'none', label: 'Static (Off)', hint: 'Zero continuous animation' },
  { id: 'drift', label: 'Slow Drift', hint: 'Gentle gliding pattern drift' },
  { id: 'pulse', label: 'Ambient Breathe', hint: 'Soft luminance/opacity pulse' },
  { id: 'orbit', label: 'Slow Orbit', hint: 'Subtle circular parallax sway' },
  { id: 'hue', label: 'Chromatic Cycle', hint: 'Continuous slow hue shift' },
];

export type ColorMode = 'dark' | 'light';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  polarity: ColorMode;
  description: string;
  swatches: [string, string, string]; // [bg, fg, accent]
  builtIn: boolean;
  radius: '0px' | '3px' | '8px';
  gridPattern: BackgroundPattern;
  colors: CustomThemeColors;
  altColors?: CustomThemeColors;
}

export const THEME_STORAGE_KEY = 'portfolio_theme';
export const THEME_MODE_STORAGE_KEY = 'portfolio_theme_mode';
export const THEME_VARS_STORAGE_KEY = 'portfolio_theme_vars';
export const THEME_CUSTOM_CSS_STORAGE_KEY = 'portfolio_theme_custom_css';
export const LAST_DARK_THEME_KEY = 'portfolio_last_dark_theme';
export const LOCAL_CUSTOM_THEME_KEY = 'portfolio_local_custom_theme';
export const LOCAL_CUSTOM_THEME_ID = 'local-custom';
export const CUSTOM_CSS_STYLE_TAG_ID = 'portfolio-theme-custom-css';

export const BUILT_IN_THEMES: ThemeDefinition[] = [
  {
    id: 'studio-dark',
    name: 'Studio',
    polarity: 'dark',
    description: 'Studio charcoal / alabaster & cyan',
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
    altColors: {
      bg: '#f3f6fb',
      bgElevated: '#ffffff',
      fg: '#0f172a',
      fgMuted: '#475569',
      accent: '#0284c7',
      border: '#cbd5e1',
    },
  },
  {
    id: 'gallery-light',
    name: 'Gallery',
    polarity: 'light',
    description: 'Archival paper / obsidian & vermilion',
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
    altColors: {
      bg: '#13110f',
      bgElevated: '#1c1916',
      fg: '#f5f0e8',
      fgMuted: '#b8aea1',
      accent: '#f97316',
      border: '#322c26',
    },
  },
  {
    id: 'synth-amber',
    name: 'Synth Amber',
    polarity: 'dark',
    description: 'Oscilloscope charcoal / parchment & amber',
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
    altColors: {
      bg: '#f8f4eb',
      bgElevated: '#ffffff',
      fg: '#21180a',
      fgMuted: '#5c492c',
      accent: '#b45309',
      border: '#ddd0b7',
    },
  },
  {
    id: 'blueprint-cyan',
    name: 'Blueprint Cyan',
    polarity: 'dark',
    description: 'Drafting navy / cyanotype paper & cyan',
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
    altColors: {
      bg: '#eef6fc',
      bgElevated: '#ffffff',
      fg: '#0a2240',
      fgMuted: '#31547b',
      accent: '#0369a1',
      border: '#bdd7ee',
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
    altColors: {
      bg: '#000000',
      bgElevated: '#0a0a0a',
      fg: '#ffffff',
      fgMuted: '#d4d4d4',
      accent: '#ffffff',
      border: '#ffffff',
    },
  },
];

// Keep backwards-compatible alias
export const THEMES = BUILT_IN_THEMES;

/** Checks whether a theme ID matches one of the 5 built-in CSS presets. */
export function isBuiltInThemeId(id: string | null | undefined): id is BuiltInThemeId {
  return BUILT_IN_THEMES.some((t) => t.id === id);
}

export type ProceduralNoisePattern =
  | SharpProceduralPattern
  | 'noise-topo'
  | 'noise-flow'
  | 'perlin'
  | 'turbulence'
  | 'noise-cellular'
  | 'noise'
  | 'brushed';

const SHARP_PROCEDURAL_SET = new Set<string>([
  'noise-pcb',
  'noise-contour-sharp',
  'noise-shards',
  'noise-maze',
  'noise-glitch',
]);

const PROCEDURAL_NOISE_SET = new Set<string>([
  ...SHARP_PROCEDURAL_SET,
  'noise-topo',
  'noise-flow',
  'perlin',
  'turbulence',
  'noise-cellular',
  'noise',
  'brushed',
]);

/** Returns true when a background pattern uses the deterministic sharp pure-vector procedural generator. */
export function isSharpProceduralPattern(
  pattern: string | null | undefined
): pattern is SharpProceduralPattern {
  return Boolean(pattern && SHARP_PROCEDURAL_SET.has(pattern));
}

/** Returns true when a background pattern is rendered by the live full-viewport non-repeating SVG procedural engine. */
export function isProceduralNoisePattern(
  pattern: string | null | undefined
): pattern is ProceduralNoisePattern {
  return Boolean(pattern && PROCEDURAL_NOISE_SET.has(pattern));
}

/** Reports whether a background pattern tiles infinitely (ideal for continuous scroll/parallax shifting). */
export function isTilingBackground(pattern: BackgroundPattern, imageFit?: string): boolean {
  if (pattern === 'image') return imageFit === 'tile';
  if (isProceduralNoisePattern(pattern)) return false;
  return BACKGROUND_PATTERN_OPTIONS.find((o) => o.id === pattern)?.tiling ?? false;
}

/** Converts a stored `CustomTheme` record into a UI `ThemeDefinition` with swatches for its default polarity. */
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
    altColors: theme.altColors,
  };
}

/** Returns `[bg, fg, accent]` swatches for a `ThemeDefinition` under the requested `dark` or `light` color mode. */
export function getThemeDefinitionSwatches(
  def: ThemeDefinition,
  mode: ColorMode
): [string, string, string] {
  if (mode === def.polarity) {
    return [def.colors.bg, def.colors.fg, def.colors.accent];
  }
  const c = def.altColors ?? deriveOppositeColors(def.colors, mode);
  return [c.bg, c.fg, c.accent];
}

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

/** Converts a hex color into normalized `[r, g, b]` floats in `0..1` for SVG `<feColorMatrix>`. */
export function hexToNormRgb(hex: string): [string, string, string] {
  const [r, g, b] = hexToRgb(hex);
  return [(r / 255).toFixed(4), (g / 255).toFixed(4), (b / 255).toFixed(4)];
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
  const a = Math.max(0, Math.min(1, Number(alpha.toFixed(3))));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/** Computes WCAG 2.1 relative luminance (`0..1`) for a hex color. */
function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Computes WCAG 2.1 contrast ratio (`1..21`) between two hex colors. */
function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Picks high-contrast dark (`#0a0a0a`) or white (`#ffffff`) ink based on WCAG relative luminance. */
export function getContrastingInk(hex: string): '#0a0a0a' | '#ffffff' {
  return getRelativeLuminance(hex) > 0.42 ? '#0a0a0a' : '#ffffff';
}

/** Converts a hex color into `[hue (0..360), sat (0..100), light (0..100)]` HSL components. */
function hexToHsl(hex: string): [number, number, number] {
  const [r8, g8, b8] = hexToRgb(hex);
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (d > 0.0001) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return [h, s * 100, l * 100];
}

/** Converts `[hue (0..360), sat (0..100), light (0..100)]` HSL values into a `#rrggbb` hex string. */
function hslToHex(h: number, sPct: number, lPct: number): string {
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hp < 1) [r1, g1, b1] = [c, x, 0];
  else if (hp < 2) [r1, g1, b1] = [x, c, 0];
  else if (hp < 3) [r1, g1, b1] = [0, c, x];
  else if (hp < 4) [r1, g1, b1] = [0, x, c];
  else if (hp < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const m = l - c / 2;
  return rgbToHex((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255);
}

/**
 * Derives an opposite-polarity accent or pattern color preserving exact hue & richness
 * while stepping HSL lightness until WCAG AA contrast (`>= 4.5:1`) is achieved against the target surface.
 */
export function deriveOppositeAccent(hex: string, targetMode: ColorMode): string {
  const [h, s, l] = hexToHsl(hex);
  if (s < 8) {
    // Monochrome accents (e.g. Brutalist black/white) flip cleanly
    return targetMode === 'light' ? '#111111' : '#f5f5f5';
  }
  const sat = Math.min(95, s);
  const refSurface = targetMode === 'light' ? '#ffffff' : '#141414';
  let nextL =
    targetMode === 'light'
      ? l > 48
        ? Math.max(32, Math.min(46, 94 - l * 0.9))
        : Math.min(46, Math.max(28, l))
      : l < 52
        ? Math.max(54, Math.min(68, 102 - l * 0.9))
        : Math.min(70, Math.max(54, l));

  let candidate = hslToHex(h, sat, nextL);
  // Step lightness until high-luminance hues (cyan, yellow, lime) or deep indigo hit >= 4.5:1 contrast
  for (let step = 0; step < 12 && getContrastRatio(candidate, refSurface) < 4.5; step += 1) {
    nextL = targetMode === 'light' ? Math.max(18, nextL - 3) : Math.min(82, nextL + 3);
    candidate = hslToHex(h, sat, nextL);
  }
  return candidate;
}

/**
 * Auto-derives a balanced Light or Dark 6-color palette from its opposite counterpart using
 * hue-preserving HSL lightness mirroring with guaranteed WCAG text & border contrast.
 */
export function deriveOppositeColors(
  source: CustomThemeColors,
  targetMode: ColorMode
): CustomThemeColors {
  const [bgH, bgS, bgL] = hexToHsl(source.bg);
  const [fgH, fgS] = hexToHsl(source.fg);
  const [, borderS, borderL] = hexToHsl(source.border);
  const isBrutalistBorder = borderS < 8 && (borderL < 8 || borderL > 92);

  if (targetMode === 'light') {
    const lightBgS = bgS < 6 ? 0 : Math.min(22, bgS * 0.45);
    const lightBgL = Math.max(94, Math.min(98, 99 - bgL * 0.2));
    const bg = hslToHex(bgH, lightBgS, lightBgL);
    const bgElevated = lightBgS > 8 ? hslToHex(bgH, lightBgS * 0.35, 99.5) : '#ffffff';
    const fg = hslToHex(fgH, Math.min(14, fgS * 0.45), 10);
    const fgMuted = hslToHex(fgH, Math.min(16, fgS * 0.5), 36);
    const accent = deriveOppositeAccent(source.accent, 'light');
    const border = isBrutalistBorder ? '#000000' : mixHex(bgElevated, fg, 0.16);
    return { bg, bgElevated, fg, fgMuted, accent, border };
  }

  const darkBgS = bgS < 6 ? 0 : Math.min(28, bgS * 0.58);
  const darkBgL = Math.max(5.5, Math.min(10, 100 - bgL > 12 ? 9 : 7));
  const bg = hslToHex(bgH, darkBgS, darkBgL);
  const bgElevated = hslToHex(bgH, Math.min(30, darkBgS * 1.05), darkBgL + 4.2);
  const fg = hslToHex(fgH, Math.min(14, fgS * 0.45), 95);
  const fgMuted = hslToHex(fgH, Math.min(18, fgS * 0.55), 65);
  const accent = deriveOppositeAccent(source.accent, 'dark');
  const border = isBrutalistBorder ? '#ffffff' : mixHex(bgElevated, fg, 0.15);
  return { bg, bgElevated, fg, fgMuted, accent, border };
}

/** Auto-adjusts background pattern/noise intensity slightly when mirroring between Dark and Light modes. */
export function deriveOppositePatternOpacity(
  sourceOpacity: number | undefined,
  pattern: BackgroundPattern,
  targetMode: ColorMode
): number {
  if (pattern === 'image') {
    return typeof sourceOpacity === 'number' ? sourceOpacity : 0.35;
  }
  const base = typeof sourceOpacity === 'number' ? sourceOpacity : targetMode === 'light' ? 0.22 : 0.18;
  const scaled = targetMode === 'light' ? base * 0.86 : base * 1.12;
  return Number(Math.max(0.06, Math.min(0.92, scaled)).toFixed(2));
}

/**
 * Resolves a `CustomTheme` into a concrete single-polarity `CustomTheme` snapshot for `targetMode` (`dark` or `light`),
 * honoring manual opposite-mode overrides (`altColors`, `altBgSecondary`, `altBgPatternOpacity`) or auto-deriving them.
 */
export function resolveCustomThemeForMode(theme: CustomTheme, targetMode: ColorMode): CustomTheme {
  if (targetMode === theme.polarity) {
    return theme;
  }
  const resolvedColors = theme.altColors ?? deriveOppositeColors(theme.colors, targetMode);
  const resolvedSecondary =
    theme.altBgSecondary ??
    (theme.bgSecondary ? deriveOppositeAccent(theme.bgSecondary, targetMode) : undefined);
  const resolvedOpacity =
    typeof theme.altBgPatternOpacity === 'number'
      ? theme.altBgPatternOpacity
      : deriveOppositePatternOpacity(theme.bgPatternOpacity, theme.gridPattern, targetMode);

  return {
    ...theme,
    polarity: targetMode,
    colors: resolvedColors,
    bgSecondary: resolvedSecondary,
    bgPatternOpacity: resolvedOpacity,
  };
}

export const CUSTOM_CSS_VAR_KEYS = [
  '--bg',
  '--bg-elevated',
  '--bg-subtle',
  '--card-bg',
  '--card-blur',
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
  '--bg-pos-x',
  '--bg-pos-y',
  '--bg-repeat',
  '--bg-blend',
  '--bg-filter',
  '--bg-anim-duration',
  '--radius',
  '--border-w',
  '--shadow-drawer',
] as const;

/** Sanitizes a URL for safe embedding inside a CSS `url("...")` background declaration. */
function sanitizeCssUrl(raw: string): string {
  return raw.trim().replace(/["'\\()\r\n]/g, '');
}

/** Strips unsafe constructs (`@import`, `javascript:`, `expression()`, `</style>`) from user-authored custom CSS. */
export function sanitizeCustomCss(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .slice(0, 12000)
    .replace(/<\/style/gi, '')
    .replace(/@import\b[^;\n]*;?/gi, '/* @import disabled */')
    .replace(/javascript\s*:/gi, '')
    .replace(/expression\s*\(/gi, '/* blocked */(')
    .trim();
}

/** Encodes a compact inline SVG string into a CSS `url("data:image/svg+xml,...")` value. */
function svgToCssDataUri(svg: string): string {
  const encoded = encodeURIComponent(svg.replace(/\s+/g, ' ').trim());
  return `url("data:image/svg+xml,${encoded}")`;
}

/** Builds a theme-colored SVG `<feColorMatrix>` string mapping noise luminance into RGB `(hex)` with alpha scaling. */
export function buildTintMatrix(hex: string, alphaGain: number, alphaBias = 0): string {
  const [r, g, b] = hexToNormRgb(hex);
  const w = (alphaGain / 3).toFixed(4);
  const bias = alphaBias.toFixed(4);
  return `0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${w} ${w} ${w} 0 ${bias}`;
}

/**
 * Generates a native-resolution theme-colored SVG procedural noise tile (`film grain`, `perlin`, `turbulence`, or `brushed`).
 * Adjusts `baseFrequency` inversely with `scale` so zooming up to 1000% stays razor-sharp instead of blurring a small bitmap.
 */
function buildProceduralNoiseSvg(opts: {
  tileSize: number;
  type: 'fractalNoise' | 'turbulence';
  freqX: number;
  freqY: number;
  octaves: number;
  seed: number;
  colorHex: string;
  alphaGain: number;
  alphaBias?: number;
  transferAlphaTable?: string;
  transferDiscrete?: boolean;
}): string {
  const {
    tileSize,
    type,
    freqX,
    freqY,
    octaves,
    seed,
    colorHex,
    alphaGain,
    alphaBias = 0,
    transferAlphaTable,
    transferDiscrete = false,
  } = opts;
  const fx = Math.max(0.0006, Math.min(1.8, freqX)).toFixed(5);
  const fy = Math.max(0.0006, Math.min(1.8, freqY)).toFixed(5);
  const matrix = buildTintMatrix(colorHex, alphaGain, alphaBias);

  const transferBlock = transferAlphaTable
    ? `<feComponentTransfer color-interpolation-filters="sRGB"><feFuncA type="${
        transferDiscrete ? 'discrete' : 'table'
      }" tableValues="${transferAlphaTable}"/></feComponentTransfer>`
    : '';

  return svgToCssDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize}" height="${tileSize}" viewBox="0 0 ${tileSize} ${tileSize}">` +
      `<filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="${type}" baseFrequency="${fx} ${fy}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>` +
      `<feColorMatrix type="matrix" values="${matrix}"/>` +
      transferBlock +
      `</filter>` +
      `<rect width="${tileSize}" height="${tileSize}" filter="url(#f)"/>` +
      `</svg>`
  );
}

/**
 * Builds an anti-aliased `<feComponentTransfer>` alpha lookup table that turns smooth 1-octave Perlin
 * elevation values into razor-clean, unbroken topographic iso-contour lines whose thickness follows `stroke`.
 */
export function buildPerlinContourTable(bands: number, stroke: number, opacity: number): string {
  const samples = 160;
  const peakAlpha = Math.max(0.12, Math.min(1, opacity));
  const halfWidth = Math.max(0.005, Math.min(0.026, 0.0065 * stroke));
  const feather = halfWidth * 0.45;
  const centers: number[] = [];
  const start = 0.2;
  const end = 0.8;
  for (let i = 0; i < bands; i += 1) {
    const t = bands === 1 ? 0.5 : i / (bands - 1);
    centers.push(start + t * (end - start));
  }

  const values: string[] = [];
  for (let i = 0; i < samples; i += 1) {
    const x = i / (samples - 1);
    let minDist = 1;
    for (const c of centers) {
      const d = Math.abs(x - c);
      if (d < minDist) minDist = d;
    }
    if (minDist <= halfWidth) {
      values.push(peakAlpha.toFixed(3));
    } else if (minDist <= halfWidth + feather) {
      const falloff = 1 - (minDist - halfWidth) / feather;
      values.push((peakAlpha * falloff).toFixed(3));
    } else {
      values.push('0');
    }
  }
  return values.join(' ');
}

/**
 * Generates endless, seamless horizontal/angled flow lines warped continuously by stitched Perlin noise.
 * Locks the X displacement channel to neutral `0.5` so every line connects 100% seamlessly at `x=0` and `x=tile`.
 */
function buildPerlinFlowLinesSvg(opts: {
  tileSize: number;
  scale: number;
  stroke: number;
  colorHex: string;
  opacity: number;
  angle: number;
}): string {
  const { tileSize, scale, stroke, colorHex, opacity, angle } = opts;
  const lineSpacing = Math.max(10, Math.min(72, Math.round(24 * Math.pow(scale, 0.55))));
  const lineCount = Math.max(4, Math.round(tileSize / lineSpacing));
  const exactStep = tileSize / lineCount;
  const col = hexAlpha(colorHex, Math.max(0.12, Math.min(1, opacity * 1.15)));

  const lines: string[] = [];
  for (let i = 0; i < lineCount; i += 1) {
    const y = Number((exactStep * (i + 0.5)).toFixed(2));
    lines.push(`M0 ${y}H${tileSize}`);
  }

  // Smooth Perlin frequency scales cleanly inversely with zoom (10%..1000%)
  const freq = Math.max(0.0012, Math.min(0.045, 0.0075 / Math.sqrt(scale))).toFixed(5);
  const dispScale = Math.round(Math.max(14, Math.min(115, 42 * Math.pow(scale, 0.35))));
  const rot = angle % 180 === 135 ? 0 : angle;
  const transformAttr = rot !== 0 ? ` transform="rotate(${rot} ${tileSize / 2} ${tileSize / 2})"` : '';

  return svgToCssDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize}" height="${tileSize}" viewBox="0 0 ${tileSize} ${tileSize}">` +
      `<filter id="fl" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="11" stitchTiles="stitch" result="n"/>` +
      `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5 0 1 0 0 0 0 0 0 0 0.5 0 0 0 0 1" result="ny"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="ny" scale="${dispScale}" xChannelSelector="R" yChannelSelector="G"/>` +
      `</filter>` +
      `<g filter="url(#fl)"${transformAttr}>` +
      `<path d="${lines.join('')}" fill="none" stroke="${col}" stroke-width="${stroke}"/>` +
      `</g>` +
      `</svg>`
  );
}

/** Builds an optional secondary texture overlay layer (`dots`, `grid`, `scanlines`, or theme-colored `noise`). */
function buildOverlayLayer(
  overlay: BackgroundOverlay | undefined,
  isDark: boolean,
  fg: string,
  accent: string
): { image: string; size: string; repeat: string } | null {
  if (!overlay || overlay === 'none') return null;
  switch (overlay) {
    case 'dots':
      return {
        image: `radial-gradient(circle at 1px 1px, ${hexAlpha(fg, isDark ? 0.16 : 0.13)} 1px, transparent 0)`,
        size: '20px 20px',
        repeat: 'repeat',
      };
    case 'grid': {
      const c = hexAlpha(accent, isDark ? 0.12 : 0.1);
      return {
        image: `linear-gradient(to right, ${c} 1px, transparent 1px), linear-gradient(to bottom, ${c} 1px, transparent 1px)`,
        size: '36px 36px, 36px 36px',
        repeat: 'repeat, repeat',
      };
    }
    case 'scanlines': {
      const c = hexAlpha(isDark ? '#000000' : fg, isDark ? 0.28 : 0.08);
      return {
        image: `repeating-linear-gradient(0deg, ${c} 0px, ${c} 1px, transparent 1px, transparent 4px)`,
        size: '100% 4px',
        repeat: 'repeat',
      };
    }
    case 'noise':
      return {
        image: buildProceduralNoiseSvg({
          tileSize: 320,
          type: 'fractalNoise',
          freqX: 0.72,
          freqY: 0.72,
          octaves: 2,
          seed: 3,
          colorHex: fg,
          alphaGain: isDark ? 0.22 : 0.16,
        }),
        size: '320px 320px',
        repeat: 'repeat',
      };
  }
}

/** Builds a CSS `filter` string from the theme's background blur/brightness/contrast/saturation/hue/invert controls. */
export function buildBackgroundFilterCss(
  theme: Pick<
    CustomTheme,
    'bgBlur' | 'bgBrightness' | 'bgContrast' | 'bgSaturate' | 'bgHueRotate' | 'bgInvert'
  >
): string {
  const parts: string[] = [];
  if (typeof theme.bgBlur === 'number' && theme.bgBlur > 0) {
    parts.push(`blur(${theme.bgBlur}px)`);
  }
  if (typeof theme.bgBrightness === 'number' && theme.bgBrightness !== 100) {
    parts.push(`brightness(${theme.bgBrightness}%)`);
  }
  if (typeof theme.bgContrast === 'number' && theme.bgContrast !== 100) {
    parts.push(`contrast(${theme.bgContrast}%)`);
  }
  if (typeof theme.bgSaturate === 'number' && theme.bgSaturate !== 100) {
    parts.push(`saturate(${theme.bgSaturate}%)`);
  }
  if (typeof theme.bgHueRotate === 'number' && theme.bgHueRotate !== 0) {
    parts.push(`hue-rotate(${theme.bgHueRotate}deg)`);
  }
  if (theme.bgInvert) {
    parts.push('invert(1)');
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

/**
 * Computes complete CSS background layer properties for all 27 studio patterns plus optional secondary overlay & blend mode.
 * Anchors all patterns cleanly around the 2D World Point `(bgPosX%, bgPosY%)` so scaling stays centered on that exact point.
 */
export function buildBackgroundLayerVars(
  theme: Pick<
    CustomTheme,
    | 'colors'
    | 'polarity'
    | 'gridPattern'
    | 'bgSecondary'
    | 'bgGradientAngle'
    | 'bgPatternOpacity'
    | 'bgScale'
    | 'bgLineWidth'
    | 'bgPosX'
    | 'bgPosY'
    | 'bgSeed'
    | 'bgImageUrl'
    | 'bgImageFit'
    | 'bgOverlay'
    | 'bgBlendMode'
  >,
  options?: { forLiveCanvas?: boolean }
): {
  image: string;
  size: string;
  position: string;
  posX: string;
  posY: string;
  repeat: string;
  blend: string;
} {
  const isDark = theme.polarity === 'dark';
  const baseBg = normalizeHex(theme.colors.bg);
  const accent = normalizeHex(theme.colors.accent);
  const fg = normalizeHex(theme.colors.fg);
  const secondary = theme.bgSecondary
    ? normalizeHex(theme.bgSecondary)
    : mixHex(baseBg, accent, isDark ? 0.28 : 0.16);
  const inkTone = theme.bgSecondary ? normalizeHex(theme.bgSecondary) : accent;

  const angle = typeof theme.bgGradientAngle === 'number' ? theme.bgGradientAngle : 135;
  const scale =
    typeof theme.bgScale === 'number' ? Math.max(0.05, Math.min(10, theme.bgScale)) : 1;
  const stroke =
    typeof theme.bgLineWidth === 'number' ? Math.max(0.5, Math.min(4, theme.bgLineWidth)) : 1;
  const posX = typeof theme.bgPosX === 'number' ? Math.max(0, Math.min(100, theme.bgPosX)) : 50;
  const posY = typeof theme.bgPosY === 'number' ? Math.max(0, Math.min(100, theme.bgPosY)) : 50;
  const intensity =
    typeof theme.bgPatternOpacity === 'number'
      ? Math.max(0.04, Math.min(1, theme.bgPatternOpacity))
      : isDark
        ? 0.22
        : 0.18;
  const blend = theme.bgBlendMode || 'normal';
  const isProceduralNoise = isProceduralNoisePattern(theme.gridPattern);

  // Keep native 1:1 SVG resolution while expanding tile size above 250% zoom for preview thumbnails.
  const proceduralNoiseTile =
    !isProceduralNoise || isSharpProceduralPattern(theme.gridPattern)
      ? 0
      : theme.gridPattern === 'noise' || theme.gridPattern === 'brushed'
        ? Math.min(960, Math.max(440, Math.round(440 * Math.max(1, scale / 3))))
        : Math.min(1024, Math.max(512, Math.round(512 * Math.max(1, scale / 2.5))));

  // For procedural SVG noises whose frequency-invariant origin is tile (0,0), offset by tile*(pos/100)
  // so the exact (posX%, posY%) screen coordinate stays fixed while zooming from 5% to 1000%.
  const posXStr =
    proceduralNoiseTile > 0
      ? `calc(${posX}% + ${Math.round((proceduralNoiseTile * posX) / 100)}px)`
      : `${posX}%`;
  const posYStr =
    proceduralNoiseTile > 0
      ? `calc(${posY}% + ${Math.round((proceduralNoiseTile * posY) / 100)}px)`
      : `${posY}%`;
  const worldPos = `${posXStr} ${posYStr}`;

  const seed = typeof theme.bgSeed === 'number' ? Math.max(1, Math.min(999, Math.round(theme.bgSeed))) : 7;

  // On the live page canvas, procedural SVG noise patterns are rendered directly by <SiteBackground />
  // as a full-viewport non-repeating <svg> (zero tiling at any screen or PDF size!).
  // Keep only the optional secondary CSS overlay in --bg-image for live canvas.
  if (options?.forLiveCanvas && isProceduralNoise) {
    const overlay = buildOverlayLayer(theme.bgOverlay, isDark, fg, accent);
    if (overlay) {
      return {
        ...overlay,
        position: `${posX}% ${posY}%`,
        posX: `${posX}%`,
        posY: `${posY}%`,
        blend,
      };
    }
    return {
      image: 'none',
      size: 'auto',
      position: `${posX}% ${posY}%`,
      posX: `${posX}%`,
      posY: `${posY}%`,
      repeat: 'repeat',
      blend,
    };
  }

  const px = (base: number) => `${Math.max(4, Math.round(base * scale))}px`;

  let baseLayer: { image: string; size: string; repeat: string };

  switch (theme.gridPattern) {
    case 'none':
      baseLayer = { image: 'none', size: 'auto', repeat: 'repeat' };
      break;

    case 'dots': {
      const dotColor = hexAlpha(theme.bgSecondary ? inkTone : fg, intensity);
      const r = Number((1.15 * stroke).toFixed(2));
      const step = px(24);
      baseLayer = {
        image: `radial-gradient(circle at center, ${dotColor} ${r}px, transparent ${Number((r + 0.35).toFixed(2))}px)`,
        size: `${step} ${step}`,
        repeat: 'repeat',
      };
      break;
    }

    case 'grid': {
      const lineColor = hexAlpha(inkTone, Math.min(0.92, intensity * 0.9));
      const step = px(40);
      baseLayer = {
        image: `linear-gradient(to right, ${lineColor} ${stroke}px, transparent ${stroke}px), linear-gradient(to bottom, ${lineColor} ${stroke}px, transparent ${stroke}px)`,
        size: `${step} ${step}, ${step} ${step}`,
        repeat: 'repeat, repeat',
      };
      break;
    }

    case 'blueprint': {
      const major = hexAlpha(inkTone, Math.min(0.92, intensity * 1.15));
      const minor = hexAlpha(inkTone, Math.min(0.65, intensity * 0.45));
      const big = px(80);
      const small = px(20);
      baseLayer = {
        image: [
          `linear-gradient(to right, ${major} ${stroke}px, transparent ${stroke}px)`,
          `linear-gradient(to bottom, ${major} ${stroke}px, transparent ${stroke}px)`,
          `linear-gradient(to right, ${minor} ${Math.max(0.5, stroke * 0.75)}px, transparent ${Math.max(0.5, stroke * 0.75)}px)`,
          `linear-gradient(to bottom, ${minor} ${Math.max(0.5, stroke * 0.75)}px, transparent ${Math.max(0.5, stroke * 0.75)}px)`,
        ].join(', '),
        size: `${big} ${big}, ${big} ${big}, ${small} ${small}, ${small} ${small}`,
        repeat: 'repeat, repeat, repeat, repeat',
      };
      break;
    }

    case 'crosshairs': {
      const col = hexAlpha(inkTone, Math.min(0.95, intensity * 1.15));
      const tile = Math.max(12, Math.round(48 * scale));
      const half = tile / 2;
      const arm = Math.max(2, Math.round(5 * Math.min(3, scale)));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}" viewBox="0 0 ${tile} ${tile}"><path d="M${half - arm} ${half}h${arm * 2}M${half} ${half - arm}v${arm * 2}" stroke="${col}" stroke-width="${stroke}" fill="none"/></svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'isometric': {
      const iso = hexAlpha(inkTone, Math.min(0.88, intensity * 0.85));
      const w = Math.max(16, Math.round(56 * scale));
      const h = Math.max(10, Math.round(32 * scale));
      // Seamless 30°/150° diamond isometric SVG tile anchored cleanly around world point
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 56 32">` +
        `<path d="M0 16L28 0L56 16L28 32Z" fill="none" stroke="${iso}" stroke-width="${stroke}"/>` +
        `</svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${w}px ${h}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'hex': {
      const col = hexAlpha(inkTone, Math.min(0.92, intensity * 0.92));
      const w = Math.max(16, Math.round(56 * scale));
      const h = Math.max(28, Math.round(96 * scale));
      // Mathematically seamless 1-stroke pointy-top honeycomb tile (x=0..56, y=0..96)
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 56 96">` +
        `<path d="M28 0V16L56 32M28 16L0 32V64L28 80V96M28 80L56 64" fill="none" stroke="${col}" stroke-width="${stroke}"/>` +
        `</svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${w}px ${h}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'crosshatch': {
      const lineA = hexAlpha(theme.bgSecondary ? inkTone : fg, Math.min(0.85, intensity * 0.8));
      const lineB = hexAlpha(accent, Math.min(0.75, intensity * 0.55));
      const tile = Math.max(10, Math.round(28 * scale));
      // Seamless diagonal X-hatch SVG tile that obeys world-point scaling cleanly
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}" viewBox="0 0 28 28">` +
        `<path d="M0 0L28 28" fill="none" stroke="${lineA}" stroke-width="${stroke}"/>` +
        `<path d="M28 0L0 28" fill="none" stroke="${lineB}" stroke-width="${stroke}"/>` +
        `</svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'scanlines': {
      const scan = hexAlpha(inkTone, Math.min(0.88, intensity * 0.85));
      const gap = Math.max(3, Math.round(6 * scale));
      const effectiveAngle = angle % 180 === 135 ? 0 : angle;
      if (effectiveAngle === 0 || effectiveAngle === 180) {
        baseLayer = {
          image: `linear-gradient(to bottom, ${scan} ${stroke}px, transparent ${stroke}px)`,
          size: `100% ${gap}px`,
          repeat: 'repeat',
        };
      } else if (effectiveAngle === 90 || effectiveAngle === 270) {
        baseLayer = {
          image: `linear-gradient(to right, ${scan} ${stroke}px, transparent ${stroke}px)`,
          size: `${gap}px 100%`,
          repeat: 'repeat',
        };
      } else {
        baseLayer = {
          image: `repeating-linear-gradient(${effectiveAngle}deg, ${scan} 0px, ${scan} ${stroke}px, transparent ${stroke}px, transparent ${gap}px)`,
          size: 'auto',
          repeat: 'repeat',
        };
      }
      break;
    }

    case 'sonar': {
      const ring = hexAlpha(inkTone, Math.min(0.92, intensity * 0.9));
      const step = Math.max(8, Math.round(36 * scale));
      baseLayer = {
        image: `repeating-radial-gradient(circle at ${posXStr} ${posYStr}, ${ring} 0px, ${ring} ${stroke}px, transparent ${stroke}px, transparent ${step}px)`,
        size: '100% 100%',
        repeat: 'no-repeat',
      };
      break;
    }

    case 'moire': {
      const colA = hexAlpha(inkTone, Math.min(0.88, intensity * 0.85));
      const colB = hexAlpha(fg, Math.min(0.72, intensity * 0.55));
      const stepA = Math.max(6, Math.round(22 * scale));
      const stepB = Math.max(7, Math.round(24 * scale));
      const offX = Math.max(0, Math.min(100, posX + 14));
      const offY = Math.max(0, Math.min(100, posY - 12));
      baseLayer = {
        image: [
          `repeating-radial-gradient(circle at ${posXStr} ${posYStr}, ${colA} 0px, ${colA} ${stroke}px, transparent ${stroke}px, transparent ${stepA}px)`,
          `repeating-radial-gradient(circle at ${offX}% ${offY}%, ${colB} 0px, ${colB} ${stroke}px, transparent ${stroke}px, transparent ${stepB}px)`,
        ].join(', '),
        size: '100% 100%, 100% 100%',
        repeat: 'no-repeat, no-repeat',
      };
      break;
    }

    case 'waves': {
      const colA = hexAlpha(inkTone, Math.min(0.92, intensity * 0.95));
      const colB = hexAlpha(fg, Math.min(0.65, intensity * 0.45));
      const w = Math.max(32, Math.round(120 * scale));
      const h = Math.max(16, Math.round(44 * scale));
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 120 44">` +
        `<path d="M0 22Q30 4 60 22T120 22" fill="none" stroke="${colA}" stroke-width="${stroke}"/>` +
        `<path d="M0 28Q30 12 60 28T120 28" fill="none" stroke="${colB}" stroke-width="${Math.max(0.5, stroke * 0.75)}"/>` +
        `</svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${w}px ${h}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'circuit': {
      const col = hexAlpha(inkTone, Math.min(0.95, intensity * 0.95));
      const s = Math.max(36, Math.round(120 * scale));
      // Mathematically torus-seamless PCB tile:
      // Left/Right crossings at y=20 and y=84; Top/Bottom crossings at x=40 and x=96
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 120 120">` +
        `<g fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M0 20H24L40 36H76L92 20H120"/>` +
        `<path d="M0 84H16L32 68H56L72 84H120"/>` +
        `<path d="M40 0V20L56 36"/>` +
        `<path d="M40 68V120"/>` +
        `<path d="M96 0V20"/>` +
        `<path d="M96 84V120"/>` +
        `<path d="M76 36V54H96"/>` +
        `<path d="M16 84V102H28"/>` +
        `<circle cx="24" cy="20" r="2.6" fill="${baseBg}"/>` +
        `<circle cx="76" cy="36" r="2.6" fill="${baseBg}"/>` +
        `<circle cx="32" cy="68" r="2.6" fill="${baseBg}"/>` +
        `<circle cx="72" cy="84" r="2.6" fill="${baseBg}"/>` +
        `<circle cx="96" cy="54" r="2.6" fill="${baseBg}"/>` +
        `<circle cx="28" cy="102" r="2.6" fill="${baseBg}"/>` +
        `</g></svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${s}px ${s}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'topo': {
      const col = hexAlpha(inkTone, Math.min(0.92, intensity * 0.9));
      const colSub = hexAlpha(inkTone, Math.min(0.65, intensity * 0.55));
      const s = Math.max(48, Math.round(240 * scale));
      // Mathematically periodic C1-continuous contours (exact same Y and exact same tangent slope at x=0 and x=240)
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 240 240">` +
        `<g fill="none" stroke="${col}" stroke-width="${stroke}">` +
        `<path d="M0 32C40 12 80 12 120 32S200 52 240 32"/>` +
        `<path d="M0 92C40 116 80 116 120 92S200 68 240 92"/>` +
        `<path d="M0 152C40 132 80 132 120 152S200 172 240 152"/>` +
        `<path d="M0 212C40 232 80 232 120 212S200 192 240 212"/>` +
        `</g>` +
        `<g fill="none" stroke="${colSub}" stroke-width="${Math.max(0.5, stroke * 0.85)}">` +
        `<ellipse cx="60" cy="62" rx="28" ry="11" transform="rotate(-8 60 62)"/>` +
        `<ellipse cx="60" cy="62" rx="14" ry="5" transform="rotate(-8 60 62)"/>` +
        `<ellipse cx="180" cy="182" rx="30" ry="12" transform="rotate(10 180 182)"/>` +
        `<ellipse cx="180" cy="182" rx="15" ry="6" transform="rotate(10 180 182)"/>` +
        `</g></svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${s}px ${s}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'chevron': {
      const col = hexAlpha(inkTone, Math.min(0.9, intensity * 0.88));
      const w = Math.max(14, Math.round(44 * scale));
      const h = Math.max(10, Math.round(24 * scale));
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 44 24">` +
        `<path d="M0 18L22 4L44 18" fill="none" stroke="${col}" stroke-width="${stroke}"/>` +
        `</svg>`;
      baseLayer = {
        image: svgToCssDataUri(svg),
        size: `${w}px ${h}px`,
        repeat: 'repeat',
      };
      break;
    }

    // --- SHARP PROCEDURAL VECTOR NOISE PREVIEWS (live full-viewport canvas renders directly in <SiteBackground />) ---
    case 'noise-pcb':
    case 'noise-contour-sharp':
    case 'noise-shards':
    case 'noise-maze':
    case 'noise-glitch': {
      baseLayer = {
        image: buildSharpProceduralPreviewDataUri({
          pattern: theme.gridPattern,
          width: 240,
          height: 120,
          scale: Math.max(0.35, Math.min(1.5, scale * 0.55)),
          stroke: Math.max(0.8, stroke),
          intensity: Math.max(0.35, intensity),
          posX,
          posY,
          seed,
          colorHex: inkTone,
          bgHex: baseBg,
        }),
        size: 'cover',
        repeat: 'no-repeat',
      };
      break;
    }

    // --- PROCEDURAL NOISE SUITE (used for miniature tiles & previews; live full-viewport canvas uses <SiteBackground /> SVG) ---
    case 'noise-topo': {
      const tile = proceduralNoiseTile;
      const freq = 0.011 / scale;
      const bands = Math.max(5, Math.min(11, Math.round(8 - Math.log10(scale + 0.5) * 1.4)));
      const contourTable = buildPerlinContourTable(bands, stroke, Math.min(1, intensity * 2.1));
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'fractalNoise',
          freqX: freq,
          freqY: freq,
          octaves: 1,
          seed,
          colorHex: inkTone,
          alphaGain: 1,
          transferAlphaTable: contourTable,
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'noise-flow': {
      const tile = proceduralNoiseTile;
      baseLayer = {
        image: buildPerlinFlowLinesSvg({
          tileSize: tile,
          scale,
          stroke,
          colorHex: inkTone,
          opacity: Math.min(1, intensity * 1.8),
          angle,
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'perlin': {
      const tile = proceduralNoiseTile;
      const freq = 0.016 / scale;
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'fractalNoise',
          freqX: freq,
          freqY: freq,
          octaves: 4,
          seed,
          colorHex: inkTone,
          alphaGain: Math.min(1.4, intensity * 2.2),
          alphaBias: -0.18,
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'turbulence': {
      const tile = proceduralNoiseTile;
      const freq = 0.018 / scale;
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'turbulence',
          freqX: freq,
          freqY: freq,
          octaves: 3,
          seed,
          colorHex: inkTone,
          alphaGain: Math.min(1.5, intensity * 2.1),
          alphaBias: -0.08,
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'noise-cellular': {
      const tile = proceduralNoiseTile;
      const freq = 0.014 / scale;
      const a = Math.min(0.95, intensity * 1.6).toFixed(2);
      const aMid = Math.min(0.55, intensity * 0.75).toFixed(2);
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'fractalNoise',
          freqX: freq,
          freqY: freq,
          octaves: 2,
          seed,
          colorHex: inkTone,
          alphaGain: 1,
          transferAlphaTable: `0 0 0 ${aMid} ${a} ${a} 0`,
          transferDiscrete: true,
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'noise': {
      const tile = proceduralNoiseTile;
      const freq = 0.65 / scale;
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'fractalNoise',
          freqX: freq,
          freqY: freq,
          octaves: 3,
          seed,
          colorHex: inkTone,
          alphaGain: Math.min(1.3, intensity * 1.9),
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    case 'brushed': {
      const tile = proceduralNoiseTile;
      const fx = 0.012 / scale;
      const fy = 0.55 / scale;
      baseLayer = {
        image: buildProceduralNoiseSvg({
          tileSize: tile,
          type: 'fractalNoise',
          freqX: fx,
          freqY: fy,
          octaves: 2,
          seed,
          colorHex: inkTone,
          alphaGain: Math.min(1.3, intensity * 1.85),
        }),
        size: `${tile}px ${tile}px`,
        repeat: 'repeat',
      };
      break;
    }

    // --- GRADIENTS & LIGHT ---
    case 'radial-glow': {
      const glowAlpha = Math.max(0.12, Math.min(0.88, intensity * 1.7));
      const glowA = hexAlpha(secondary, glowAlpha);
      const glowB = hexAlpha(accent, glowAlpha * 0.55);
      const spread = Math.round(65 * Math.min(3.5, Math.max(0.3, scale)));
      const oppX = 100 - posX;
      const oppY = 100 - posY;
      baseLayer = {
        image: [
          `radial-gradient(ellipse ${spread}% ${Math.round(spread * 0.8)}% at ${posXStr} ${posYStr}, ${glowA} 0%, transparent 72%)`,
          `radial-gradient(ellipse ${Math.round(spread * 0.9)}% ${Math.round(spread * 0.72)}% at ${oppX}% ${oppY}%, ${glowB} 0%, transparent 74%)`,
        ].join(', '),
        size: '100% 100%, 100% 100%',
        repeat: 'no-repeat, no-repeat',
      };
      break;
    }

    case 'aurora': {
      const a1 = Math.max(0.16, Math.min(0.88, intensity * 1.6));
      const midTone = mixHex(accent, secondary, 0.5);
      const warmTone = mixHex(secondary, fg, isDark ? 0.18 : 0.1);
      const r = Math.round(58 * Math.min(3.5, Math.max(0.35, scale)));
      baseLayer = {
        image: [
          `radial-gradient(ellipse ${r}% ${Math.round(r * 0.85)}% at ${posXStr} ${Math.max(8, posY * 0.5)}%, ${hexAlpha(accent, a1 * 0.75)} 0%, transparent 68%)`,
          `radial-gradient(ellipse ${Math.round(r * 1.1)}% ${r}% at ${100 - posX}% ${Math.min(92, 45 + posY * 0.45)}%, ${hexAlpha(secondary, a1 * 0.85)} 0%, transparent 70%)`,
          `radial-gradient(ellipse ${Math.round(r * 0.9)}% ${Math.round(r * 0.7)}% at ${Math.min(90, posX + 35)}% 80%, ${hexAlpha(midTone, a1 * 0.6)} 0%, transparent 70%)`,
          `radial-gradient(ellipse ${Math.round(r * 0.8)}% ${Math.round(r * 0.7)}% at 12% 85%, ${hexAlpha(warmTone, a1 * 0.45)} 0%, transparent 70%)`,
        ].join(', '),
        size: '100% 100%, 100% 100%, 100% 100%, 100% 100%',
        repeat: 'no-repeat, no-repeat, no-repeat, no-repeat',
      };
      break;
    }

    case 'linear-gradient': {
      const mid = Math.max(10, Math.min(90, Math.round((posX + posY) / 2)));
      baseLayer = {
        image: `linear-gradient(${angle}deg, ${baseBg} ${Math.max(0, mid - 45)}%, ${secondary} ${Math.min(100, mid + 55)}%)`,
        size: '100% 100%',
        repeat: 'no-repeat',
      };
      break;
    }

    case 'conic-rays': {
      const rayA = hexAlpha(inkTone, Math.min(0.85, intensity * 0.85));
      const rayB = hexAlpha(secondary, Math.min(0.65, intensity * 0.45));
      const deg = Math.max(3, Math.round(15 * Math.min(4, Math.max(0.25, scale))));
      baseLayer = {
        image: `repeating-conic-gradient(from ${angle}deg at ${posXStr} ${posYStr}, ${rayA} 0deg, ${rayA} ${Math.max(1, Math.round(deg * 0.28))}deg, transparent ${Math.max(1, Math.round(deg * 0.28))}deg, transparent ${deg}deg, ${rayB} ${deg}deg, ${rayB} ${deg + Math.max(1, Math.round(deg * 0.16))}deg, transparent ${deg + Math.max(1, Math.round(deg * 0.16))}deg, transparent ${deg * 2}deg)`,
        size: '100% 100%',
        repeat: 'no-repeat',
      };
      break;
    }

    case 'image': {
      const safeUrl = sanitizeCssUrl(theme.bgImageUrl || '');
      if (!safeUrl) {
        baseLayer = { image: 'none', size: 'auto', repeat: 'repeat' };
        break;
      }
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
        const tileSize = scale !== 1 ? `${Math.max(24, Math.round(320 * scale))}px auto` : 'auto';
        baseLayer = {
          image: layers,
          size: veilAlpha > 0 ? `auto, ${tileSize}` : tileSize,
          repeat: veilAlpha > 0 ? 'repeat, repeat' : 'repeat',
        };
      } else if (fit === 'contain') {
        const containSize = scale !== 1 ? `${Math.round(100 * scale)}% auto` : 'contain';
        baseLayer = {
          image: layers,
          size: veilAlpha > 0 ? `100% 100%, ${containSize}` : containSize,
          repeat: veilAlpha > 0 ? 'no-repeat, no-repeat' : 'no-repeat',
        };
      } else {
        const coverSize = scale > 1.01 ? `${Math.round(100 * scale)}% auto` : 'cover';
        baseLayer = {
          image: layers,
          size: veilAlpha > 0 ? `100% 100%, ${coverSize}` : coverSize,
          repeat: veilAlpha > 0 ? 'no-repeat, no-repeat' : 'no-repeat',
        };
      }
      break;
    }
  }

  // Stack optional secondary texture overlay cleanly on top of the base layer
  const overlay = buildOverlayLayer(theme.bgOverlay, isDark, fg, accent);
  if (overlay) {
    if (baseLayer.image === 'none') {
      return {
        ...overlay,
        position: worldPos,
        posX: posXStr,
        posY: posYStr,
        blend,
      };
    }
    return {
      image: `${overlay.image}, ${baseLayer.image}`,
      size: `${overlay.size}, ${baseLayer.size}`,
      position: worldPos,
      posX: posXStr,
      posY: posYStr,
      repeat: `${overlay.repeat}, ${baseLayer.repeat}`,
      blend,
    };
  }

  return {
    ...baseLayer,
    position: worldPos,
    posX: posXStr,
    posY: posYStr,
    blend,
  };
}

/** Computes the full map of CSS custom properties for a `CustomTheme` from its core colors, background, filters, and card glass settings. */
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

  const bgLayer = buildBackgroundLayerVars(theme, { forLiveCanvas: true });
  const bgFilter = buildBackgroundFilterCss(theme);
  const cardOpacity =
    typeof theme.cardOpacity === 'number' ? Math.max(0.45, Math.min(1, theme.cardOpacity)) : 1;
  const cardBlur =
    typeof theme.cardBlur === 'number' ? Math.max(0, Math.min(24, theme.cardBlur)) : 0;
  const cardBg =
    cardOpacity < 0.995 ? hexAlpha(colors.bgElevated, cardOpacity) : normalizeHex(colors.bgElevated);
  const animDuration =
    typeof theme.bgAnimationDuration === 'number'
      ? Math.max(5, Math.min(60, theme.bgAnimationDuration))
      : 24;

  return {
    '--bg': normalizeHex(colors.bg),
    '--bg-elevated': normalizeHex(colors.bgElevated),
    '--bg-subtle': bgSubtle,
    '--card-bg': cardBg,
    '--card-blur': `${cardBlur}px`,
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
    '--bg-pos-x': bgLayer.posX,
    '--bg-pos-y': bgLayer.posY,
    '--bg-repeat': bgLayer.repeat,
    '--bg-blend': bgLayer.blend,
    '--bg-filter': bgFilter,
    '--bg-anim-duration': `${animDuration}s`,
    '--radius': radius,
    '--border-w': radius === '0px' ? '1.5px' : '1px',
    '--shadow-drawer': isDark
      ? '0 24px 60px rgba(0, 0, 0, 0.7)'
      : '0 24px 60px rgba(20, 20, 19, 0.18)',
  };
}

/** Injects or removes the sanitized theme custom CSS `<style>` element in `document.head`. */
export function applyCustomCssToHead(css: string | undefined): void {
  const existing = document.getElementById(CUSTOM_CSS_STYLE_TAG_ID);
  const clean = sanitizeCustomCss(css);
  if (!clean) {
    existing?.remove();
    return;
  }
  const tag = existing || document.createElement('style');
  tag.id = CUSTOM_CSS_STYLE_TAG_ID;
  tag.textContent = clean;
  if (!existing) {
    document.head.appendChild(tag);
  }
}

/** Applies a custom theme's derived CSS custom properties and sanitized custom CSS onto `document.documentElement` for the active color mode. */
export function applyCustomThemeToRoot(
  theme: CustomTheme,
  mode: ColorMode = theme.polarity
): Record<string, string> {
  const resolved = resolveCustomThemeForMode(theme, mode);
  const root = document.documentElement;
  const vars = buildCustomThemeCssVars(resolved);
  root.dataset.mode = resolved.polarity;
  root.style.colorScheme = resolved.polarity;
  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }
  applyCustomCssToHead(resolved.customCss);
  return vars;
}

/** Removes inline custom theme variables and custom CSS `<style>` tag so built-in `[data-theme]` stylesheets take over. */
export function clearCustomThemeFromRoot(): void {
  const root = document.documentElement;
  root.style.removeProperty('color-scheme');
  for (const key of CUSTOM_CSS_VAR_KEYS) {
    root.style.removeProperty(key);
  }
  applyCustomCssToHead('');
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
