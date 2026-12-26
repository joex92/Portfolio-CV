import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import type { I18nConfig, PortfolioData, TranslationPack } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import {
  autoTranslatePortfolio,
  computeTranslationCoverage,
  createEmptyTranslationPack,
  getLanguageOption,
  SUPPORTED_LANGUAGES,
} from '../../lib/i18n';
import { SlideOverDrawer } from './SlideOverDrawer';

interface TranslationsDrawerProps {
  open: boolean;
  portfolio: PortfolioData;
  ed: EditorUiStrings;
  onClose: () => void;
  onSaveI18n: (i18n: I18nConfig, message?: string) => Promise<void>;
}

/** YouTube-subtitles-inspired Translations Studio for managing manual tracks, JSON track uploads, and auto-translation drafts. */
export function TranslationsDrawer({
  open,
  portfolio,
  ed,
  onClose,
  onSaveI18n,
}: TranslationsDrawerProps) {
  const [i18nDraft, setI18nDraft] = useState<I18nConfig>(() => structuredClone(portfolio.i18n));
  const [newLangCode, setNewLangCode] = useState('es');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [trackDraft, setTrackDraft] = useState<TranslationPack | null>(null);
  const [trackTab, setTrackTab] = useState<'profile' | 'projects' | 'cv'>('profile');
  const [translatingMode, setTranslatingMode] = useState<'missing' | 'all' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setI18nDraft(structuredClone(portfolio.i18n));
    setEditingCode(null);
    setTrackDraft(null);
    setError(null);
  }, [open, portfolio.i18n]);

  /** Persists updated `i18n` configuration or translation tracks to `data/portfolio.json`. */
  const handleSaveSettings = async (nextI18n: I18nConfig, msg = 'Translation settings saved.') => {
    setSaving(true);
    setError(null);
    try {
      await onSaveI18n(nextI18n, msg);
      setI18nDraft(structuredClone(nextI18n));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save translations.');
    } finally {
      setSaving(false);
    }
  };

  /** Opens the side-by-side field editor for a specific target language track. */
  const openTrackEditor = (code: string) => {
    const existing = i18nDraft.translations[code];
    setTrackDraft(existing ? structuredClone(existing) : createEmptyTranslationPack(code));
    setEditingCode(code);
    setTrackTab('profile');
    setError(null);
  };

  /** Starts a new manual translation track for the currently selected language dropdown value. */
  const handleAddLanguageTrack = () => {
    if (!newLangCode || newLangCode === i18nDraft.defaultLanguage) return;
    openTrackEditor(newLangCode);
  };

  /** Confirms and deletes a saved language translation track. */
  const handleDeleteTrack = async (code: string) => {
    const pack = i18nDraft.translations[code];
    if (!pack) return;
    if (!window.confirm(`Delete "${pack.label}" (${code}) translation track?`)) return;
    const next = structuredClone(i18nDraft);
    delete next.translations[code];
    await handleSaveSettings(next, `Deleted ${pack.label} translation.`);
  };

  /** Exports a single translation track as a downloadable `translation-<code>.json` file. */
  const handleDownloadTrack = (pack: TranslationPack) => {
    const blob = new Blob([JSON.stringify(pack, null, 2) + '\n'], {
      type: 'application/json; charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${pack.languageCode}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  /** Parses and imports an uploaded `translation-*.json` file as a curated language track. */
  const handleUploadTrack = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setError(null);
    try {
      const parsed = JSON.parse(await file.text()) as Partial<TranslationPack>;
      if (!parsed.languageCode || typeof parsed.languageCode !== 'string') {
        throw new Error('Translation JSON must include a "languageCode" field (e.g. "es", "fr").');
      }
      const normalized: TranslationPack = {
        ...createEmptyTranslationPack(parsed.languageCode, parsed.label, 'manual'),
        ...parsed,
        languageCode: parsed.languageCode.trim(),
        label: parsed.label?.trim() || getLanguageOption(parsed.languageCode).nativeName,
        source: parsed.source || 'manual',
        updatedAt: new Date().toISOString(),
        profile: parsed.profile || {},
        categories: parsed.categories || {},
        projects: parsed.projects || {},
        cvSections: parsed.cvSections || {},
      };
      const next = structuredClone(i18nDraft);
      next.translations[normalized.languageCode] = normalized;
      await handleSaveSettings(next, `Uploaded ${normalized.label} translation track.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid translation JSON file.');
    }
  };

  /** Calls `/api/translate` to auto-fill either untranslated fields or all fields in the open draft track. */
  const handleAutoFillTrack = async (onlyMissing: boolean) => {
    if (!trackDraft) return;
    setTranslatingMode(onlyMissing ? 'missing' : 'all');
    setError(null);
    try {
      const { pack } = await autoTranslatePortfolio(portfolio, trackDraft.languageCode, {
        existingPack: trackDraft,
        onlyMissing,
        sourceTag: 'auto-edited',
      });
      setTrackDraft(pack);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Online translation failed.');
    } finally {
      setTranslatingMode(null);
    }
  };

  /** Saves the currently edited language track back into `portfolio.i18n.translations`. */
  const handleSaveCurrentTrack = async () => {
    if (!trackDraft || !editingCode) return;
    const next = structuredClone(i18nDraft);
    next.translations[editingCode] = {
      ...trackDraft,
      updatedAt: new Date().toISOString(),
    };
    await handleSaveSettings(next, `Saved ${trackDraft.label} translation.`);
    setEditingCode(null);
    setTrackDraft(null);
  };

  const existingTracks = Object.values(i18nDraft.translations || {});
  const availableToAdd = SUPPORTED_LANGUAGES.filter(
    (l) => l.code !== i18nDraft.defaultLanguage && !i18nDraft.translations[l.code]
  );

  // Keep the "Add Track" language selector pointing to a valid available language
  useEffect(() => {
    if (availableToAdd.length > 0 && !availableToAdd.some((l) => l.code === newLangCode)) {
      setNewLangCode(availableToAdd[0].code);
    }
  }, [availableToAdd, newLangCode]);

  // =========================================================================
  // Track Editor View (Manual Editing + Auto-Translate Draft)
  // =========================================================================
  if (editingCode && trackDraft) {
    const allCategories = Array.from(
      new Set([...portfolio.categories, ...portfolio.projects.map((p) => p.category).filter(Boolean)])
    );

    return (
      <SlideOverDrawer
        open={open}
        title={`Edit Translation: ${trackDraft.label} (${trackDraft.languageCode})`}
        subtitle="Edit manually or auto-translate empty fields, then polish before saving"
        onClose={onClose}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setEditingCode(null);
                setTrackDraft(null);
              }}
              className="studio-btn mr-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{ed.allLanguages}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadTrack(trackDraft)}
              className="studio-btn"
              title="Download this translation track as JSON"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export Track</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveCurrentTrack()}
              className="studio-btn studio-btn-accent"
            >
              {saving ? ed.saving : ed.saveTranslation}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          {/* Auto-translate actions */}
          <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
            <button
              type="button"
              disabled={translatingMode !== null}
              onClick={() => void handleAutoFillTrack(true)}
              className="studio-btn studio-btn-accent min-h-[34px] text-xs"
            >
              {translatingMode === 'missing' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              <span>{ed.autoTranslateEmpty}</span>
            </button>

            <button
              type="button"
              disabled={translatingMode !== null}
              onClick={() => void handleAutoFillTrack(false)}
              className="studio-btn min-h-[34px] text-xs"
            >
              {translatingMode === 'all' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              )}
              <span>{ed.retranslateAll}</span>
            </button>

            <div className="ml-auto flex items-center gap-2">
              <label className="font-mono text-[11px] text-[var(--fg-faint)]">Label:</label>
              <input
                type="text"
                value={trackDraft.label}
                onChange={(e) => setTrackDraft({ ...trackDraft, label: e.target.value })}
                className="studio-input min-h-[32px] w-32 px-2 text-xs"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--fg)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
              <span>{error}</span>
            </div>
          )}

          {/* Section Tabs */}
          <div className="flex gap-1.5 border-b border-[var(--border)] pb-3">
            {(
              [
                ['profile', 'Profile & Categories'],
                ['projects', `Projects (${portfolio.projects.length})`],
                ['cv', `CV Sections (${portfolio.cvSections.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTrackTab(key)}
                className="studio-btn min-h-[32px] px-3 text-xs"
                style={
                  trackTab === key
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-fg)',
                        borderColor: 'var(--accent)',
                      }
                    : undefined
                }
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: Profile & Categories */}
          {trackTab === 'profile' && (
            <div className="space-y-4">
              <TranslationField
                label="Tagline"
                original={portfolio.profile.tagline}
                value={trackDraft.profile.tagline || ''}
                onChange={(v) =>
                  setTrackDraft({ ...trackDraft, profile: { ...trackDraft.profile, tagline: v } })
                }
              />

              <TranslationField
                label="Roles (comma-separated)"
                original={portfolio.profile.roles.join(', ')}
                value={(trackDraft.profile.roles || []).join(', ')}
                onChange={(v) =>
                  setTrackDraft({
                    ...trackDraft,
                    profile: {
                      ...trackDraft.profile,
                      roles: v
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />

              <TranslationField
                label="Location"
                original={portfolio.profile.location}
                value={trackDraft.profile.location || ''}
                onChange={(v) =>
                  setTrackDraft({ ...trackDraft, profile: { ...trackDraft.profile, location: v } })
                }
              />

              <TranslationField
                label="Availability Label"
                original={portfolio.profile.availability.label}
                value={trackDraft.profile.availabilityLabel || ''}
                onChange={(v) =>
                  setTrackDraft({
                    ...trackDraft,
                    profile: { ...trackDraft.profile, availabilityLabel: v },
                  })
                }
              />

              <TranslationField
                label="Bio (Markdown)"
                original={portfolio.profile.bioMarkdown}
                value={trackDraft.profile.bioMarkdown || ''}
                multiline
                onChange={(v) =>
                  setTrackDraft({
                    ...trackDraft,
                    profile: { ...trackDraft.profile, bioMarkdown: v },
                  })
                }
              />

              <div className="space-y-2 border-t border-[var(--border)] pt-4">
                <div className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  Category Labels
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {allCategories.map((cat) => (
                    <TranslationField
                      key={cat}
                      label={cat}
                      original={cat}
                      value={trackDraft.categories[cat] || ''}
                      onChange={(v) =>
                        setTrackDraft({
                          ...trackDraft,
                          categories: { ...trackDraft.categories, [cat]: v },
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Projects */}
          {trackTab === 'projects' && (
            <div className="space-y-5">
              {portfolio.projects.map((proj) => {
                const tr = trackDraft.projects[proj.id] || {};
                const updateProj = (patch: Partial<typeof tr>) => {
                  setTrackDraft({
                    ...trackDraft,
                    projects: {
                      ...trackDraft.projects,
                      [proj.id]: { ...tr, ...patch },
                    },
                  });
                };

                return (
                  <div
                    key={proj.id}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                  >
                    <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                      {proj.title} ({proj.year || '—'})
                    </div>
                    <TranslationField
                      label="Title"
                      original={proj.title}
                      value={tr.title || ''}
                      onChange={(v) => updateProj({ title: v })}
                    />
                    <TranslationField
                      label="Role"
                      original={proj.role}
                      value={tr.role || ''}
                      onChange={(v) => updateProj({ role: v })}
                    />
                    <TranslationField
                      label="Summary"
                      original={proj.summary}
                      value={tr.summary || ''}
                      onChange={(v) => updateProj({ summary: v })}
                    />
                    <TranslationField
                      label="Description (Markdown)"
                      original={proj.descriptionMarkdown}
                      value={tr.descriptionMarkdown || ''}
                      multiline
                      onChange={(v) => updateProj({ descriptionMarkdown: v })}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: CV Sections */}
          {trackTab === 'cv' && (
            <div className="space-y-5">
              {portfolio.cvSections.map((sec) => {
                const sTr = trackDraft.cvSections[sec.id] || {};
                const updateSec = (patch: Partial<typeof sTr>) => {
                  setTrackDraft({
                    ...trackDraft,
                    cvSections: {
                      ...trackDraft.cvSections,
                      [sec.id]: { ...sTr, ...patch },
                    },
                  });
                };

                return (
                  <div
                    key={sec.id}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                  >
                    <TranslationField
                      label="Section Heading"
                      original={sec.title}
                      value={sTr.title || ''}
                      onChange={(v) => updateSec({ title: v })}
                    />

                    {sec.type === 'skills'
                      ? sec.skillGroups.map((grp) => {
                          const gTr = sTr.skillGroups?.[grp.id] || {};
                          return (
                            <TranslationField
                              key={grp.id}
                              label={`Skill Group: ${grp.label}`}
                              original={grp.label}
                              value={gTr.label || ''}
                              onChange={(v) =>
                                updateSec({
                                  skillGroups: {
                                    ...(sTr.skillGroups || {}),
                                    [grp.id]: { ...gTr, label: v },
                                  },
                                })
                              }
                            />
                          );
                        })
                      : sec.items.map((item) => {
                          const iTr = sTr.items?.[item.id] || {};
                          const updateItem = (patch: Partial<typeof iTr>) => {
                            updateSec({
                              items: {
                                ...(sTr.items || {}),
                                [item.id]: { ...iTr, ...patch },
                              },
                            });
                          };
                          return (
                            <div
                              key={item.id}
                              className="space-y-2.5 border-t border-[var(--border)] pt-3"
                            >
                              <div className="font-mono text-[11px] font-semibold text-[var(--fg)]">
                                {item.title}
                              </div>
                              <TranslationField
                                label="Title"
                                original={item.title}
                                value={iTr.title || ''}
                                onChange={(v) => updateItem({ title: v })}
                              />
                              <TranslationField
                                label="Organization"
                                original={item.organization}
                                value={iTr.organization || ''}
                                onChange={(v) => updateItem({ organization: v })}
                              />
                              <TranslationField
                                label="Description (Markdown)"
                                original={item.descriptionMarkdown}
                                value={iTr.descriptionMarkdown || ''}
                                multiline
                                onChange={(v) => updateItem({ descriptionMarkdown: v })}
                              />
                            </div>
                          );
                        })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </SlideOverDrawer>
    );
  }

  // =========================================================================
  // Overview View (Manage Languages, Upload Tracks, Toggle Auto-Translate)
  // =========================================================================
  return (
    <SlideOverDrawer
      open={open}
      title={ed.translationsTitle}
      subtitle={ed.translationsSubtitle}
      onClose={onClose}
      footer={
        <button type="button" onClick={onClose} className="studio-btn">
          {ed.close}
        </button>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--fg)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
            <span>{error}</span>
          </div>
        )}

        {/* Base Language & Visitor Auto-Translate Toggle */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <Globe className="h-4 w-4" />
            <span>Language Settings</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs text-[var(--fg-muted)]">
                {ed.originalLangLabel}
              </label>
              <select
                value={i18nDraft.defaultLanguage}
                onChange={(e) => {
                  const nextLang = e.target.value;
                  const next: I18nConfig = {
                    ...i18nDraft,
                    defaultLanguage: nextLang,
                    visitorDefaultLanguage:
                      i18nDraft.visitorDefaultLanguage === nextLang
                        ? 'original'
                        : i18nDraft.visitorDefaultLanguage || 'original',
                  };
                  void handleSaveSettings(
                    next,
                    `Original language set to ${getLanguageOption(nextLang).nativeName}.`
                  );
                }}
                className="studio-select"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--fg-faint)]">
                Source language your portfolio content is written in.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs text-[var(--fg-muted)]">
                {ed.defaultVisitorLangLabel}
              </label>
              <select
                value={i18nDraft.visitorDefaultLanguage || 'original'}
                onChange={(e) => {
                  const next: I18nConfig = {
                    ...i18nDraft,
                    visitorDefaultLanguage: e.target.value,
                  };
                  void handleSaveSettings(next, 'Default visitor language updated.');
                }}
                className="studio-select"
              >
                <option value="original">
                  Same as Original ({getLanguageOption(i18nDraft.defaultLanguage).nativeName})
                </option>
                <option value="browser">Auto-detect Visitor Browser Language</option>
                <optgroup label="Always Open In Specific Language">
                  {SUPPORTED_LANGUAGES.filter((l) => l.code !== i18nDraft.defaultLanguage).map(
                    (l) => {
                      const hasManual = Boolean(i18nDraft.translations[l.code]);
                      return (
                        <option key={l.code} value={l.code}>
                          {l.nativeName} ({hasManual ? 'Curated Track' : 'Auto-Translate'})
                        </option>
                      );
                    }
                  )}
                </optgroup>
              </select>
              <p className="text-[11px] text-[var(--fg-faint)]">
                Language first-time visitors see before picking their own.
              </p>
            </div>
          </div>

          <div className="border-t border-[var(--border)] pt-3">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--fg)]">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={i18nDraft.autoTranslateEnabled}
                onChange={(e) => {
                  const next = { ...i18nDraft, autoTranslateEnabled: e.target.checked };
                  void handleSaveSettings(
                    next,
                    e.target.checked
                      ? 'Visitor auto-translation enabled.'
                      : 'Visitor auto-translation disabled.'
                  );
                }}
              />
              <span>
                <strong>Allow Visitor Auto-Translate</strong>
                <span className="mt-0.5 block text-[11px] text-[var(--fg-faint)]">
                  Visitors can auto-translate to any language without a manual track (cached on
                  server).
                </span>
              </span>
            </label>
          </div>
        </section>

        {/* Add or Upload Manual Translation Track */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            Add or Upload a Translation Track
          </div>
          <p className="text-xs text-[var(--fg-muted)]">
            Just like YouTube subtitles: add a language to edit manually (or seed from
            auto-translation), or upload a previously exported <code>translation-*.json</code> file.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={newLangCode}
              onChange={(e) => setNewLangCode(e.target.value)}
              className="studio-select min-h-[36px] w-auto flex-1"
            >
              {availableToAdd.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.englishName} ({l.code})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAddLanguageTrack}
              disabled={availableToAdd.length === 0}
              className="studio-btn studio-btn-accent"
            >
              <Plus className="h-4 w-4" />
              <span>{ed.createTrack}</span>
            </button>

            <input
              ref={uploadRef}
              type="file"
              accept="application/json,.json"
              onChange={handleUploadTrack}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="studio-btn"
            >
              <Upload className="h-4 w-4 text-[var(--accent)]" />
              <span>{ed.uploadJson}</span>
            </button>
          </div>
        </section>

        {/* Saved Translation Tracks List */}
        <section className="space-y-2.5">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Saved Manual / Edited Tracks ({existingTracks.length})
          </div>

          {existingTracks.length === 0 ? (
            <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] p-5 text-center font-mono text-xs text-[var(--fg-faint)]">
              No manual translation tracks yet. Add one above or rely on visitor auto-translate.
            </div>
          ) : (
            <div className="space-y-2">
              {existingTracks.map((pack) => {
                const cov = computeTranslationCoverage(portfolio, pack);
                return (
                  <div
                    key={pack.languageCode}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--fg)]">{pack.label}</span>
                        <span className="studio-tag uppercase">{pack.languageCode}</span>
                        <span className="font-mono text-[10px] uppercase text-[var(--accent)]">
                          {pack.source === 'manual' ? 'Manual' : 'Auto-Edited'}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[var(--fg-faint)]">
                        {cov.translated}/{cov.total} fields ({cov.percent}%)
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openTrackEditor(pack.languageCode)}
                        className="studio-btn min-h-[32px] px-2.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadTrack(pack)}
                        className="studio-btn min-h-[32px] px-2 text-xs"
                        title="Download JSON track"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTrack(pack.languageCode)}
                        className="studio-btn studio-btn-danger min-h-[32px] px-2 text-xs"
                        title="Delete track"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </SlideOverDrawer>
  );
}

interface TranslationFieldProps {
  label: string;
  original: string;
  value: string;
  multiline?: boolean;
  onChange: (next: string) => void;
}

/** Reusable reference-plus-input field showing the original text above its editable translation. */
function TranslationField({
  label,
  original,
  value,
  multiline = false,
  onChange,
}: TranslationFieldProps) {
  if (!original.trim()) return null;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
          {label}
        </span>
      </div>
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[11px] text-[var(--fg-faint)] whitespace-pre-wrap break-words">
        {original}
      </div>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          placeholder="Leave blank to fall back to original text…"
          className="studio-textarea min-h-[84px] font-mono text-xs"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Leave blank to fall back to original text…"
          className="studio-input min-h-[36px] text-xs"
        />
      )}
    </div>
  );
}
