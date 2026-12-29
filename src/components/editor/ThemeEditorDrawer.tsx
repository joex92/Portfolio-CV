import { useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, Plus, RotateCcw, Sparkles, Star, Trash2 } from 'lucide-react';
import type {
  BackgroundImageFit,
  BackgroundPattern,
  CustomTheme,
  CustomThemeColors,
  ThemeId,
} from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import {
  BACKGROUND_PATTERN_OPTIONS,
  buildBackgroundLayerVars,
  BUILT_IN_THEMES,
  getContrastingInk,
  LOCAL_CUSTOM_THEME_ID,
} from '../../lib/themes';
import { SlideOverDrawer } from './SlideOverDrawer';
import { ImageUploader } from './ImageUploader';

interface ThemeEditorDrawerProps {
  open: boolean;
  isAdmin: boolean;
  ed: EditorUiStrings;
  activeThemeId: ThemeId;
  siteDefaultTheme: ThemeId;
  siteCustomThemes: CustomTheme[];
  localCustomTheme: CustomTheme | null;
  onPreview: (theme: CustomTheme | null) => void;
  onSelectTheme: (id: ThemeId) => void;
  onSaveSiteThemes: (themes: CustomTheme[], setAsDefaultId?: ThemeId) => Promise<void>;
  onSaveLocalTheme: (theme: CustomTheme) => void;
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
  };
}

/** Interactive live-preview Theme Studio drawer for creating/editing site-wide or local custom color palettes. */
export function ThemeEditorDrawer({
  open,
  isAdmin,
  ed,
  activeThemeId,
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CustomTheme>(() =>
    createDraftFromBase(activeThemeId, siteCustomThemes)
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      onPreview(null);
      return;
    }

    if (isAdmin) {
      const existing = siteCustomThemes.find((t) => t.id === activeThemeId);
      if (existing) {
        setEditingId(existing.id);
        setDraft(structuredClone(existing));
      } else {
        setEditingId(null);
        setDraft(createDraftFromBase(activeThemeId, siteCustomThemes));
      }
    } else {
      if (localCustomTheme) {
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
    }
  }, [open, isAdmin, activeThemeId, siteCustomThemes, localCustomTheme, onPreview]);

  // Apply live preview whenever draft changes while drawer is open
  useEffect(() => {
    if (!open) return;
    onPreview(draft);
  }, [open, draft, onPreview]);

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

  /** Updates a single base color token in the theme draft (immediately reflected in live preview). */
  const updateColor = (key: keyof CustomThemeColors, value: string) => {
    setDraft((prev) => ({
      ...prev,
      colors: {
        ...prev.colors,
        [key]: value,
      },
    }));
  };

  /** Copies color tokens, polarity, radius, and texture from a built-in preset into the active draft. */
  const cloneFromPreset = (presetId: string) => {
    const preset = BUILT_IN_THEMES.find((t) => t.id === presetId);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      polarity: preset.polarity,
      radius: preset.radius,
      gridPattern: preset.gridPattern,
      bgSecondary: undefined,
      bgGradientAngle: undefined,
      bgPatternOpacity: undefined,
      bgImageUrl: undefined,
      bgImageFit: undefined,
      colors: { ...preset.colors },
    }));
  };

  /** Resets the draft to create a brand-new custom theme. */
  const startNewTheme = () => {
    setEditingId(null);
    setDraft(createDraftFromBase('studio-dark', siteCustomThemes));
  };

  /** Loads an existing saved site custom theme into the editor draft. */
  const selectExistingCustom = (theme: CustomTheme) => {
    setEditingId(theme.id);
    setDraft(structuredClone(theme));
  };

  /** Saves the custom theme either to `data/portfolio.json` (admin) or to `localStorage` (visitor). */
  const handleSave = async (makeDefault = false) => {
    if (!draft.name.trim()) return;

    const validSecondary =
      draft.bgSecondary && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(draft.bgSecondary)
        ? draft.bgSecondary
        : undefined;

    const normalizedDraft: CustomTheme = {
      ...draft,
      name: draft.name.trim(),
      bgSecondary: validSecondary,
      bgImageUrl: draft.bgImageUrl?.trim() || undefined,
    };

    if (!isAdmin) {
      onSaveLocalTheme({
        ...normalizedDraft,
        id: LOCAL_CUSTOM_THEME_ID,
      });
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
      onSelectTheme(cleaned.id);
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
        onSelectTheme('studio-dark');
      }
      startNewTheme();
    } finally {
      setSaving(false);
    }
  };

  const accentContrastInk = getContrastingInk(draft.colors.accent);
  const previewBgLayer = buildBackgroundLayerVars(draft);
  const patternOpacity =
    typeof draft.bgPatternOpacity === 'number'
      ? draft.bgPatternOpacity
      : draft.gridPattern === 'image'
        ? 0.35
        : draft.polarity === 'dark'
          ? 0.16
          : 0.13;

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
              ? 0.16
              : 0.13
            : prev.bgPatternOpacity,
    }));
  };

  return (
    <SlideOverDrawer
      open={open}
      title={isAdmin ? ed.themeStudioTitle : ed.customizeColorsTitle}
      subtitle={
        isAdmin
          ? 'Live preview — save custom themes to your portfolio for all visitors'
          : 'Live preview — saved locally in your browser'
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
      <div className="space-y-6">
        {/* Saved Custom Site Themes Selector (Admin) */}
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

        {/* Quick-Start from Built-in Presets */}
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

        {/* Name & Description */}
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

        {/* Color Pickers */}
        <div className="space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Color Tokens (Live Preview)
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
                    value={draft.colors[key]}
                    onChange={(e) => updateColor(key, e.target.value)}
                    aria-label={label}
                    className="h-9 w-10 cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    value={draft.colors[key]}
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

        {/* Polarity & Corner Radius */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              Mode Polarity
            </label>
            <select
              value={draft.polarity}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, polarity: e.target.value as 'dark' | 'light' }))
              }
              className="studio-select"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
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

        {/* Visual Background Style Picker (11 options including gradients, textures, and custom image) */}
        <div className="space-y-3 border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              Background Style &amp; Texture
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-faint)]">
              Also appears in Themed PDF export
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {BACKGROUND_PATTERN_OPTIONS.map((opt) => {
              const selected = draft.gridPattern === opt.id;
              const tileLayer = buildBackgroundLayerVars({
                ...draft,
                gridPattern: opt.id,
                bgPatternOpacity:
                  opt.id === draft.gridPattern
                    ? draft.bgPatternOpacity
                    : opt.id === 'image'
                      ? 0.45
                      : draft.polarity === 'dark'
                        ? 0.22
                        : 0.18,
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
                      backgroundColor: draft.colors.bg,
                      backgroundImage: tileLayer.image,
                      backgroundSize: tileLayer.size,
                      backgroundPosition: tileLayer.position,
                      backgroundRepeat: tileLayer.repeat,
                    }}
                  >
                    {opt.id === 'image' && !draft.bgImageUrl && (
                      <ImageIcon className="h-4 w-4 opacity-60" style={{ color: draft.colors.fg }} />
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

          {/* Contextual Background Tuning Controls */}
          {(draft.gridPattern === 'linear-gradient' || draft.gridPattern === 'radial-glow') && (
            <div className="grid grid-cols-1 gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                  {draft.gridPattern === 'linear-gradient'
                    ? 'Second Gradient Color'
                    : 'Ambient Glow Color'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.bgSecondary || draft.colors.accent}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bgSecondary: e.target.value }))
                    }
                    className="h-9 w-10 cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    value={draft.bgSecondary || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^#[0-9a-fA-F]{0,6}$/.test(val)) {
                        setDraft((prev) => ({ ...prev, bgSecondary: val || undefined }));
                      }
                    }}
                    placeholder="Auto from accent"
                    className="studio-input min-h-[34px] flex-1 px-2 font-mono text-xs"
                  />
                </div>
              </div>

              {draft.gridPattern === 'linear-gradient' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                    <span>Gradient Angle</span>
                    <span className="text-[var(--accent)]">{draft.bgGradientAngle ?? 135}°</span>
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
            </div>
          )}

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

          {draft.gridPattern !== 'none' && draft.gridPattern !== 'linear-gradient' && (
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                <span>
                  {draft.gridPattern === 'image' ? 'Background Image Visibility' : 'Texture Intensity'}
                </span>
                <span className="text-[var(--accent)]">{Math.round(patternOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={draft.gridPattern === 'image' ? 0.1 : 0.04}
                max={draft.gridPattern === 'image' ? 1 : 0.6}
                step={0.02}
                value={patternOpacity}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    bgPatternOpacity: Number(e.target.value),
                  }))
                }
                className="w-full accent-[var(--accent)]"
              />
            </div>
          )}
        </div>

        {/* Compact Live Swatch Card Preview over Active Background */}
        <div
          className="rounded-[var(--radius)] border border-[var(--border)] p-4"
          style={{
            backgroundColor: draft.colors.bg,
            backgroundImage: previewBgLayer.image,
            backgroundSize: previewBgLayer.size,
            backgroundPosition: previewBgLayer.position,
            backgroundRepeat: previewBgLayer.repeat,
          }}
        >
          <div
            className="rounded-[var(--radius)] border p-4 space-y-2"
            style={{
              backgroundColor: draft.colors.bgElevated,
              borderColor: draft.colors.border,
              color: draft.colors.fg,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px]" style={{ color: draft.colors.accent }}>
                PREVIEW // {draft.name || 'CUSTOM THEME'}
              </span>
              <span
                className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold"
                style={{
                  backgroundColor: draft.colors.accent,
                  color: accentContrastInk,
                }}
              >
                Auto-Contrast Badge
              </span>
            </div>
            <p className="text-xs" style={{ color: draft.colors.fgMuted }}>
              Derived borders, faint metadata, and accent button ink automatically adjust for crisp
              readability across web views and themed PDF exports.
            </p>
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
}
