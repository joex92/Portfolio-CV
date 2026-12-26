import { useEffect, useState } from 'react';
import { Copy, Plus, RotateCcw, Sparkles, Star, Trash2 } from 'lucide-react';
import type { CustomTheme, CustomThemeColors, ThemeId } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import {
  BUILT_IN_THEMES,
  getContrastingInk,
  LOCAL_CUSTOM_THEME_ID,
} from '../../lib/themes';
import { SlideOverDrawer } from './SlideOverDrawer';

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

    if (!isAdmin) {
      onSaveLocalTheme({
        ...draft,
        id: LOCAL_CUSTOM_THEME_ID,
        name: draft.name.trim(),
      });
      onClose();
      return;
    }

    setSaving(true);
    try {
      const cleaned: CustomTheme = {
        ...draft,
        id: editingId || `custom-${Date.now().toString(36)}`,
        name: draft.name.trim(),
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

        {/* Polarity, Radius & Background Pattern */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              Backdrop Texture
            </label>
            <select
              value={draft.gridPattern}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  gridPattern: e.target.value as CustomTheme['gridPattern'],
                }))
              }
              className="studio-select"
            >
              <option value="dots">Technical Dots</option>
              <option value="grid">Drafting Grid</option>
              <option value="none">Solid Clean</option>
            </select>
          </div>
        </div>

        {/* Compact Live Swatch Card Preview */}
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
            readability across web views.
          </p>
        </div>
      </div>
    </SlideOverDrawer>
  );
}
