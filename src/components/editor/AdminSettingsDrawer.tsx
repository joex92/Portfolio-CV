import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  HardDrive,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { AuthState, I18nConfig, PortfolioData, StorageStats, ThemeId } from '../../types/portfolio';
import type { ThemeDefinition } from '../../lib/themes';
import { getLanguageOption, SUPPORTED_LANGUAGES } from '../../lib/i18n';
import { EDITOR_UI_LANG_OPTIONS, type EditorUiStrings } from '../../lib/editorUi';
import { SlideOverDrawer } from './SlideOverDrawer';
import { fetchStorageStats } from '../../lib/api';
import { formatBytes } from '../../lib/imageUpload';

interface AdminSettingsDrawerProps {
  open: boolean;
  portfolio: PortfolioData;
  auth: AuthState;
  themes: ThemeDefinition[];
  uiLangPref: string;
  ed: EditorUiStrings;
  onChangeUiLangPref: (pref: string) => void;
  onClose: () => void;
  onSaveMeta: (
    siteTitle: string,
    defaultTheme: ThemeId,
    languageDefaults: Pick<I18nConfig, 'defaultLanguage' | 'visitorDefaultLanguage'>
  ) => Promise<void>;
  onImportJson: (parsed: unknown) => Promise<void>;
  onLogout: () => Promise<void>;
}

/** Slide-over drawer for stealth access info, site defaults, UI language, JSON backup/restore, and AlwaysData RAM/disk metrics. */
export function AdminSettingsDrawer({
  open,
  portfolio,
  auth,
  themes,
  uiLangPref,
  ed,
  onChangeUiLangPref,
  onClose,
  onSaveMeta,
  onImportJson,
  onLogout,
}: AdminSettingsDrawerProps) {
  const [siteTitle, setSiteTitle] = useState(portfolio.meta.siteTitle);
  const [defaultTheme, setDefaultTheme] = useState<ThemeId>(portfolio.meta.defaultTheme);
  const [originalLang, setOriginalLang] = useState(portfolio.i18n.defaultLanguage || 'en');
  const [visitorDefaultLang, setVisitorDefaultLang] = useState(
    portfolio.i18n.visitorDefaultLanguage || 'original'
  );
  const [storage, setStorage] = useState<StorageStats | null>(null);
  const [loadingStorage, setLoadingStorage] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  /** Fetches current disk usage (`uploads/` + `portfolio.json`) and live Bun server RSS telemetry. */
  const loadStorage = async () => {
    setLoadingStorage(true);
    try {
      const stats = await fetchStorageStats();
      setStorage(stats);
    } catch {
      setStorage(null);
    } finally {
      setLoadingStorage(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setSiteTitle(portfolio.meta.siteTitle);
    setDefaultTheme(portfolio.meta.defaultTheme);
    setOriginalLang(portfolio.i18n.defaultLanguage || 'en');
    setVisitorDefaultLang(portfolio.i18n.visitorDefaultLanguage || 'original');
    setImportError(null);
    setCopiedUrl(false);
    void loadStorage();
  }, [
    open,
    portfolio.meta.siteTitle,
    portfolio.meta.defaultTheme,
    portfolio.i18n.defaultLanguage,
    portfolio.i18n.visitorDefaultLanguage,
  ]);

  /** Parses an uploaded JSON backup file and sends it to `/api/import/json` for schema-validated restore. */
  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setImportError(null);
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await onImportJson(parsed);
      await loadStorage();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid portfolio JSON file.');
    } finally {
      setImporting(false);
    }
  };

  /** Persists updated browser tab title, default theme, original language, and default visitor language. */
  const handleSaveMeta = async () => {
    setSavingMeta(true);
    try {
      await onSaveMeta(siteTitle.trim() || portfolio.profile.name, defaultTheme, {
        defaultLanguage: originalLang,
        visitorDefaultLanguage: visitorDefaultLang,
      });
    } finally {
      setSavingMeta(false);
    }
  };

  const secretAdminUrl =
    typeof window !== 'undefined' && auth.adminPath
      ? `${window.location.origin}${auth.adminPath}`
      : auth.adminPath || '/admin';

  /** Copies the secret `ADMIN_PATH` bookmark URL to the user's clipboard. */
  const handleCopyAdminUrl = async () => {
    try {
      await navigator.clipboard.writeText(secretAdminUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors on insecure context
    }
  };

  const selectableThemes = themes.filter((t) => t.id !== 'local-custom');

  return (
    <SlideOverDrawer
      open={open}
      title={ed.settingsTitle}
      subtitle={ed.settingsSubtitle}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              onClose();
              void onLogout();
            }}
            className="studio-btn studio-btn-danger mr-auto"
          >
            <LogOut className="h-4 w-4" />
            <span>{ed.signOut}</span>
          </button>
          <button type="button" onClick={onClose} className="studio-btn">
            {ed.close}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Stealth Admin Access Guide */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <ShieldCheck className="h-4 w-4" />
            <span>{ed.hiddenAdminAccess}</span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
            No login button is shown to public visitors. Use any of these private ways to open
            Edit Mode:
          </p>

          <div className="space-y-2">
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                1. Secret Bookmark URL (set via ADMIN_PATH in .env)
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-xs text-[var(--fg)]">
                  {secretAdminUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyAdminUrl()}
                  className="studio-btn min-h-[28px] shrink-0 px-2 text-xs"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono text-[11px]">
              <div className="rounded-[var(--radius)] border border-[var(--border)] p-2.5">
                <div className="text-[10px] uppercase text-[var(--fg-faint)]">
                  2. Keyboard Shortcut
                </div>
                <div className="mt-0.5 text-[var(--fg)]">
                  {auth.shortcutEnabled !== false
                    ? 'Ctrl + Shift + E (⌘⇧E)'
                    : 'Disabled (ADMIN_SHORTCUT=false)'}
                </div>
              </div>
              <div className="rounded-[var(--radius)] border border-[var(--border)] p-2.5">
                <div className="text-[10px] uppercase text-[var(--fg-faint)]">
                  3. Mobile Gesture
                </div>
                <div className="mt-0.5 text-[var(--fg)]">Tap footer © line 5× fast</div>
              </div>
            </div>
          </div>
        </section>

        {/* Site Settings */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            {ed.siteConfig}
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-xs text-[var(--fg-muted)]">
              {ed.browserTabTitle}
            </label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="studio-input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs text-[var(--fg-muted)]">
              {ed.defaultThemeLabel}
            </label>
            <select
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as ThemeId)}
              className="studio-select"
            >
              {selectableThemes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.builtIn ? t.polarity : `custom · ${t.polarity}`})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs text-[var(--fg-muted)]">
                {ed.originalLangLabel}
              </label>
              <select
                value={originalLang}
                onChange={(e) => {
                  const nextLang = e.target.value;
                  setOriginalLang(nextLang);
                  if (visitorDefaultLang === nextLang) {
                    setVisitorDefaultLang('original');
                  }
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
                Language your bio, projects &amp; CV are written in.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs text-[var(--fg-muted)]">
                {ed.defaultVisitorLangLabel}
              </label>
              <select
                value={visitorDefaultLang}
                onChange={(e) => setVisitorDefaultLang(e.target.value)}
                className="studio-select"
              >
                <option value="original">
                  Same as Original ({getLanguageOption(originalLang).nativeName})
                </option>
                <option value="browser">Auto-detect Visitor Browser Language</option>
                <optgroup label="Always Open In Specific Language">
                  {SUPPORTED_LANGUAGES.filter((l) => l.code !== originalLang).map((l) => {
                    const hasManual = Boolean(portfolio.i18n.translations[l.code]);
                    return (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} ({hasManual ? 'Curated Track' : 'Auto-Translate'})
                      </option>
                    );
                  })}
                </optgroup>
              </select>
              <p className="text-[11px] text-[var(--fg-faint)]">
                Initial language shown to first-time visitors.
              </p>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-[var(--border)] pt-3">
            <label className="block font-mono text-xs text-[var(--fg-muted)]">
              {ed.editorUiLangLabel}
            </label>
            <select
              value={uiLangPref}
              onChange={(e) => onChangeUiLangPref(e.target.value)}
              className="studio-select"
            >
              {EDITOR_UI_LANG_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.code === 'follow' ? ed.uiLangFollowSite : opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--fg-faint)]">{ed.editorUiLangHint}</p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={savingMeta}
              onClick={() => void handleSaveMeta()}
              className="studio-btn studio-btn-accent"
            >
              {savingMeta ? ed.saving : ed.saveSettings}
            </button>
          </div>
        </section>

        {/* JSON Backup Export / Import */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              {ed.jsonBackupHeading}
            </div>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Download <code>data/portfolio.json</code> (including custom themes &amp; translation
              tracks) or restore a previously exported snapshot.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/export/json"
              download
              className="studio-btn studio-btn-accent no-underline"
            >
              <Download className="h-4 w-4" />
              <span>{ed.exportJsonBackup}</span>
            </a>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => fileRef.current?.click()}
              className="studio-btn"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 text-[var(--accent)]" />
              )}
              <span>{ed.importJsonBackup}</span>
            </button>
          </div>

          {importError && (
            <div className="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--fg)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
              <span>{importError}</span>
            </div>
          )}
        </section>

        {/* Disk Quota Tracker */}
        <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              <HardDrive className="h-4 w-4" />
              <span>{ed.storageHeading}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadStorage()}
              disabled={loadingStorage}
              className="studio-btn min-h-[28px] px-2 text-xs"
              title="Refresh storage stats"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingStorage ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {storage ? (
            <div className="space-y-4">
              {/* Disk Quota (1 GB AlwaysData shared disk) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--fg-muted)]">Disk (Uploads + JSON)</span>
                  <span className="text-[var(--fg)]">
                    {formatBytes(storage.totalBytes)} / {formatBytes(storage.quotaBytes)} (
                    {storage.usedPercent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-subtle)]">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${Math.max(1, storage.usedPercent)}%`,
                      backgroundColor:
                        storage.usedPercent > 80 ? 'var(--danger)' : 'var(--accent)',
                    }}
                  />
                </div>
              </div>

              {/* Live Server RAM (256 MB AlwaysData Free Tier limit) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--fg-muted)]">Live Server Memory (RSS)</span>
                  <span className="text-[var(--fg)]">
                    {formatBytes(storage.ramRssBytes)} / {formatBytes(storage.ramLimitBytes)} (
                    {storage.ramUsedPercent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-subtle)]">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${Math.max(2, storage.ramUsedPercent)}%`,
                      backgroundColor:
                        storage.ramUsedPercent > 80 ? 'var(--danger)' : 'var(--success)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-[var(--radius)] border border-[var(--border)] p-2.5">
                  <div className="text-[10px] uppercase text-[var(--fg-faint)]">Uploads Folder</div>
                  <div className="mt-0.5 font-semibold text-[var(--fg)]">
                    {formatBytes(storage.uploadsBytes)} ({storage.uploadsCount} files)
                  </div>
                </div>
                <div className="rounded-[var(--radius)] border border-[var(--border)] p-2.5">
                  <div className="text-[10px] uppercase text-[var(--fg-faint)]">
                    portfolio.json
                  </div>
                  <div className="mt-0.5 font-semibold text-[var(--fg)]">
                    {formatBytes(storage.dataBytes)}
                  </div>
                </div>
              </div>
              <p className="font-mono text-[11px] text-[var(--fg-faint)]">
                Reference targets AlwaysData Free Tier (1 GB shared disk / 256 MB RAM / 0.25 CPU).
              </p>
            </div>
          ) : (
            <p className="font-mono text-xs text-[var(--fg-faint)]">Loading storage metrics…</p>
          )}
        </section>
      </div>
    </SlideOverDrawer>
  );
}
