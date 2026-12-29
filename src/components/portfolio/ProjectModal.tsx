import { useEffect, useState } from 'react';
import { Calendar, Layers, Pencil, Tag, User, X } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { MarkdownContent } from './MarkdownContent';
import { getProjectLinkIcon } from './ProjectCard';

import type { UiStrings } from '../../lib/i18n';

interface ProjectModalProps {
  project: Project | null;
  categoryLabel?: string;
  ui: UiStrings;
  isEditMode: boolean;
  onClose: () => void;
  onEdit: (project: Project) => void;
}

/** Accessible lightbox modal showing a project's full Markdown notes, interactive image gallery, metadata, and external links. */
export function ProjectModal({
  project,
  categoryLabel,
  ui,
  isEditMode,
  onClose,
  onEdit,
}: ProjectModalProps) {
  const [activeMediaUrl, setActiveMediaUrl] = useState<string>('');
  const [activeCaption, setActiveCaption] = useState<string>('');

  useEffect(() => {
    if (!project) return;
    setActiveMediaUrl(project.coverImage || project.gallery[0]?.url || '');
    setActiveCaption('');
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const mediaItems = [
    ...(project.coverImage ? [{ id: 'cover', url: project.coverImage, caption: 'Cover view' }] : []),
    ...project.gallery,
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="studio-card flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden"
        style={{ boxShadow: 'var(--shadow-drawer)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
              {categoryLabel || project.category} {project.year ? `// ${project.year}` : ''}
            </div>
            <h2
              id="project-modal-title"
              className="truncate text-lg font-bold text-[var(--fg)] sm:text-xl"
            >
              {project.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(project);
                }}
                className="studio-btn min-h-[34px] px-2.5 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project detail"
              className="studio-btn min-h-[34px] px-2"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeMediaUrl && (
            <div className="space-y-2.5">
              <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)]">
                <img
                  src={activeMediaUrl}
                  alt={activeCaption || project.title}
                  className="max-h-[420px] w-full object-contain"
                />
              </div>
              {activeCaption && (
                <p className="font-mono text-xs text-[var(--fg-faint)]">{activeCaption}</p>
              )}

              {mediaItems.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {mediaItems.map((item) => {
                    const selected = item.url === activeMediaUrl;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveMediaUrl(item.url);
                          setActiveCaption(item.id === 'cover' ? '' : item.caption);
                        }}
                        className="h-16 w-24 shrink-0 overflow-hidden rounded-[var(--radius)] border transition-opacity"
                        style={{
                          borderColor: selected ? 'var(--accent)' : 'var(--border)',
                          opacity: selected ? 1 : 0.65,
                        }}
                      >
                        <img
                          src={item.url}
                          alt={item.caption || project.title}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Metadata grid */}
          <div className="grid grid-cols-1 gap-3 border-y border-[var(--border)] py-3 sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <User className="mt-0.5 h-3.5 w-3.5 text-[var(--accent)]" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                  {ui.roleLabel}
                </div>
                <div className="text-xs font-medium text-[var(--fg)]">
                  {project.role || 'Creator'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-3.5 w-3.5 text-[var(--accent)]" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                  {ui.yearLabel}
                </div>
                <div className="font-mono text-xs text-[var(--fg)]">{project.year || '—'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Layers className="mt-0.5 h-3.5 w-3.5 text-[var(--accent)]" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                  {ui.categoryLabel}
                </div>
                <div className="text-xs font-medium text-[var(--fg)]">
                  {categoryLabel || project.category}
                </div>
              </div>
            </div>
          </div>

          {project.summary && (
            <p className="text-base font-medium leading-relaxed text-[var(--fg)]">
              {project.summary}
            </p>
          )}

          {project.descriptionMarkdown && (
            <MarkdownContent markdown={project.descriptionMarkdown} />
          )}

          {project.tags.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-faint)]">
                <Tag className="h-3.5 w-3.5" />
                <span>{ui.toolsStackLabel}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span key={tag} className="studio-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
              {project.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn studio-btn-accent no-underline"
                >
                  {getProjectLinkIcon(link.type, link.url)}
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
