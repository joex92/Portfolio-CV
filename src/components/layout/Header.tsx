import { Unlock } from 'lucide-react';
import type { I18nConfig, PortfolioData, ThemeId } from '../../types/portfolio';
import type { ThemeDefinition } from '../../lib/themes';
import type { UiStrings } from '../../lib/i18n';
import type { EditorUiStrings } from '../../lib/editorUi';
import type { TranslationMode } from '../../hooks/useLanguage';
import { ThemeSwitcher } from './ThemeSwitcher';
import { ExportMenu } from './ExportMenu';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  portfolio: PortfolioData;
  categoryLabels?: Record<string, string>;
  i18n: I18nConfig;
  activeLang: string;
  langMode: TranslationMode;
  translating: boolean;
  ui: UiStrings;
  ed: EditorUiStrings;
  theme: ThemeId;
  themes: ThemeDefinition[];
  isDark: boolean;
  isAuthenticated: boolean;
  onSelectLanguage: (code: string) => void;
  onOpenTranslationsStudio: () => void;
  onSelectTheme: (theme: ThemeId) => void;
  onToggleLightDark: () => void;
  onOpenThemeStudio: () => void;
  onOpenSettings: () => void;
  onNotify: (message: string, type?: 'ok' | 'err') => void;
}

/** Sticky top navigation bar with language, export, and theme controls (renders zero login UI for public visitors). */
export function Header({
  portfolio,
  categoryLabels,
  i18n,
  activeLang,
  langMode,
  translating,
  ui,
  ed,
  theme,
  themes,
  isDark,
  isAuthenticated,
  onSelectLanguage,
  onOpenTranslationsStudio,
  onSelectTheme,
  onToggleLightDark,
  onOpenThemeStudio,
  onOpenSettings,
  onNotify,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <a
            href="#top"
            className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight text-[var(--fg)] no-underline"
          >
            <span className="font-mono text-xs text-[var(--accent)]">//</span>
            <span className="truncate font-display">{portfolio.profile.name}</span>
          </a>

          <nav className="hidden items-center gap-4 md:flex" aria-label="Primary">
            <a
              href="#projects"
              className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
            >
              {ui.navProjects}
            </a>
            <a
              href="#cv"
              className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
            >
              {ui.navCv}
            </a>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher
            i18n={i18n}
            activeLang={activeLang}
            mode={langMode}
            translating={translating}
            isAdmin={isAuthenticated}
            manageLabel={ed.manageTranslations}
            onSelectLanguage={onSelectLanguage}
            onOpenTranslationsStudio={onOpenTranslationsStudio}
          />

          <ExportMenu
            portfolio={portfolio}
            categoryLabels={categoryLabels}
            label={ui.exportBtn}
            ed={ed}
            onNotify={onNotify}
          />

          <ThemeSwitcher
            theme={theme}
            themes={themes}
            isDark={isDark}
            isAdmin={isAuthenticated}
            label={ui.themeBtn}
            ed={ed}
            onSelectTheme={onSelectTheme}
            onToggleLightDark={onToggleLightDark}
            onOpenThemeStudio={onOpenThemeStudio}
          />

          {/* Stealth security: zero admin/login UI rendered for unauthenticated visitors */}
          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="studio-btn px-2.5"
              style={{
                borderColor: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
              }}
              title={ed.settingsTitle}
            >
              <Unlock className="h-4 w-4 text-[var(--accent)]" />
              <span className="hidden sm:inline font-mono text-xs text-[var(--fg)]">
                {ed.admin}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
