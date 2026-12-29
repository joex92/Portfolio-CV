import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Languages, Loader2, Sparkles } from 'lucide-react';
import type {
  CustomTheme,
  CvSection,
  I18nConfig,
  Profile,
  Project,
  ShareMeta,
  ThemeId,
} from './types/portfolio';
import { arrayMove, usePortfolio } from './hooks/usePortfolio';
import { useTheme } from './hooks/useTheme';
import { useLanguage } from './hooks/useLanguage';
import { useEditorUiLanguage } from './hooks/useEditorUiLanguage';
import { checkAdminEntryPath } from './lib/api';
import { getLanguageOption, getUiStrings } from './lib/i18n';
import { Header } from './components/layout/Header';
import { SiteBackground } from './components/layout/SiteBackground';
import { ProfileHeader } from './components/portfolio/ProfileHeader';
import { ProjectGrid } from './components/portfolio/ProjectGrid';
import { CvSections } from './components/portfolio/CvSections';

// Lazy-loaded modals and editor drawers so public visitors only download the lean portfolio view
const AdminToolbar = lazy(() =>
  import('./components/layout/AdminToolbar').then((m) => ({ default: m.AdminToolbar }))
);
const ProjectModal = lazy(() =>
  import('./components/portfolio/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
const LoginModal = lazy(() =>
  import('./components/editor/LoginModal').then((m) => ({ default: m.LoginModal }))
);
const ProfileEditor = lazy(() =>
  import('./components/editor/ProfileEditor').then((m) => ({ default: m.ProfileEditor }))
);
const ProjectEditor = lazy(() =>
  import('./components/editor/ProjectEditor').then((m) => ({ default: m.ProjectEditor }))
);
const CvSectionEditor = lazy(() =>
  import('./components/editor/CvSectionEditor').then((m) => ({ default: m.CvSectionEditor }))
);
const AdminSettingsDrawer = lazy(() =>
  import('./components/editor/AdminSettingsDrawer').then((m) => ({
    default: m.AdminSettingsDrawer,
  }))
);
const ThemeEditorDrawer = lazy(() =>
  import('./components/editor/ThemeEditorDrawer').then((m) => ({
    default: m.ThemeEditorDrawer,
  }))
);
const TranslationsDrawer = lazy(() =>
  import('./components/editor/TranslationsDrawer').then((m) => ({
    default: m.TranslationsDrawer,
  }))
);
const ShareMetaDrawer = lazy(() =>
  import('./components/editor/ShareMetaDrawer').then((m) => ({
    default: m.ShareMetaDrawer,
  }))
);

/** Root portfolio application orchestrating public showcase, themes, multilingual state, stealth admin login, and editor drawers. */
export default function App() {
  const {
    portfolio,
    auth,
    loading,
    saving,
    error,
    toast,
    isEditMode,
    setPreviewAsVisitor,
    showToast,
    reloadAll,
    persist,
    login,
    logout,
    importJson,
  } = usePortfolio();

  const {
    theme,
    allThemes,
    localCustomTheme,
    colorMode,
    isDark,
    backgroundBehavior,
    setTheme,
    toggleLightDark,
    setPreviewTheme,
    saveVisitorLocalTheme,
    clearVisitorLocalTheme,
  } = useTheme(portfolio?.meta.defaultTheme ?? 'studio-dark', portfolio?.customThemes ?? []);

  const {
    activeLang,
    mode: langMode,
    translating,
    translateError,
    localizedPortfolio,
    categoryLabels,
    ui: siteUi,
    selectLanguage,
    clearSavedLanguage,
    resetToOriginal,
  } = useLanguage(portfolio);

  const { uiLangPref, resolvedUiLang, ed, setUiLangPref } = useEditorUiLanguage(activeLang);

  // When authenticated admin explicitly chooses a UI language in Edit Mode, apply it to interface chrome too
  const ui = auth.authenticated && uiLangPref !== 'follow' ? getUiStrings(resolvedUiLang) : siteUi;

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [translationsOpen, setTranslationsOpen] = useState(false);
  const [shareMetaOpen, setShareMetaOpen] = useState(false);

  const [projectEditorState, setProjectEditorState] = useState<{
    open: boolean;
    project: Project | null;
  }>({ open: false, project: null });

  const [cvEditorState, setCvEditorState] = useState<{
    open: boolean;
    section: CvSection | null;
  }>({ open: false, section: null });

  // Stealth Entry 1: Secret URL path checked server-side against ADMIN_PATH
  useEffect(() => {
    if (loading) return;
    const pathname = window.location.pathname;
    if (!pathname || pathname === '/') return;

    let cancelled = false;
    void checkAdminEntryPath(pathname).then((allowed) => {
      if (cancelled || !allowed) return;
      window.history.replaceState({}, '', '/');
      if (auth.authenticated) {
        setPreviewAsVisitor(false);
      } else {
        setLoginOpen(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loading, auth.authenticated, setPreviewAsVisitor]);

  // Stealth Entry 2: Desktop keyboard shortcut (Ctrl+Shift+E / Cmd+Shift+E)
  useEffect(() => {
    if (auth.shortcutEnabled === false) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (auth.authenticated) {
          setPreviewAsVisitor((v) => !v);
        } else {
          setLoginOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [auth.authenticated, auth.shortcutEnabled, setPreviewAsVisitor]);

  // Stealth Entry 3: Mobile-friendly 5x rapid tap on footer copyright line
  const footerTapRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });
  /** Tracks 5 rapid taps on the footer copyright text to stealth-open the admin login dialog on mobile. */
  const handleFooterSecretTap = () => {
    const now = Date.now();
    const state = footerTapRef.current;
    if (now - state.lastTap > 2500) {
      state.count = 1;
    } else {
      state.count += 1;
    }
    state.lastTap = now;

    if (state.count >= 5) {
      state.count = 0;
      if (auth.authenticated) {
        setPreviewAsVisitor(false);
      } else {
        setLoginOpen(true);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="studio-card flex items-center gap-3 px-5 py-4 font-mono text-xs text-[var(--fg-muted)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
          <span>LOADING PORTFOLIO…</span>
        </div>
      </div>
    );
  }

  if (error || !portfolio || !localizedPortfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="studio-card max-w-md space-y-3 p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-[var(--danger)]">
            <AlertCircle className="h-4 w-4" />
            <span>Connection Error</span>
          </div>
          <p className="text-sm text-[var(--fg-muted)]">
            {error || 'Unable to load portfolio data from server.'}
          </p>
          <button type="button" onClick={() => void reloadAll()} className="studio-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const selectedProject = selectedProjectId
    ? localizedPortfolio.projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  // Always resolve canonical original objects when opening editors
  /** Opens the Project editor with the canonical (untranslated) project record matched by ID. */
  const openProjectEditorById = (proj: Project) => {
    const canonical = portfolio.projects.find((p) => p.id === proj.id) ?? proj;
    setProjectEditorState({ open: true, project: canonical });
  };

  /** Opens the CV Section editor with the canonical (untranslated) section record matched by ID. */
  const openCvEditorById = (sec: CvSection) => {
    const canonical = portfolio.cvSections.find((s) => s.id === sec.id) ?? sec;
    setCvEditorState({ open: true, section: canonical });
  };

  /** Saves edited profile details and project category list to the server. */
  const handleSaveProfile = async (nextProfile: Profile, nextCategories: string[]) => {
    await persist(
      (current) => ({
        ...current,
        profile: nextProfile,
        categories: nextCategories,
      }),
      'Profile updated.'
    );
  };

  /** Creates or updates a project and auto-registers any newly introduced category. */
  const handleSaveProject = async (savedProject: Project, isNew: boolean) => {
    await persist(
      (current) => {
        const categories = current.categories.includes(savedProject.category)
          ? current.categories
          : [...current.categories, savedProject.category];

        const projects = isNew
          ? [savedProject, ...current.projects]
          : current.projects.map((p) => (p.id === savedProject.id ? savedProject : p));

        return { ...current, categories, projects };
      },
      isNew ? 'Project added.' : 'Project saved.'
    );
  };

  /** Toggles whether a project is hidden as a draft from unauthenticated visitors. */
  const handleToggleProjectHidden = (project: Project) => {
    void persist(
      (current) => ({
        ...current,
        projects: current.projects.map((p) =>
          p.id === project.id ? { ...p, hidden: !p.hidden } : p
        ),
      }),
      project.hidden ? 'Project visible to public.' : 'Project hidden from visitors.'
    );
  };

  /** Prompts for confirmation and deletes a project from the portfolio. */
  const handleDeleteProject = (project: Project) => {
    if (!window.confirm(`Delete project "${project.title}"? This cannot be undone.`)) return;
    void persist(
      (current) => ({
        ...current,
        projects: current.projects.filter((p) => p.id !== project.id),
      }),
      'Project deleted.'
    );
  };

  /** Persists the new project ordering after a SortableJS drag-and-drop operation. */
  const handleReorderProjects = (oldIndex: number, newIndex: number) => {
    void persist(
      (current) => ({
        ...current,
        projects: arrayMove(current.projects, oldIndex, newIndex),
      }),
      'Project order updated.'
    );
  };

  /** Creates or updates a modular CV section in the portfolio. */
  const handleSaveCvSection = async (savedSection: CvSection, isNew: boolean) => {
    await persist(
      (current) => ({
        ...current,
        cvSections: isNew
          ? [...current.cvSections, savedSection]
          : current.cvSections.map((s) => (s.id === savedSection.id ? savedSection : s)),
      }),
      isNew ? 'CV section added.' : 'CV section saved.'
    );
  };

  /** Toggles either web visibility (`showOnWeb`) or PDF/DOCX export inclusion (`includeInExport`) on a CV section. */
  const handleToggleCvFlag = (section: CvSection, flag: 'showOnWeb' | 'includeInExport') => {
    void persist(
      (current) => ({
        ...current,
        cvSections: current.cvSections.map((s) =>
          s.id === section.id ? { ...s, [flag]: !s[flag] } : s
        ),
      }),
      flag === 'showOnWeb'
        ? `${section.title}: Web ${section.showOnWeb ? 'hidden' : 'shown'}.`
        : `${section.title}: Export ${section.includeInExport ? 'disabled' : 'enabled'}.`
    );
  };

  /** Prompts for confirmation and deletes a CV section and its entries. */
  const handleDeleteCvSection = (section: CvSection) => {
    if (!window.confirm(`Delete section "${section.title}" and all its entries?`)) return;
    void persist(
      (current) => ({
        ...current,
        cvSections: current.cvSections.filter((s) => s.id !== section.id),
      }),
      'CV section deleted.'
    );
  };

  /** Persists the new CV section ordering after drag-and-drop reordering. */
  const handleReorderCvSections = (oldIndex: number, newIndex: number) => {
    void persist(
      (current) => ({
        ...current,
        cvSections: arrayMove(current.cvSections, oldIndex, newIndex),
      }),
      'Section order updated.'
    );
  };

  /** Persists browser tab title, default theme, and original/default visitor language settings. */
  const handleSaveMeta = async (
    siteTitle: string,
    defaultTheme: ThemeId,
    languageDefaults: Pick<I18nConfig, 'defaultLanguage' | 'visitorDefaultLanguage'>
  ) => {
    const originalChanged =
      portfolio && languageDefaults.defaultLanguage !== portfolio.i18n.defaultLanguage;
    await persist(
      (current) => ({
        ...current,
        meta: { ...current.meta, siteTitle, defaultTheme },
        i18n: {
          ...current.i18n,
          defaultLanguage: languageDefaults.defaultLanguage,
          visitorDefaultLanguage: languageDefaults.visitorDefaultLanguage,
        },
      }),
      'Site settings saved.'
    );
    if (originalChanged) {
      clearSavedLanguage(languageDefaults.defaultLanguage);
    }
  };

  /** Saves updated social sharing preview metadata independently of the profile avatar. */
  const handleSaveShareMeta = async (nextShare: ShareMeta) => {
    await persist(
      (current) => ({
        ...current,
        meta: {
          ...current.meta,
          share: nextShare,
        },
      }),
      'Share preview metadata saved.'
    );
  };

  /** Saves the site's custom theme catalog and optionally sets one as the default visitor theme. */
  const handleSaveSiteThemes = async (
    nextCustomThemes: CustomTheme[],
    setAsDefaultId?: ThemeId
  ) => {
    await persist(
      (current) => ({
        ...current,
        customThemes: nextCustomThemes,
        meta: setAsDefaultId
          ? { ...current.meta, defaultTheme: setAsDefaultId }
          : current.meta,
      }),
      setAsDefaultId ? 'Custom theme saved & set as site default.' : 'Custom theme saved.'
    );
  };

  /** Saves updated `i18n` settings and translation tracks, syncing the active view if the original language changed. */
  const handleSaveI18n = async (nextI18n: I18nConfig, msg = 'Translations updated.') => {
    const originalChanged =
      portfolio && nextI18n.defaultLanguage !== portfolio.i18n.defaultLanguage;
    await persist(
      (current) => ({
        ...current,
        i18n: nextI18n,
      }),
      msg
    );
    if (originalChanged) {
      clearSavedLanguage(nextI18n.defaultLanguage);
    }
  };

  const activeLangOpt = getLanguageOption(activeLang);

  return (
    <div className="relative z-0 min-h-screen flex flex-col">
      <SiteBackground
        scrollMode={backgroundBehavior.scrollMode}
        parallaxSpeed={backgroundBehavior.parallaxSpeed}
        animation={backgroundBehavior.animation}
        isTiling={backgroundBehavior.isTiling}
        proceduralNoise={backgroundBehavior.proceduralNoise}
      />
      <Header
        portfolio={localizedPortfolio}
        categoryLabels={categoryLabels}
        i18n={portfolio.i18n}
        activeLang={activeLang}
        langMode={langMode}
        translating={translating}
        ui={ui}
        ed={ed}
        theme={theme}
        themes={allThemes}
        isDark={isDark}
        isAuthenticated={auth.authenticated}
        onSelectLanguage={selectLanguage}
        onOpenTranslationsStudio={() => setTranslationsOpen(true)}
        onSelectTheme={setTheme}
        onToggleLightDark={toggleLightDark}
        onOpenThemeStudio={() => setThemeStudioOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onNotify={showToast}
      />

      {auth.authenticated && (
        <Suspense fallback={null}>
          <AdminToolbar
            isEditMode={isEditMode}
            saving={saving}
            uiLangPref={uiLangPref}
            ed={ed}
            onChangeUiLangPref={setUiLangPref}
            onTogglePreview={() => setPreviewAsVisitor((v) => !v)}
            onEditProfile={() => setProfileEditorOpen(true)}
            onAddProject={() => setProjectEditorState({ open: true, project: null })}
            onAddCvSection={() => setCvEditorState({ open: true, section: null })}
            onOpenThemeStudio={() => setThemeStudioOpen(true)}
            onOpenTranslationsStudio={() => setTranslationsOpen(true)}
            onOpenShareMeta={() => setShareMetaOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onLogout={() => void logout()}
          />
        </Suspense>
      )}

      {/* Subtle translation status ribbon (for auto-translation or non-original preview) */}
      {(translating || translateError || langMode === 'auto') && (
        <div className="no-print border-b border-[var(--border)] bg-[var(--accent-soft)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 font-mono text-[11px] text-[var(--fg)] sm:px-6">
            <div className="flex items-center gap-2">
              {translating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                  <span>Translating portfolio to {activeLangOpt.nativeName}…</span>
                </>
              ) : translateError ? (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-[var(--danger)]" />
                  <span>{translateError}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>
                    {ui.autoTranslatedNotice} ({activeLangOpt.nativeName})
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => setTranslationsOpen(true)}
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>Edit Translation</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetToOriginal}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                {ui.showOriginal}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-6 sm:px-6 sm:py-10">
        <ProfileHeader
          profile={localizedPortfolio.profile}
          sectionLabel={ui.profileLabel}
          editLabel={ed.edit}
          isEditMode={isEditMode}
          onEditProfile={() => setProfileEditorOpen(true)}
        />

        <ProjectGrid
          projects={localizedPortfolio.projects}
          categories={localizedPortfolio.categories}
          categoryLabels={categoryLabels}
          ui={ui}
          ed={ed}
          isEditMode={isEditMode}
          onOpenProject={(proj) => setSelectedProjectId(proj.id)}
          onAddProject={() => setProjectEditorState({ open: true, project: null })}
          onEditProject={openProjectEditorById}
          onToggleHidden={handleToggleProjectHidden}
          onDeleteProject={handleDeleteProject}
          onReorderProjects={handleReorderProjects}
        />

        <CvSections
          sections={localizedPortfolio.cvSections}
          ui={ui}
          ed={ed}
          isEditMode={isEditMode}
          onAddSection={() => setCvEditorState({ open: true, section: null })}
          onEditSection={openCvEditorById}
          onDeleteSection={handleDeleteCvSection}
          onToggleSectionFlag={handleToggleCvFlag}
          onReorderSections={handleReorderCvSections}
        />
      </main>

      <footer className="no-print border-t border-[var(--border)] bg-[var(--bg-elevated)]/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-[var(--fg-faint)] sm:px-6">
          <span onClick={handleFooterSecretTap} className="select-none">
            © {new Date().getFullYear()} {localizedPortfolio.profile.name}
          </span>
          <span>
            {ui.updatedLabel} {portfolio.updatedAt ? portfolio.updatedAt.slice(0, 10) : '—'}
          </span>
        </div>
      </footer>

      {/* Lazy-Loaded Modals & Responsive Editor Drawers */}
      <Suspense fallback={null}>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            categoryLabel={
              categoryLabels[selectedProject.category] || selectedProject.category
            }
            ui={ui}
            isEditMode={isEditMode}
            onClose={() => setSelectedProjectId(null)}
            onEdit={openProjectEditorById}
          />
        )}

        {loginOpen && (
          <LoginModal
            open={loginOpen}
            authConfigured={auth.authConfigured}
            ed={ed}
            onClose={() => setLoginOpen(false)}
            onLogin={login}
          />
        )}

        {profileEditorOpen && (
          <ProfileEditor
            open={profileEditorOpen}
            profile={portfolio.profile}
            categories={portfolio.categories}
            ed={ed}
            onClose={() => setProfileEditorOpen(false)}
            onSave={handleSaveProfile}
          />
        )}

        {projectEditorState.open && (
          <ProjectEditor
            open={projectEditorState.open}
            project={projectEditorState.project}
            categories={portfolio.categories}
            ed={ed}
            onClose={() => setProjectEditorState({ open: false, project: null })}
            onSave={handleSaveProject}
          />
        )}

        {cvEditorState.open && (
          <CvSectionEditor
            open={cvEditorState.open}
            section={cvEditorState.section}
            ed={ed}
            onClose={() => setCvEditorState({ open: false, section: null })}
            onSave={handleSaveCvSection}
          />
        )}

        {themeStudioOpen && (
          <ThemeEditorDrawer
            open={themeStudioOpen}
            isAdmin={auth.authenticated}
            ed={ed}
            activeThemeId={theme}
            activeColorMode={colorMode}
            siteDefaultTheme={portfolio.meta.defaultTheme}
            siteCustomThemes={portfolio.customThemes}
            localCustomTheme={localCustomTheme}
            onPreview={setPreviewTheme}
            onSelectTheme={setTheme}
            onSaveSiteThemes={handleSaveSiteThemes}
            onSaveLocalTheme={(custom, mode) => {
              saveVisitorLocalTheme(custom, mode);
              showToast('Custom color theme applied.', 'ok');
            }}
            onClearLocalTheme={() => {
              clearVisitorLocalTheme();
              showToast('Custom theme reset.', 'ok');
            }}
            onClose={() => setThemeStudioOpen(false)}
          />
        )}

        {translationsOpen && (
          <TranslationsDrawer
            open={translationsOpen}
            portfolio={portfolio}
            ed={ed}
            onClose={() => setTranslationsOpen(false)}
            onSaveI18n={handleSaveI18n}
          />
        )}

        {shareMetaOpen && (
          <ShareMetaDrawer
            open={shareMetaOpen}
            portfolio={portfolio}
            ed={ed}
            onClose={() => setShareMetaOpen(false)}
            onSave={handleSaveShareMeta}
          />
        )}

        {settingsOpen && (
          <AdminSettingsDrawer
            open={settingsOpen}
            portfolio={portfolio}
            auth={auth}
            themes={allThemes}
            uiLangPref={uiLangPref}
            ed={ed}
            onChangeUiLangPref={setUiLangPref}
            onClose={() => setSettingsOpen(false)}
            onSaveMeta={handleSaveMeta}
            onImportJson={importJson}
            onLogout={logout}
          />
        )}
      </Suspense>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-2 rounded-[var(--radius)] border bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs font-medium text-[var(--fg)]"
          style={{
            borderColor: toast.type === 'err' ? 'var(--danger)' : 'var(--accent)',
            boxShadow: 'var(--shadow-drawer)',
          }}
        >
          {toast.type === 'err' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
