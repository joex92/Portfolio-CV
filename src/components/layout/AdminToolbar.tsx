import {
  Database,
  Eye,
  FolderPlus,
  Globe2,
  Languages,
  ListPlus,
  Loader2,
  LogOut,
  Palette,
  Pencil,
  Share2,
  UserPen,
} from 'lucide-react';
import { EDITOR_UI_LANG_OPTIONS, type EditorUiStrings } from '../../lib/editorUi';

interface AdminToolbarProps {
  isEditMode: boolean;
  saving: boolean;
  uiLangPref: string;
  ed: EditorUiStrings;
  onChangeUiLangPref: (pref: string) => void;
  onTogglePreview: () => void;
  onEditProfile: () => void;
  onAddProject: () => void;
  onAddCvSection: () => void;
  onOpenThemeStudio: () => void;
  onOpenTranslationsStudio: () => void;
  onOpenShareMeta: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

/** Responsive admin control ribbon shown when authenticated (Edit/Preview toggle, UI language picker, and editor shortcuts). */
export function AdminToolbar({
  isEditMode,
  saving,
  uiLangPref,
  ed,
  onChangeUiLangPref,
  onTogglePreview,
  onEditProfile,
  onAddProject,
  onAddCvSection,
  onOpenThemeStudio,
  onOpenTranslationsStudio,
  onOpenShareMeta,
  onOpenSettings,
  onLogout,
}: AdminToolbarProps) {
  return (
    <div
      className="no-print border-b border-[var(--border)] bg-[var(--bg-subtle)]"
      role="region"
      aria-label="Admin editor controls"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: isEditMode ? 'var(--accent)' : 'var(--bg-elevated)',
              color: isEditMode ? 'var(--accent-fg)' : 'var(--fg-muted)',
              border: '1px solid var(--border-strong)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {isEditMode ? ed.editMode : ed.visitorPreview}
          </span>

          <button
            type="button"
            onClick={onTogglePreview}
            className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
          >
            {isEditMode ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>{ed.preview}</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" />
                <span>{ed.resumeEditing}</span>
              </>
            )}
          </button>

          {/* Compact UI Language Switcher right in Edit Mode */}
          <label
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-xs"
            title={ed.editorUiLangLabel}
          >
            <Globe2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="hidden font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)] sm:inline">
              {ed.uiLanguage}:
            </span>
            <select
              value={uiLangPref}
              onChange={(e) => onChangeUiLangPref(e.target.value)}
              aria-label={ed.editorUiLangLabel}
              className="cursor-pointer bg-transparent font-mono text-[11px] text-[var(--fg)] outline-none"
            >
              {EDITOR_UI_LANG_OPTIONS.map((opt) => (
                <option
                  key={opt.code}
                  value={opt.code}
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--fg)' }}
                >
                  {opt.code === 'follow' ? ed.uiLangFollowSite : opt.label}
                </option>
              ))}
            </select>
          </label>

          {saving && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {ed.saving}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isEditMode && (
            <>
              <button
                type="button"
                onClick={onEditProfile}
                className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
              >
                <UserPen className="h-3.5 w-3.5" />
                <span>{ed.profile}</span>
              </button>
              <button
                type="button"
                onClick={onAddProject}
                className="studio-btn studio-btn-accent min-h-[32px] px-2.5 py-1 text-xs"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>{ed.addProject}</span>
              </button>
              <button
                type="button"
                onClick={onAddCvSection}
                className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
              >
                <ListPlus className="h-3.5 w-3.5" />
                <span>{ed.cvSection}</span>
              </button>
              <button
                type="button"
                onClick={onOpenThemeStudio}
                className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
              >
                <Palette className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{ed.themes}</span>
              </button>
              <button
                type="button"
                onClick={onOpenTranslationsStudio}
                className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
              >
                <Languages className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{ed.languages}</span>
              </button>
              <button
                type="button"
                onClick={onOpenShareMeta}
                className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
                title={ed.shareMetaTitle}
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{ed.shareCard}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className="studio-btn min-h-[32px] px-2.5 py-1 text-xs"
          >
            <Database className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{ed.backupAndAccess}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="studio-btn studio-btn-danger min-h-[32px] px-2.5 py-1 text-xs"
            title={ed.signOut}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ed.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
