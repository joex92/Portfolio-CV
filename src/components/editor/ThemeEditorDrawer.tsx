import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Dices,
  Image as ImageIcon,
  Layers,
  Moon,
  Move,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import type {
  BackgroundAnimation,
  BackgroundBlendMode,
  BackgroundImageFit,
  BackgroundOverlay,
  BackgroundPattern,
  BackgroundScrollMode,
  CustomTheme,
  CustomThemeColors,
  ThemeId,
} from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import {
  BACKGROUND_ANIMATION_OPTIONS,
  BACKGROUND_BLEND_OPTIONS,
  BACKGROUND_OVERLAY_OPTIONS,
  BACKGROUND_PATTERN_GROUPS,
  BACKGROUND_PATTERN_OPTIONS,
  BACKGROUND_SCROLL_OPTIONS,
  buildBackgroundFilterCss,
  buildBackgroundLayerVars,
  BUILT_IN_THEMES,
  deriveOppositeAccent,
  deriveOppositeColors,
  getContrastingInk,
  isProceduralNoisePattern,
  isTilingBackground,
  LOCAL_CUSTOM_THEME_ID,
  resolveCustomThemeForMode,
  type ColorMode,
} from '../../lib/themes';
import { SlideOverDrawer } from './SlideOverDrawer';
import { ImageUploader } from './ImageUploader';
import { CustomCssEditor } from './CustomCssEditor';
import { WorldPointPad } from './WorldPointPad';
import { ProceduralBackgroundSvg } from '../layout/ProceduralBackgroundSvg';
import type { ProceduralNoiseConfig } from '../../hooks/useTheme';

const ZOOM_MIN = 0.05; // 5%
const ZOOM_MAX = 10; // 1000%

/** Maps a linear slider position (`0..100`) logarithmically into a zoom factor (`0.05..10`, i.e. `5%..1000%`). */
function sliderToZoomScale(sliderPos: number): number {
  const t = Math.max(0, Math.min(1, sliderPos / 100));
  const raw = ZOOM_MIN * Math.pow(ZOOM_MAX / ZOOM_MIN, t);
  if (raw < 0.5) return Number(raw.toFixed(2));
  if (raw < 2) return Number((Math.round(raw * 20) / 20).toFixed(2));
  return Number((Math.round(raw * 10) / 10).toFixed(2));
}

/** Maps a zoom scale factor (`0.05..10`) back into a linear logarithmic slider position (`0..100`). */
function zoomScaleToSlider(scale: number): number {
  const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, scale));
  return Number(((Math.log(clamped / ZOOM_MIN) / Math.log(ZOOM_MAX / ZOOM_MIN)) * 100).toFixed(2));
}

type StudioTab = 'colors' | 'background' | 'fx' | 'motion' | 'css';

interface ThemeEditorDrawerProps {
  open: boolean;
  isAdmin: boolean;
  ed: EditorUiStrings;
  activeThemeId: ThemeId;
  activeColorMode: ColorMode;
  siteDefaultTheme: ThemeId;
  siteCustomThemes: CustomTheme[];
  localCustomTheme: CustomTheme | null;
  onPreview: (theme: CustomTheme | null, mode?: ColorMode) => void;
  onSelectTheme: (id: ThemeId, mode?: ColorMode) => void;
  onSaveSiteThemes: (themes: CustomTheme[], setAsDefaultId?: ThemeId) => Promise<void>;
  onSaveLocalTheme: (theme: CustomTheme, mode?: ColorMode) => void;
  onClearLocalTheme: () => void;
  onClose: () => void;
}

const COLOR_FIELDS: { key: keyof CustomThemeColors; label: string; hint: string }[] = [
  { key: 'bg', label: 'Canvas Background', hint: 'Main page background' },
  { key: 'bgElevated', label: 'Surface / Cards', hint: 'Headers, cards, drawers' },
  { key: 'fg', label: 'Primary Ink', hint: 'Headings & primary text' },
  { key: 'fgMuted', label: 'Secondary Ink', hint: 'Body copy & metadata' },
  { key: 'accent', label: 'Accent Highlight', hint: 'Buttons, links, active pills' },
  { key: 'border', label: 'Hairline Borders', hint: 'Card outlines & dividers' },
];

const PATTERNS_WITH_ANGLE = new Set<BackgroundPattern>([
  'linear-gradient',
  'scanlines',
  'conic-rays',
  'noise-flow',
]);

const PATTERNS_WITH_STROKE = new Set<BackgroundPattern>([
  'dots',
  'grid',
  'blueprint',
  'crosshairs',
  'isometric',
  'hex',
  'crosshatch',
  'scanlines',
  'sonar',
  'moire',
  'waves',
  'circuit',
  'topo',
  'chevron',
  'noise-pcb',
  'noise-contour-sharp',
  'noise-shards',
  'noise-maze',
  'noise-glitch',
  'noise-topo',
  'noise-flow',
]);

/** Creates an editable custom theme draft cloned from an existing built-in or saved custom theme. */
function createDraftFromBase(baseId?: string, siteCustomThemes: CustomTheme[] = []): CustomTheme {
  const fromSite = siteCustomThemes.find((t) => t.id === baseId);
  if (fromSite) return structuredClone(fromSite);

  const builtIn = BUILT_IN_THEMES.find((t) => t.id === baseId) ?? BUILT_IN_THEMES[0];
  return {
    id: `custom-${Date.now().toString(36)}`,
    name: `${builtIn.name} Remix`,
    polarity: builtIn.polarity,
    description: 'Custom color palette',
    radius: builtIn.radius,
    gridPattern: builtIn.gridPattern,
    colors: { ...builtIn.colors },
    altColors: builtIn.altColors ? { ...builtIn.altColors } : undefined,
  };
}

/** Interactive 5-tab Theme Studio drawer with paired Dark/Light editing, 32 backgrounds, filters & glass, scroll/parallax motion, and manual CSS editor. */
export function ThemeEditorDrawer({
  open,
  isAdmin,
  ed,
  activeThemeId,
  activeColorMode,
  siteDefaultTheme,
  siteCustomThemes,
  localCustomTheme,
  onPreview,
  onSelectTheme,
  onSaveSiteThemes,
  onSaveLocalTheme,
  onClearLocalTheme,
  onClose,
}: ThemeEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('colors');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<ColorMode>(activeColorMode);
  const [draft, setDraft] = useState<CustomTheme>(() =>
    createDraftFromBase(activeThemeId, siteCustomThemes)
  );
  const [liveCssPreview, setLiveCssPreview] = useState(true);
  const [previewExpanded, setPreviewExpanded] = useState(true);
  const [testScrollY, setTestScrollY] = useState(0);
  const [previewDims, setPreviewDims] = useState<{ w: number; h: number }>({ w: 540, h: 96 });
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const activeColorModeRef = useRef<ColorMode>(activeColorMode);
  activeColorModeRef.current = activeColorMode;
  const [saving, setSaving] = useState(false);

  // Reset simulated preview scroll whenever drawer closes or scroll mode switches
  useEffect(() => {
    if (!open) {
      setTestScrollY(0);
      window.dispatchEvent(new CustomEvent('portfolio:preview-scroll', { detail: { scrollY: null } }));
    }
  }, [open]);

  /** Sends a simulated scroll offset to `<SiteBackground />` so parallax speed can be tested while the drawer is open. */
  const handleTestScrollChange = (nextY: number) => {
    setTestScrollY(nextY);
    window.dispatchEvent(
      new CustomEvent('portfolio:preview-scroll', {
        detail: { scrollY: nextY > 0 ? nextY : null },
      })
    );
  };

  // Measure the sticky preview container so WYSIWYG procedural SVGs match live page pixel scale 1:1
  useEffect(() => {
    const el = previewBoxRef.current;
    if (!open || !previewExpanded || !el) return;
    /** Measures the sticky preview card dimensions for exact 1:1 procedural SVG parity. */
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        setPreviewDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [open, previewExpanded]);

  useEffect(() => {
    if (!open) {
      onPreview(null);
      return;
    }

    setActiveTab('colors');
    setLiveCssPreview(true);
    setEditMode(activeColorModeRef.current);

    if (isAdmin) {
      const existing = siteCustomThemes.find((t) => t.id === activeThemeId);
      if (existing) {
        setEditingId(existing.id);
        setDraft(structuredClone(existing));
      } else {
        setEditingId(null);
        setDraft(createDraftFromBase(activeThemeId, siteCustomThemes));
      }
    } else if (localCustomTheme) {
      setEditingId(LOCAL_CUSTOM_THEME_ID);
      setDraft(structuredClone(localCustomTheme));
    } else {
      setEditingId(LOCAL_CUSTOM_THEME_ID);
      setDraft({
        ...createDraftFromBase(activeThemeId, siteCustomThemes),
        id: LOCAL_CUSTOM_THEME_ID,
        name: 'My Custom Theme',
        description: 'Saved locally in your browser',
      });
    }
  }, [open, isAdmin, activeThemeId, siteCustomThemes, localCustomTheme, onPreview]);

  // Apply live preview whenever draft or active Dark/Light edit mode changes while drawer is open
  useEffect(() => {
    if (!open) return;
    onPreview(liveCssPreview ? draft : { ...draft, customCss: undefined }, editMode);
  }, [open, draft, editMode, liveCssPreview, onPreview]);

  // Ensure any active live preview clears cleanly if the lazy drawer unmounts
  useEffect(() => {
    return () => {
      onPreview(null);
    };
  }, [onPreview]);

  /** Reverts any unsaved live preview theme and closes the Theme Studio drawer. */
  const handleClose = () => {
    onPreview(null);
    onClose();
  };

  /** Updates a color token for whichever mode (`dark` or `light`) is currently active in Theme Studio. */
  const updateColor = (key: keyof CustomThemeColors, value: string) => {
    setDraft((prev) => {
      if (editMode === prev.polarity) {
        return {
          ...prev,
          colors: {
            ...prev.colors,
            [key]: value,
          },
        };
      }
      const baseAlt = prev.altColors ?? deriveOppositeColors(prev.colors, editMode);
      return {
        ...prev,
        altColors: {
          ...baseAlt,
          [key]: value,
        },
      };
    });
  };

  /**
   * Switches the theme's default polarity for new visitors while cleanly swapping primary & opposite
   * palettes so a Light-default theme always stores light colors as primary (and vice versa).
   */
  const handleChangeDefaultPolarity = (nextPolarity: ColorMode) => {
    setDraft((prev) => {
      if (prev.polarity === nextPolarity) return prev;
      const promoted = resolveCustomThemeForMode(prev, nextPolarity);
      return {
        ...prev,
        polarity: nextPolarity,
        colors: { ...promoted.colors },
        bgSecondary: promoted.bgSecondary,
        bgPatternOpacity: promoted.bgPatternOpacity,
        altColors: { ...prev.colors },
        altBgSecondary: prev.bgSecondary,
        altBgPatternOpacity: prev.bgPatternOpacity,
      };
    });
    setEditMode(nextPolarity);
  };

  /** Clears opposite-mode manual overrides so colors, pattern tint & intensity auto-mirror from the primary mode. */
  const handleRederiveOppositeMode = () => {
    setDraft((prev) => ({
      ...prev,
      altColors: undefined,
      altBgSecondary: undefined,
      altBgPatternOpacity: undefined,
    }));
  };

  /** Copies paired Dark & Light color tokens, polarity, radius, and texture from a built-in preset into the active draft. */
  const cloneFromPreset = (presetId: string) => {
    const preset = BUILT_IN_THEMES.find((t) => t.id === presetId);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      polarity: preset.polarity,
      radius: preset.radius,
      gridPattern: preset.gridPattern,
      bgSecondary: undefined,
      altBgSecondary: undefined,
      bgGradientAngle: undefined,
      bgPatternOpacity: undefined,
      altBgPatternOpacity: undefined,
      bgScale: undefined,
      bgLineWidth: undefined,
      bgPosX: undefined,
      bgPosY: undefined,
      bgImageUrl: undefined,
      bgImageFit: undefined,
      bgOverlay: undefined,
      bgBlendMode: undefined,
      colors: { ...preset.colors },
      altColors: preset.altColors ? { ...preset.altColors } : undefined,
    }));
  };

  /** Resets the draft to create a brand-new custom theme. */
  const startNewTheme = () => {
    setEditingId(null);
    setEditMode('dark');
    setDraft(createDraftFromBase('studio-dark', siteCustomThemes));
  };

  /** Loads an existing saved site custom theme into the editor draft. */
  const selectExistingCustom = (theme: CustomTheme) => {
    setEditingId(theme.id);
    setEditMode(theme.polarity);
    setDraft(structuredClone(theme));
  };

  /** Updates the selected background pattern and sets a sensible default opacity when switching to/from image mode. */
  const handleSelectBackgroundPattern = (pattern: BackgroundPattern) => {
    setDraft((prev) => ({
      ...prev,
      gridPattern: pattern,
      bgPatternOpacity:
        pattern === 'image'
          ? prev.gridPattern === 'image'
            ? prev.bgPatternOpacity ?? 0.35
            : 0.35
          : prev.gridPattern === 'image'
            ? prev.polarity === 'dark'
              ? 0.18
              : 0.14
            : prev.bgPatternOpacity,
      altBgPatternOpacity:
        pattern === 'image' || prev.gridPattern === 'image' ? undefined : prev.altBgPatternOpacity,
    }));
  };

  /** Resets all CSS background filter and card glassmorphism sliders back to neutral defaults. */
  const handleResetFiltersAndGlass = () => {
    setDraft((prev) => ({
      ...prev,
      bgOverlay: 'none',
      bgBlendMode: 'normal',
      bgBlur: 0,
      bgBrightness: 100,
      bgContrast: 100,
      bgSaturate: 100,
      bgHueRotate: 0,
      bgInvert: false,
      cardOpacity: 1,
      cardBlur: 0,
    }));
  };

  /** Saves the custom theme either to `data/portfolio.json` (admin) or to `localStorage` (visitor). */
  const handleSave = async (makeDefault = false) => {
    if (!draft.name.trim()) return;

    const hexRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
    const validSecondary =
      draft.bgSecondary && hexRegex.test(draft.bgSecondary) ? draft.bgSecondary : undefined;
    const validAltSecondary =
      draft.altBgSecondary && hexRegex.test(draft.altBgSecondary)
        ? draft.altBgSecondary
        : undefined;

    const normalizedDraft: CustomTheme = {
      ...draft,
      name: draft.name.trim(),
      bgSecondary: validSecondary,
      altBgSecondary: validAltSecondary,
      bgImageUrl: draft.bgImageUrl?.trim() || undefined,
      customCss: draft.customCss?.trim() ? draft.customCss : undefined,
    };

    if (!isAdmin) {
      onSaveLocalTheme(
        {
          ...normalizedDraft,
          id: LOCAL_CUSTOM_THEME_ID,
        },
        editMode
      );
      onClose();
      return;
    }

    setSaving(true);
    try {
      const cleaned: CustomTheme = {
        ...normalizedDraft,
        id: editingId || `custom-${Date.now().toString(36)}`,
      };
      const exists = siteCustomThemes.some((t) => t.id === cleaned.id);
      const nextList = exists
        ? siteCustomThemes.map((t) => (t.id === cleaned.id ? cleaned : t))
        : [...siteCustomThemes, cleaned];

      await onSaveSiteThemes(nextList, makeDefault ? cleaned.id : undefined);
      onSelectTheme(cleaned.id, editMode);
      setEditingId(cleaned.id);
      onPreview(null);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  /** Confirms and deletes a saved custom theme from `data/portfolio.json` (admin only). */
  const handleDeleteSiteTheme = async (id: string) => {
    const target = siteCustomThemes.find((t) => t.id === id);
    if (!target) return;
    if (!window.confirm(`Delete custom theme "${target.name}"?`)) return;
    setSaving(true);
    try {
      const nextList = siteCustomThemes.filter((t) => t.id !== id);
      const fallbackDefault = siteDefaultTheme === id ? 'studio-dark' : undefined;
      await onSaveSiteThemes(nextList, fallbackDefault);
      if (activeThemeId === id) {
        onSelectTheme('studio-dark', 'dark');
      }
      startNewTheme();
    } finally {
      setSaving(false);
    }
  };

  const isPrimaryMode = editMode === draft.polarity;
  const primaryModeLabel = draft.polarity === 'dark' ? 'Dark' : 'Light';
  const oppositeModeLabel = draft.polarity === 'dark' ? 'Light' : 'Dark';
  const hasAnyOppositeOverride = Boolean(
    draft.altColors ||
      draft.altBgSecondary ||
      typeof draft.altBgPatternOpacity === 'number'
  );
  const resolvedDraft = useMemo(
    () => resolveCustomThemeForMode(draft, editMode),
    [draft, editMode]
  );

  const accentContrastInk = getContrastingInk(resolvedDraft.colors.accent);
  const previewBgLayer = buildBackgroundLayerVars(resolvedDraft, { forLiveCanvas: true });
  const previewFilter = buildBackgroundFilterCss(resolvedDraft);
  const patternOpacity =
    typeof resolvedDraft.bgPatternOpacity === 'number'
      ? resolvedDraft.bgPatternOpacity
      : resolvedDraft.gridPattern === 'image'
        ? 0.35
        : resolvedDraft.polarity === 'dark'
          ? 0.22
          : 0.18;
  const activeRawBgSecondary = isPrimaryMode ? draft.bgSecondary : draft.altBgSecondary;
  const bgScale = typeof draft.bgScale === 'number' ? draft.bgScale : 1;
  const bgLineWidth = typeof draft.bgLineWidth === 'number' ? draft.bgLineWidth : 1;
  const bgPosX = typeof draft.bgPosX === 'number' ? draft.bgPosX : 50;
  const bgPosY = typeof draft.bgPosY === 'number' ? draft.bgPosY : 50;
  const cardOpacity = typeof draft.cardOpacity === 'number' ? draft.cardOpacity : 1;
  const cardBlur = typeof draft.cardBlur === 'number' ? draft.cardBlur : 0;
  const scrollMode: BackgroundScrollMode = draft.bgScrollMode || 'fixed';
  const parallaxSpeed =
    typeof draft.bgParallaxSpeed === 'number' ? draft.bgParallaxSpeed : 0.25;
  const animationMode: BackgroundAnimation = draft.bgAnimation || 'none';
  const animationDuration =
    typeof draft.bgAnimationDuration === 'number' ? draft.bgAnimationDuration : 24;

  const previewScrollSpeed = scrollMode === 'scroll' ? 1 : parallaxSpeed;
  const previewScrollPx =
    scrollMode === 'fixed' ? 0 : Math.round(testScrollY * previewScrollSpeed);
  const previewIsTiling = isTilingBackground(resolvedDraft.gridPattern, resolvedDraft.bgImageFit);

  const previewProceduralConfig = useMemo<ProceduralNoiseConfig | null>(() => {
    if (!isProceduralNoisePattern(resolvedDraft.gridPattern)) return null;
    return {
      pattern: resolvedDraft.gridPattern,
      colorHex: resolvedDraft.bgSecondary || resolvedDraft.colors.accent,
      bgHex: resolvedDraft.colors.bg,
      scale: Math.max(0.05, Math.min(10, bgScale)),
      stroke: Math.max(0.5, Math.min(4, bgLineWidth)),
      intensity: Math.max(0.04, Math.min(1, patternOpacity)),
      posX: Math.max(0, Math.min(100, bgPosX)),
      posY: Math.max(0, Math.min(100, bgPosY)),
      angle: typeof draft.bgGradientAngle === 'number' ? draft.bgGradientAngle : 135,
      seed:
        typeof draft.bgSeed === 'number'
          ? Math.max(1, Math.min(999, Math.round(draft.bgSeed)))
          : 7,
    };
  }, [
    resolvedDraft.gridPattern,
    resolvedDraft.bgSecondary,
    resolvedDraft.colors.accent,
    resolvedDraft.colors.bg,
    bgScale,
    bgLineWidth,
    patternOpacity,
    bgPosX,
    bgPosY,
    draft.bgGradientAngle,
    draft.bgSeed,
  ]);

  const tabs: { id: StudioTab; label: string; icon: typeof Palette; badge?: string }[] = [
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'background', label: 'Background', icon: Layers },
    { id: 'fx', label: 'FX & Glass', icon: Sliders },
    { id: 'motion', label: 'Motion', icon: Move },
    {
      id: 'css',
      label: 'Custom CSS',
      icon: Code2,
      badge: draft.customCss?.trim() ? '•' : undefined,
    },
  ];

  return (
    <SlideOverDrawer
      open={open}
      transparentBackdrop
      title={isAdmin ? ed.themeStudioTitle : ed.customizeColorsTitle}
      subtitle={
        isAdmin
          ? 'Live unblurred preview — paired Dark/Light palettes, 32 backgrounds, FX & parallax'
          : 'Live unblurred preview — saved locally in your browser'
      }
      onClose={handleClose}
      footer={
        <>
          {!isAdmin && localCustomTheme && (
            <button
              type="button"
              onClick={() => {
                onClearLocalTheme();
                onClose();
              }}
              className="studio-btn studio-btn-danger mr-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Custom</span>
            </button>
          )}

          <button type="button" onClick={handleClose} className="studio-btn">
            {ed.cancel}
          </button>

          {isAdmin && (
            <button
              type="button"
              disabled={saving || !draft.name.trim()}
              onClick={() => void handleSave(true)}
              className="studio-btn"
              title="Save and make default theme for new visitors"
            >
              <Star className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{ed.saveAndSetDefault}</span>
            </button>
          )}

          <button
            type="button"
            disabled={saving || !draft.name.trim()}
            onClick={() => void handleSave(false)}
            className="studio-btn studio-btn-accent"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {saving ? ed.saving : isAdmin ? ed.saveSiteTheme : ed.applyCustomTheme}
            </span>
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Sticky 5-Tab Studio Navigation + Paired Dark/Light Mode Switcher */}
        <div className="sticky top-0 z-20 -mx-4 -mt-5 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 px-4 py-3 backdrop-blur-xs sm:-mx-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="studio-btn min-h-[32px] px-2.5 py-1 font-mono text-[11px]"
                    style={
                      active
                        ? {
                            borderColor: 'var(--accent)',
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--fg)',
                          }
                        : undefined
                    }
                  >
                    <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{tab.label}</span>
                    {tab.badge && <span className="text-[var(--accent)]">{tab.badge}</span>}
                  </button>
                );
              })}
            </div>

            {/* Paired Dark / Light live mode switcher */}
            <div
              className="inline-flex shrink-0 items-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-0.5"
              role="group"
              aria-label="Edit Dark or Light variant"
            >
              {(['dark', 'light'] as ColorMode[]).map((modeOpt) => {
                const active = editMode === modeOpt;
                const isCustomOpposite = modeOpt !== draft.polarity && hasAnyOppositeOverride;
                return (
                  <button
                    key={modeOpt}
                    type="button"
                    onClick={() => setEditMode(modeOpt)}
                    className="inline-flex items-center gap-1 rounded-[var(--radius)] px-2 py-1 font-mono text-[10px] font-semibold uppercase transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-fg)',
                          }
                        : {
                            color: 'var(--fg-muted)',
                          }
                    }
                    title={`Preview & edit ${modeOpt} mode`}
                  >
                    {modeOpt === 'dark' ? (
                      <Moon className="h-3 w-3" />
                    ) : (
                      <Sun className="h-3 w-3" />
                    )}
                    <span>{modeOpt}</span>
                    {isCustomOpposite && !active && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                        title="Has custom overrides"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* TAB 1: COLORS & PRESETS */}
        {activeTab === 'colors' && (
          <div className="space-y-5">
            {isAdmin && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                    Saved Site Themes ({siteCustomThemes.length})
                  </span>
                  <button
                    type="button"
                    onClick={startNewTheme}
                    className="studio-btn min-h-[30px] px-2.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Theme</span>
                  </button>
                </div>

                {siteCustomThemes.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {siteCustomThemes.map((t) => {
                      const selected = editingId === t.id;
                      return (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 rounded-[var(--radius)] border p-2.5"
                          style={{
                            borderColor: selected ? 'var(--accent)' : 'var(--border)',
                            backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => selectExistingCustom(t)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <div className="flex shrink-0 gap-1">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-black/25"
                                style={{ backgroundColor: t.colors.bg }}
                              />
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-black/25"
                                style={{ backgroundColor: t.colors.accent }}
                              />
                            </div>
                            <span className="truncate text-xs font-semibold text-[var(--fg)]">
                              {t.name}
                              {siteDefaultTheme === t.id ? ' ★' : ''}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteSiteTheme(t.id)}
                            className="rounded p-1 text-[var(--fg-muted)] hover:text-[var(--danger)]"
                            title="Delete custom theme"
                            aria-label={`Delete ${t.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                <Copy className="h-3.5 w-3.5" />
                <span>Start / Clone Colors From Preset</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BUILT_IN_THEMES.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => cloneFromPreset(preset.id)}
                    className="studio-btn min-h-[30px] px-2.5 text-xs"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: preset.colors.accent }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Theme Name *
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Acid Terminal"
                  className="studio-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Short Label
                </label>
                <input
                  type="text"
                  value={draft.description}
                  onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Deep moss & neon lime"
                  className="studio-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Default Polarity (New Visitors)
                </label>
                <select
                  value={draft.polarity}
                  onChange={(e) => handleChangeDefaultPolarity(e.target.value as ColorMode)}
                  className="studio-select"
                >
                  <option value="dark">Dark (Default)</option>
                  <option value="light">Light (Default)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Corner Radius
                </label>
                <select
                  value={draft.radius}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      radius: e.target.value as CustomTheme['radius'],
                    }))
                  }
                  className="studio-select"
                >
                  <option value="0px">Sharp (0px)</option>
                  <option value="3px">Technical (3px)</option>
                  <option value="8px">Soft (8px)</option>
                </select>
              </div>
            </div>

            {/* Paired Dark/Light Mode Status & Auto-Derivation Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--fg)]">
                  <span>
                    Editing {editMode === 'dark' ? 'Dark' : 'Light'} Palette
                  </span>
                  {isPrimaryMode ? (
                    <span className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[var(--fg-muted)]">
                      Primary
                    </span>
                  ) : hasAnyOppositeOverride ? (
                    <span className="rounded border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[var(--accent)]">
                      Custom {oppositeModeLabel} Override
                    </span>
                  ) : (
                    <span className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[var(--accent)]">
                      Auto-Derived from {primaryModeLabel}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--fg-faint)]">
                  {isPrimaryMode
                    ? `${oppositeModeLabel} mode ${
                        hasAnyOppositeOverride
                          ? 'uses custom overrides — switch above to adjust.'
                          : 'auto-mirrors via HSL contrast until customized.'
                      }`
                    : hasAnyOppositeOverride
                      ? `Customized independently from ${primaryModeLabel} mode.`
                      : `Auto-computed via hue-preserving HSL mirroring. Tweak any color below to customize.`}
                </p>
              </div>

              {isPrimaryMode ? (
                <button
                  type="button"
                  onClick={() => setEditMode(draft.polarity === 'dark' ? 'light' : 'dark')}
                  className="studio-btn min-h-[28px] shrink-0 px-2.5 font-mono text-[10px]"
                >
                  {draft.polarity === 'dark' ? (
                    <Sun className="h-3 w-3 text-[var(--accent)]" />
                  ) : (
                    <Moon className="h-3 w-3 text-[var(--accent)]" />
                  )}
                  <span>Edit {oppositeModeLabel}</span>
                </button>
              ) : (
                hasAnyOppositeOverride && (
                  <button
                    type="button"
                    onClick={handleRederiveOppositeMode}
                    className="studio-btn min-h-[28px] shrink-0 px-2.5 font-mono text-[10px]"
                    title={`Reset ${oppositeModeLabel} colors, pattern tint & intensity back to auto-derived values`}
                  >
                    <RefreshCw className="h-3 w-3 text-[var(--accent)]" />
                    <span>Re-derive from {primaryModeLabel}</span>
                  </button>
                )
              )}
            </div>

            <div className="space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Color Tokens — {editMode === 'dark' ? 'Dark' : 'Light'} Mode (Live Preview)
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {COLOR_FIELDS.map(({ key, label, hint }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--fg)]">{label}</div>
                      <div className="truncate text-[11px] text-[var(--fg-faint)]">{hint}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <input
                        type="color"
                        value={resolvedDraft.colors[key]}
                        onChange={(e) => updateColor(key, e.target.value)}
                        aria-label={label}
                        className="h-9 w-10 cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={resolvedDraft.colors[key]}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^#[0-9a-fA-F]{0,6}$/.test(val)) {
                            updateColor(key, val);
                          }
                        }}
                        className="studio-input min-h-[34px] w-24 px-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 22 CSS BACKGROUNDS, SCALE/ZOOM, ANGLE, FOCAL POINT & IMAGE */}
        {activeTab === 'background' && (
          <div className="space-y-5">
            {BACKGROUND_PATTERN_GROUPS.map((group) => {
              const items = BACKGROUND_PATTERN_OPTIONS.filter((o) => o.group === group);
              return (
                <div key={group} className="space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
                    {group}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {items.map((opt) => {
                      const selected = draft.gridPattern === opt.id;
                      const tileLayer = buildBackgroundLayerVars({
                        ...resolvedDraft,
                        gridPattern: opt.id,
                        bgScale: opt.id === draft.gridPattern ? draft.bgScale : 0.75,
                        bgOverlay: 'none',
                        bgPatternOpacity:
                          opt.id === draft.gridPattern
                            ? resolvedDraft.bgPatternOpacity
                            : opt.id === 'image'
                              ? 0.45
                              : resolvedDraft.polarity === 'dark'
                                ? 0.34
                                : 0.28,
                      });
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectBackgroundPattern(opt.id)}
                          className="overflow-hidden rounded-[var(--radius)] border text-left transition-all hover:border-[var(--accent)]"
                          style={{
                            borderColor: selected ? 'var(--accent)' : 'var(--border)',
                            boxShadow: selected ? '0 0 0 1px var(--accent)' : undefined,
                          }}
                        >
                          <div
                            className="flex h-11 w-full items-center justify-center border-b border-[var(--border)]"
                            style={{
                              backgroundColor: resolvedDraft.colors.bg,
                              backgroundImage: tileLayer.image,
                              backgroundSize: tileLayer.size,
                              backgroundPosition: tileLayer.position,
                              backgroundRepeat: tileLayer.repeat,
                            }}
                          >
                            {opt.id === 'image' && !draft.bgImageUrl && (
                              <ImageIcon
                                className="h-4 w-4 opacity-60"
                                style={{ color: resolvedDraft.colors.fg }}
                              />
                            )}
                          </div>
                          <div className="bg-[var(--bg)] px-2 py-1.5">
                            <div className="truncate text-[11px] font-semibold text-[var(--fg)]">
                              {opt.label}
                            </div>
                            <div className="truncate font-mono text-[9px] text-[var(--fg-faint)]">
                              {opt.hint}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Custom Image Uploader & Fit */}
            {draft.gridPattern === 'image' && (
              <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
                {isAdmin ? (
                  <ImageUploader
                    label="Custom Background Image"
                    value={draft.bgImageUrl || ''}
                    onChange={(url) => setDraft((prev) => ({ ...prev, bgImageUrl: url }))}
                    preset="cover"
                    maxSizeMB={0.45}
                  />
                ) : (
                  <div className="space-y-1.5">
                    <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                      Background Image URL
                    </label>
                    <input
                      type="text"
                      value={draft.bgImageUrl || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, bgImageUrl: e.target.value }))
                      }
                      placeholder="https://... or /uploads/..."
                      className="studio-input font-mono text-xs"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                    Image Fit
                  </span>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'cover', label: 'Cover (Fill)' },
                        { id: 'contain', label: 'Contain' },
                        { id: 'tile', label: 'Tile Pattern' },
                      ] as { id: BackgroundImageFit; label: string }[]
                    ).map((fitOpt) => {
                      const active = (draft.bgImageFit || 'cover') === fitOpt.id;
                      return (
                        <button
                          key={fitOpt.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, bgImageFit: fitOpt.id }))
                          }
                          className="studio-btn min-h-[30px] px-2.5 font-mono text-[11px]"
                          style={
                            active
                              ? {
                                  borderColor: 'var(--accent)',
                                  backgroundColor: 'var(--accent-soft)',
                                }
                              : undefined
                          }
                        >
                          {fitOpt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Granular Geometry, Color, Zoom, Angle & Focal Controls */}
            {draft.gridPattern !== 'none' && (
              <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                    Pattern Geometry &amp; Color
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        bgSecondary: isPrimaryMode ? undefined : prev.bgSecondary,
                        altBgSecondary: isPrimaryMode ? prev.altBgSecondary : undefined,
                        bgScale: 1,
                        bgLineWidth: 1,
                        bgGradientAngle: 135,
                        bgPosX: 50,
                        bgPosY: 50,
                      }))
                    }
                    className="font-mono text-[10px] text-[var(--accent)] hover:underline"
                  >
                    Reset Geometry
                  </button>
                </div>

                {/* Custom Pattern / Noise / Gradient Color (supports per-mode Dark/Light override!) */}
                {draft.gridPattern !== 'image' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--fg)]">
                        <span>
                          {draft.gridPattern === 'linear-gradient'
                            ? 'Second Gradient Color'
                            : 'Pattern / Noise Color'}
                        </span>
                        <span className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1 py-0.25 font-mono text-[9px] uppercase text-[var(--accent)]">
                          {editMode}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--fg-faint)]">
                        {isPrimaryMode
                          ? 'Uses theme Accent by default — override with any color'
                          : draft.altBgSecondary
                            ? `Custom ${oppositeModeLabel} pattern tint — click Auto to mirror ${primaryModeLabel}`
                            : draft.bgSecondary
                              ? `Auto-mirrored from ${primaryModeLabel} (${deriveOppositeAccent(draft.bgSecondary, editMode)})`
                              : `Uses ${oppositeModeLabel} Accent by default — override independently`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={resolvedDraft.bgSecondary || resolvedDraft.colors.accent}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) =>
                            editMode === prev.polarity
                              ? { ...prev, bgSecondary: val }
                              : { ...prev, altBgSecondary: val }
                          );
                        }}
                        className="h-8 w-9 cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={activeRawBgSecondary || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '' || /^#[0-9a-fA-F]{0,6}$/.test(val)) {
                            setDraft((prev) =>
                              editMode === prev.polarity
                                ? { ...prev, bgSecondary: val || undefined }
                                : { ...prev, altBgSecondary: val || undefined }
                            );
                          }
                        }}
                        placeholder={
                          !isPrimaryMode && draft.bgSecondary
                            ? `Auto ${deriveOppositeAccent(draft.bgSecondary, editMode)}`
                            : 'Theme Accent'
                        }
                        className="studio-input min-h-[32px] w-28 px-2 font-mono text-xs"
                      />
                      {activeRawBgSecondary && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) =>
                              editMode === prev.polarity
                                ? { ...prev, bgSecondary: undefined }
                                : { ...prev, altBgSecondary: undefined }
                            )
                          }
                          className="studio-btn min-h-[32px] px-2 text-xs"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Logarithmic Scale / Zoom (5% – 1000%) + Direct % Input */}
                  {draft.gridPattern !== 'linear-gradient' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>{draft.gridPattern === 'image' ? 'Image Zoom' : 'Scale / Zoom'}</span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={5}
                            max={1000}
                            step={5}
                            value={Math.round(bgScale * 100)}
                            onChange={(e) => {
                              const pct = Math.max(5, Math.min(1000, Number(e.target.value) || 5));
                              setDraft((prev) => ({ ...prev, bgScale: Number((pct / 100).toFixed(2)) }));
                            }}
                            className="studio-input min-h-[24px] w-16 px-1.5 py-0 text-right font-mono text-[11px] text-[var(--accent)]"
                          />
                          <span className="text-[var(--fg-faint)]">%</span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={0.5}
                        value={zoomScaleToSlider(bgScale)}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            bgScale: sliderToZoomScale(Number(e.target.value)),
                          }))
                        }
                        className="w-full accent-[var(--accent)]"
                      />
                      <div className="flex justify-between font-mono text-[9px] text-[var(--fg-faint)]">
                        <span>5%</span>
                        <button
                          type="button"
                          onClick={() => setDraft((prev) => ({ ...prev, bgScale: 1 }))}
                          className="hover:text-[var(--accent)]"
                        >
                          100%
                        </button>
                        <span>1000%</span>
                      </div>
                    </div>
                  )}

                  {/* Intensity / Visibility (supports per-mode Dark/Light tweak!) */}
                  {draft.gridPattern !== 'linear-gradient' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5 font-mono text-[11px] text-[var(--fg-muted)]">
                        <span className="flex items-center gap-1.5">
                          <span>
                            {draft.gridPattern === 'image' ? 'Image Visibility' : 'Intensity'}
                          </span>
                          <span className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1 py-0.25 text-[9px] uppercase text-[var(--accent)]">
                            {editMode}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          {!isPrimaryMode && typeof draft.altBgPatternOpacity === 'number' && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  altBgPatternOpacity: undefined,
                                }))
                              }
                              className="text-[9px] text-[var(--fg-faint)] hover:text-[var(--accent)]"
                              title="Reset to auto-scaled intensity"
                            >
                              Auto
                            </button>
                          )}
                          <span className="text-[var(--accent)]">
                            {Math.round(patternOpacity * 100)}%
                          </span>
                        </span>
                      </div>
                      <input
                        type="range"
                        min={draft.gridPattern === 'image' ? 0.08 : 0.04}
                        max={1}
                        step={0.02}
                        value={patternOpacity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDraft((prev) =>
                            editMode === prev.polarity
                              ? { ...prev, bgPatternOpacity: val }
                              : { ...prev, altBgPatternOpacity: val }
                          );
                        }}
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  )}

                  {/* Line / Dot Thickness */}
                  {PATTERNS_WITH_STROKE.has(draft.gridPattern) && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>Stroke / Line Width</span>
                        <span className="text-[var(--accent)]">{bgLineWidth.toFixed(1)}px</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={4}
                        step={0.25}
                        value={bgLineWidth}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, bgLineWidth: Number(e.target.value) }))
                        }
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  )}

                  {/* Angle / Rotation */}
                  {PATTERNS_WITH_ANGLE.has(draft.gridPattern) && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>Angle / Rotation</span>
                        <span className="text-[var(--accent)]">
                          {draft.bgGradientAngle ?? 135}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        step={5}
                        value={draft.bgGradientAngle ?? 135}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            bgGradientAngle: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  )}
                  {/* Noise Seed & Randomizer (for all 7 non-repeating full-viewport procedural noises) */}
                  {isProceduralNoisePattern(draft.gridPattern) && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>Noise Seed (Non-Repeating)</span>
                        <span className="text-[var(--accent)]">#{draft.bgSeed ?? 7}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={999}
                          value={draft.bgSeed ?? 7}
                          onChange={(e) => {
                            const next = Math.max(
                              1,
                              Math.min(999, Math.round(Number(e.target.value) || 1))
                            );
                            setDraft((prev) => ({ ...prev, bgSeed: next }));
                          }}
                          className="studio-input min-h-[32px] w-20 px-2 font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              bgSeed: Math.floor(Math.random() * 999) + 1,
                            }))
                          }
                          className="studio-btn min-h-[32px] flex-1 justify-center text-xs"
                        >
                          <Dices className="h-3.5 w-3.5 text-[var(--accent)]" />
                          <span>Randomize Field</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {isProceduralNoisePattern(draft.gridPattern) && (
                  <p className="font-mono text-[10px] text-[var(--fg-faint)]">
                    Live full-viewport procedural SVG — continuously generated across the entire
                    screen &amp; PDF with zero repeating tiles.
                  </p>
                )}

                {/* Interactive 2D World Anchor Point Pad (available for ALL patterns!) */}
                <WorldPointPad
                  x={bgPosX}
                  y={bgPosY}
                  onChange={(nextX, nextY) =>
                    setDraft((prev) => ({ ...prev, bgPosX: nextX, bgPosY: nextY }))
                  }
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: OVERLAYS, BLEND MODES, CSS FILTERS & CARD GLASSMORPHISM */}
        {activeTab === 'fx' && (
          <div className="space-y-5">
            {/* Layer Stacking + Blend Mode */}
            <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Secondary Overlay &amp; Blend Mode
                </span>
                <button
                  type="button"
                  onClick={handleResetFiltersAndGlass}
                  className="font-mono text-[10px] text-[var(--accent)] hover:underline"
                >
                  Reset All FX
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] text-[var(--fg-muted)]">
                    Stack Texture Overlay
                  </label>
                  <select
                    value={draft.bgOverlay || 'none'}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        bgOverlay: e.target.value as BackgroundOverlay,
                      }))
                    }
                    className="studio-select text-xs"
                  >
                    {BACKGROUND_OVERLAY_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] text-[var(--fg-muted)]">
                    CSS Blend Mode
                  </label>
                  <select
                    value={draft.bgBlendMode || 'normal'}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        bgBlendMode: e.target.value as BackgroundBlendMode,
                      }))
                    }
                    className="studio-select text-xs"
                  >
                    {BACKGROUND_BLEND_OPTIONS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CSS Background Post-Processing Filters */}
            <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  CSS Background Filters (Backdrop Only)
                </div>
                <p className="text-[11px] text-[var(--fg-faint)]">
                  Applies CSS <code>filter</code> exclusively to the background — text stays razor sharp.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Blur</span>
                    <span className="text-[var(--accent)]">{draft.bgBlur ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={1}
                    value={draft.bgBlur ?? 0}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgBlur: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Brightness</span>
                    <span className="text-[var(--accent)]">{draft.bgBrightness ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={180}
                    step={5}
                    value={draft.bgBrightness ?? 100}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgBrightness: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Contrast</span>
                    <span className="text-[var(--accent)]">{draft.bgContrast ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={200}
                    step={5}
                    value={draft.bgContrast ?? 100}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgContrast: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Saturation</span>
                    <span className="text-[var(--accent)]">{draft.bgSaturate ?? 100}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={250}
                    step={5}
                    value={draft.bgSaturate ?? 100}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgSaturate: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Hue Rotate</span>
                    <span className="text-[var(--accent)]">{draft.bgHueRotate ?? 0}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={5}
                    value={draft.bgHueRotate ?? 0}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgHueRotate: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="flex items-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.bgInvert)}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, bgInvert: e.target.checked }))
                      }
                    />
                    <span>Invert Background Colors</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Card Glassmorphism */}
            <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Card Surface &amp; Frosted Glass
                </div>
                <p className="text-[11px] text-[var(--fg-faint)]">
                  Lower card opacity + add backdrop blur to let gradients or artwork show subtly through cards.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Card Opacity</span>
                    <span className="text-[var(--accent)]">
                      {Math.round(cardOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.45}
                    max={1}
                    step={0.05}
                    value={cardOpacity}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, cardOpacity: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Card Frosted Blur</span>
                    <span className="text-[var(--accent)]">{cardBlur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={2}
                    value={cardBlur}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, cardBlur: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SCROLL BEHAVIOR, PARALLAX & AMBIENT MOTION */}
        {activeTab === 'motion' && (
          <div className="space-y-5">
            <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Scroll &amp; Parallax Behavior
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {BACKGROUND_SCROLL_OPTIONS.map((opt) => {
                  const active = scrollMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, bgScrollMode: opt.id }))}
                      className="rounded-[var(--radius)] border p-3 text-left transition-colors hover:border-[var(--accent)]"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      }}
                    >
                      <div className="text-xs font-semibold text-[var(--fg)]">{opt.label}</div>
                      <div className="mt-0.5 text-[10px] leading-snug text-[var(--fg-faint)]">
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>

              {scrollMode === 'parallax' && (
                <div className="space-y-2 border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Parallax Speed (0.25× = slower than page, negative = reverse)</span>
                    <span className="text-[var(--accent)]">{parallaxSpeed.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={-0.5}
                    max={1}
                    step={0.05}
                    value={parallaxSpeed}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        bgParallaxSpeed: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              )}

              {scrollMode !== 'fixed' && (
                <div className="space-y-1.5 border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Simulate Page Scroll (moves live page &amp; preview)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--accent)]">{testScrollY}px</span>
                      {testScrollY > 0 && (
                        <button
                          type="button"
                          onClick={() => handleTestScrollChange(0)}
                          className="text-[10px] text-[var(--fg-faint)] hover:text-[var(--accent)]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1800}
                    step={10}
                    value={testScrollY}
                    onChange={(e) => handleTestScrollChange(Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Ambient CSS Animation
                </div>
                <p className="text-[11px] text-[var(--fg-faint)]">
                  Pure GPU-composited CSS keyframes — automatically paused for{' '}
                  <code>prefers-reduced-motion</code> and frozen cleanly in PDF exports.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BACKGROUND_ANIMATION_OPTIONS.map((opt) => {
                  const active = animationMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, bgAnimation: opt.id }))}
                      className="rounded-[var(--radius)] border p-2.5 text-left transition-colors hover:border-[var(--accent)]"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      }}
                    >
                      <div className="text-xs font-semibold text-[var(--fg)]">{opt.label}</div>
                      <div className="text-[10px] text-[var(--fg-faint)]">{opt.hint}</div>
                    </button>
                  );
                })}
              </div>

              {animationMode !== 'none' && (
                <div className="space-y-1.5 border-t border-[var(--border)] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                    <span>Animation Cycle Duration (Lower = Faster)</span>
                    <span className="text-[var(--accent)]">{animationDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={60}
                    step={1}
                    value={animationDuration}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        bgAnimationDuration: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: ADVANCED MANUAL CSS EDITOR WITH TOOLBAR */}
        {activeTab === 'css' && (
          <CustomCssEditor
            value={draft.customCss || ''}
            liveEnabled={liveCssPreview}
            onChange={(nextCss) => setDraft((prev) => ({ ...prev, customCss: nextCss }))}
            onToggleLive={setLiveCssPreview}
          />
        )}

        {/* Sticky Live WYSIWYG Preview Panel (matches live page mode, procedural SVG, filters, glass & simulated scroll 1:1) */}
        <div className="sticky bottom-0 z-20 -mx-4 -mb-5 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 px-4 py-2.5 backdrop-blur-xs sm:-mx-6 sm:px-6">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
              Live Preview (1:1 WYSIWYG · {editMode.toUpperCase()})
            </span>
            <button
              type="button"
              onClick={() => setPreviewExpanded((v) => !v)}
              className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--accent)] hover:underline"
            >
              {previewExpanded ? (
                <>
                  <span>Minimize</span>
                  <ChevronDown className="h-3 w-3" />
                </>
              ) : (
                <>
                  <span>Show Preview</span>
                  <ChevronUp className="h-3 w-3" />
                </>
              )}
            </button>
          </div>

          {previewExpanded && (
            <div
              ref={previewBoxRef}
              className="relative overflow-hidden rounded-[var(--radius)] border border-[var(--border)] p-3"
            >
              <div
                className="pointer-events-none absolute"
                style={{
                  inset: !previewProceduralConfig && !previewIsTiling && previewScrollPx !== 0 ? '-24px' : '0px',
                  backgroundColor: resolvedDraft.colors.bg,
                  backgroundImage: previewBgLayer.image,
                  backgroundSize: previewBgLayer.size,
                  backgroundPosition:
                    !previewProceduralConfig && previewIsTiling && previewScrollPx !== 0
                      ? `${previewBgLayer.posX} calc(${previewBgLayer.posY} + ${-previewScrollPx}px)`
                      : `${previewBgLayer.posX} ${previewBgLayer.posY}`,
                  backgroundRepeat: previewBgLayer.repeat,
                  backgroundBlendMode:
                    previewBgLayer.blend as CSSProperties['backgroundBlendMode'],
                  filter: previewFilter,
                  transform:
                    !previewProceduralConfig && !previewIsTiling && previewScrollPx !== 0
                      ? `translate3d(0, ${Math.max(
                          -22,
                          Math.min(22, (-testScrollY / 1800) * 22 * previewScrollSpeed * 2)
                        ).toFixed(1)}px, 0)`
                      : undefined,
                }}
              >
                {previewProceduralConfig && (
                  <ProceduralBackgroundSvg
                    config={previewProceduralConfig}
                    width={previewDims.w}
                    height={previewDims.h}
                    yOffset={previewScrollPx}
                    idPrefix="studio-preview"
                    className="site-bg-svg"
                    style={{
                      mixBlendMode:
                        previewBgLayer.blend as CSSProperties['mixBlendMode'],
                    }}
                  />
                )}
              </div>

              <div
                className="relative rounded-[var(--radius)] border px-3 py-2.5 space-y-1"
                style={{
                  backgroundColor:
                    cardOpacity < 0.995
                      ? `color-mix(in srgb, ${resolvedDraft.colors.bgElevated} ${Math.round(cardOpacity * 100)}%, transparent)`
                      : resolvedDraft.colors.bgElevated,
                  backdropFilter: cardBlur > 0 ? `blur(${cardBlur}px)` : undefined,
                  WebkitBackdropFilter: cardBlur > 0 ? `blur(${cardBlur}px)` : undefined,
                  borderColor: resolvedDraft.colors.border,
                  color: resolvedDraft.colors.fg,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="truncate font-mono text-[11px]"
                    style={{ color: resolvedDraft.colors.accent }}
                  >
                    PREVIEW // {draft.name || 'CUSTOM THEME'}
                  </span>
                  <span
                    className="shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      backgroundColor: resolvedDraft.colors.accent,
                      color: accentContrastInk,
                    }}
                  >
                    Auto-Contrast
                  </span>
                </div>
                <p
                  className="line-clamp-1 text-[11px]"
                  style={{ color: resolvedDraft.colors.fgMuted }}
                >
                  Exact live match of your {editMode} palette, procedural geometry, filters &amp;
                  glass.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </SlideOverDrawer>
  );
}
