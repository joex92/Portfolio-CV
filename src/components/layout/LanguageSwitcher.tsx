import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Languages, Loader2, Sparkles } from 'lucide-react';
import type { I18nConfig } from '../../types/portfolio';
import { getLanguageOption, SUPPORTED_LANGUAGES } from '../../lib/i18n';
import type { TranslationMode } from '../../hooks/useLanguage';

interface LanguageSwitcherProps {
  i18n: I18nConfig;
  activeLang: string;
  mode: TranslationMode;
  translating: boolean;
  isAdmin: boolean;
  manageLabel?: string;
  onSelectLanguage: (code: string) => void;
  onOpenTranslationsStudio: () => void;
}

/** YouTube-subtitles-style language popover listing Original, Curated/Manual tracks, and Online Auto-Translate languages. */
export function LanguageSwitcher({
  i18n,
  activeLang,
  mode,
  translating,
  isAdmin,
  manageLabel = 'Manage Translations…',
  onSelectLanguage,
  onOpenTranslationsStudio,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const defaultLang = i18n.defaultLanguage || 'en';
  const defaultOpt = getLanguageOption(defaultLang);
  const manualPacks = Object.values(i18n.translations || {});
  const manualCodes = new Set([
    defaultLang.toLowerCase(),
    ...manualPacks.map((p) => p.languageCode.toLowerCase()),
  ]);

  const autoOptions = SUPPORTED_LANGUAGES.filter(
    (l) => !manualCodes.has(l.code.toLowerCase())
  );

  // Hide switcher completely only if there are no manual tracks, auto-translate is off, and not admin
  if (manualPacks.length === 0 && !i18n.autoTranslateEnabled && !isAdmin) {
    return null;
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="studio-btn px-2.5"
        aria-expanded={open}
        aria-haspopup="menu"
        title="Switch language or auto-translate"
      >
        {translating ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
        ) : (
          <Globe className="h-4 w-4 text-[var(--accent)]" />
        )}
        <span className="font-mono text-xs uppercase">{activeLang.split('-')[0]}</span>
        {mode === 'auto' && !translating && (
          <Sparkles className="hidden h-3 w-3 text-[var(--accent)] sm:inline" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="studio-card absolute right-0 top-[calc(100%+6px)] z-50 max-h-[75vh] w-72 overflow-y-auto p-1.5"
          style={{ boxShadow: 'var(--shadow-drawer)' }}
        >
          <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
            Original Language
          </div>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={mode === 'original'}
            onClick={() => {
              onSelectLanguage(defaultLang);
              setOpen(false);
            }}
            className="flex w-full items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 py-2 text-left text-xs"
            style={{
              backgroundColor: mode === 'original' ? 'var(--accent-soft)' : 'transparent',
              border: mode === 'original' ? '1px solid var(--accent)' : '1px solid transparent',
            }}
          >
            <div>
              <span className="font-semibold text-[var(--fg)]">{defaultOpt.nativeName}</span>
              <span className="ml-1.5 font-mono text-[10px] uppercase text-[var(--fg-faint)]">
                Original
              </span>
            </div>
            {mode === 'original' && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
          </button>

          {manualPacks.length > 0 && (
            <>
              <div className="my-1.5 border-t border-[var(--border)]" />
              <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
                Translations ({manualPacks.length})
              </div>
              <div className="flex flex-col gap-0.5">
                {manualPacks.map((pack) => {
                  const active =
                    mode === 'manual' &&
                    activeLang.toLowerCase() === pack.languageCode.toLowerCase();
                  return (
                    <button
                      key={pack.languageCode}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectLanguage(pack.languageCode);
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-[var(--radius)] px-2.5 py-2 text-left text-xs"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                        border: active ? '1px solid var(--accent)' : '1px solid transparent',
                      }}
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[var(--fg)]">{pack.label}</span>
                        <span className="ml-1.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                          {pack.source === 'manual' ? 'Curated' : 'Edited'}
                        </span>
                      </div>
                      {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {i18n.autoTranslateEnabled && (
            <>
              <div className="my-1.5 border-t border-[var(--border)]" />
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
                <Sparkles className="h-3 w-3 text-[var(--accent)]" />
                <span>Auto-Translate (Online)</span>
              </div>
              <div className="grid grid-cols-2 gap-1 px-1 pb-1">
                {autoOptions.map((lang) => {
                  const active =
                    mode === 'auto' && activeLang.toLowerCase() === lang.code.toLowerCase();
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectLanguage(lang.code);
                        setOpen(false);
                      }}
                      className="flex items-center justify-between gap-1 rounded-[var(--radius)] px-2 py-1.5 text-left text-xs hover:bg-[var(--bg-subtle)]"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : undefined,
                        border: active ? '1px solid var(--accent)' : '1px solid transparent',
                      }}
                    >
                      <span className="truncate text-[var(--fg)]">{lang.nativeName}</span>
                      {active && <Check className="h-3 w-3 shrink-0 text-[var(--accent)]" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {isAdmin && (
            <>
              <div className="my-1.5 border-t border-[var(--border)]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenTranslationsStudio();
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius)] px-2.5 py-2 text-left text-xs font-semibold text-[var(--accent)] hover:bg-[var(--bg-subtle)]"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{manageLabel}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
