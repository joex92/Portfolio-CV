import {
  Eye,
  EyeOff,
  FileCheck,
  FileX,
  GripVertical,
  ListPlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { CvSection } from '../../types/portfolio';
import { useSortable } from '../../hooks/useSortable';
import { MarkdownContent } from './MarkdownContent';
import { detectSocialIconFromUrl, SocialIcon } from '../icons/SocialIcons';

import type { UiStrings } from '../../lib/i18n';
import type { EditorUiStrings } from '../../lib/editorUi';

interface CvSectionsProps {
  sections: CvSection[];
  ui: UiStrings;
  ed: EditorUiStrings;
  isEditMode: boolean;
  onAddSection: () => void;
  onEditSection: (section: CvSection) => void;
  onDeleteSection: (section: CvSection) => void;
  onToggleSectionFlag: (section: CvSection, flag: 'showOnWeb' | 'includeInExport') => void;
  onReorderSections: (oldIndex: number, newIndex: number) => void;
}

/** Returns true when a CV section is enabled for export and contains at least one printable entry or skill group. */
function hasExportableCvContent(section: CvSection): boolean {
  if (!section.includeInExport) return false;
  if (section.type === 'skills') {
    return section.skillGroups.some((group) => group.skills.length > 0);
  }
  return section.items.some((item) => !item.hidden);
}

/** Renders reorderable modular CV sections (Experience, Exhibitions, Education, Skills, Custom) with per-section Web/Export toggles. */
export function CvSections({
  sections,
  ui,
  ed,
  isEditMode,
  onAddSection,
  onEditSection,
  onDeleteSection,
  onToggleSectionFlag,
  onReorderSections,
}: CvSectionsProps) {
  const listRef = useSortable<HTMLDivElement>({
    enabled: isEditMode,
    onReorder: onReorderSections,
  });

  const visibleOrPrintable = sections.filter(
    (s) => isEditMode || s.showOnWeb || hasExportableCvContent(s)
  );

  const hasAnyWebSection = isEditMode || sections.some((s) => s.showOnWeb);
  const hasAnyExportableSection = sections.some(hasExportableCvContent);

  if (visibleOrPrintable.length === 0 && !isEditMode) return null;

  const wrapperVisibilityClass = [
    !hasAnyWebSection && hasAnyExportableSection ? 'print-only' : '',
    !hasAnyExportableSection ? 'no-print' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section id="cv" className={`space-y-6 ${wrapperVisibilityClass}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-3 print-section-heading">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
            {ui.cvLabel}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--fg)]">{ui.cvTitle}</h2>
        </div>

        {isEditMode && (
          <button type="button" onClick={onAddSection} className="no-print studio-btn">
            <ListPlus className="h-4 w-4" />
            <span>{ed.addSection}</span>
          </button>
        )}
      </div>

      <div ref={listRef} className="space-y-6">
        {visibleOrPrintable.map((section, sectionIdx) => {
          const canExport = hasExportableCvContent(section);
          const isPrintOnly = !isEditMode && !section.showOnWeb && canExport;
          const isNoPrint = !canExport;
          const sectionVisibilityClass = [
            isPrintOnly ? 'print-only' : '',
            isNoPrint ? 'no-print' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const visibleItems = isEditMode
            ? section.items
            : section.items.filter((item) => !item.hidden);

          return (
            <div
              key={section.id}
              data-id={section.id}
              className={`studio-card overflow-hidden ${sectionVisibilityClass} ${
                isEditMode && !section.showOnWeb ? 'opacity-75' : ''
              }`}
            >
              {/* Section Header */}
              <div className="print-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-2">
                  {isEditMode && (
                    <button
                      type="button"
                      className="no-print drag-handle -ml-1 rounded p-0.5 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                      title="Drag to reorder section"
                      aria-label={`Reorder ${section.title}`}
                    >
                      <GripVertical className="h-4 w-4" />
                    </button>
                  )}
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    CV-{String(sectionIdx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="truncate text-base font-bold text-[var(--fg)]">{section.title}</h3>
                </div>

                {isEditMode && (
                  <div className="no-print flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSectionFlag(section, 'showOnWeb')}
                      className="studio-btn min-h-[28px] px-2 py-0.5 font-mono text-[11px]"
                      style={
                        section.showOnWeb
                          ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                          : undefined
                      }
                      title="Toggle visibility on the live website"
                    >
                      {section.showOnWeb ? (
                        <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-[var(--fg-faint)]" />
                      )}
                      <span>{section.showOnWeb ? ed.webOn : ed.webOff}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSectionFlag(section, 'includeInExport')}
                      className="studio-btn min-h-[28px] px-2 py-0.5 font-mono text-[11px]"
                      style={
                        section.includeInExport
                          ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                          : undefined
                      }
                      title="Toggle inclusion in exported PDF & DOCX"
                    >
                      {section.includeInExport ? (
                        <FileCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                      ) : (
                        <FileX className="h-3.5 w-3.5 text-[var(--fg-faint)]" />
                      )}
                      <span>{section.includeInExport ? ed.exportOn : ed.exportOff}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditSection(section)}
                      className="studio-btn min-h-[28px] px-2 py-0.5 text-xs"
                      title="Edit section & entries"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{ed.edit}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSection(section)}
                      className="studio-btn studio-btn-danger min-h-[28px] px-2 py-0.5 text-xs"
                      title="Delete section"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Section Body */}
              <div className="p-4 sm:p-6 print-compact-tight">
                {section.type === 'skills' ? (
                  section.skillGroups.length === 0 ? (
                    <p className="font-mono text-xs text-[var(--fg-faint)]">
                      No skill groups added yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {section.skillGroups.map((group) => (
                        <div
                          key={group.id}
                          className="print-skill-group rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5"
                        >
                          <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
                            {group.label}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {group.skills.map((skill, i) => (
                              <span key={`${group.id}-${i}`} className="studio-tag">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : visibleItems.length === 0 ? (
                  <p className="font-mono text-xs text-[var(--fg-faint)]">
                    No entries in this section yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {visibleItems.map((item) => (
                      <div
                        key={item.id}
                        className={`print-cv-item py-4 first:pt-0 last:pb-0 ${
                          item.hidden ? 'no-print opacity-60' : ''
                        }`}
                      >
                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                          <div className="min-w-0">
                            <h4 className="inline text-base font-semibold text-[var(--fg)]">
                              {item.title}
                            </h4>
                            {item.hidden && isEditMode && (
                              <span className="ml-2 font-mono text-[10px] uppercase text-[var(--warning)]">
                                [Hidden]
                              </span>
                            )}
                            {(item.organization || item.location) && (
                              <div className="text-sm text-[var(--fg-muted)]">
                                {[item.organization, item.location].filter(Boolean).join(' · ')}
                              </div>
                            )}
                          </div>

                          {item.period && (
                            <span className="shrink-0 font-mono text-xs text-[var(--fg-faint)]">
                              {item.period}
                            </span>
                          )}
                        </div>

                        {item.descriptionMarkdown && (
                          <div className="mt-2">
                            <MarkdownContent markdown={item.descriptionMarkdown} />
                          </div>
                        )}

                        {(item.tags.length > 0 || item.url) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            {item.tags.map((tag) => (
                              <span key={tag} className="studio-tag">
                                {tag}
                              </span>
                            ))}
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
                              >
                                <SocialIcon
                                  name={
                                    item.urlIcon || detectSocialIconFromUrl(item.url)?.id || 'demo'
                                  }
                                  className="h-3.5 w-3.5 shrink-0"
                                />
                                <span>{item.url.replace(/^https?:\/\//, '')}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
