import {
  ArrowUpRight,
  Eye,
  EyeOff,
  FileX,
  Github,
  GripVertical,
  Headphones,
  Newspaper,
  Pencil,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import type { Project, ProjectLinkType } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';

interface ProjectCardProps {
  project: Project;
  categoryLabel?: string;
  inspectLabel?: string;
  ed: EditorUiStrings;
  index: number;
  isEditMode: boolean;
  canReorder: boolean;
  onOpen: (project: Project) => void;
  onSelectTag: (tag: string) => void;
  onEdit: (project: Project) => void;
  onToggleHidden: (project: Project) => void;
  onDelete: (project: Project) => void;
}

/** Returns the Lucide icon matching a project external link type (`github`, `video`, `audio`, `press`, or external). */
export function getProjectLinkIcon(type: ProjectLinkType) {
  switch (type) {
    case 'github':
      return <Github className="h-3.5 w-3.5" />;
    case 'video':
      return <Play className="h-3.5 w-3.5" />;
    case 'audio':
      return <Headphones className="h-3.5 w-3.5" />;
    case 'press':
      return <Newspaper className="h-3.5 w-3.5" />;
    default:
      return <ArrowUpRight className="h-3.5 w-3.5" />;
  }
}

/** Modular portfolio project card displaying cover image, index metadata, tags, links, and inline edit/drag controls. */
export function ProjectCard({
  project,
  categoryLabel,
  inspectLabel = 'Inspect Work →',
  ed,
  index,
  isEditMode,
  canReorder,
  onOpen,
  onSelectTag,
  onEdit,
  onToggleHidden,
  onDelete,
}: ProjectCardProps) {
  const code = `PRJ-${String(index + 1).padStart(2, '0')}`;

  return (
    <article
      data-id={project.id}
      className={`studio-card studio-card-interactive flex flex-col overflow-hidden ${
        project.hidden ? 'opacity-65' : ''
      }`}
    >
      {/* Technical top metadata bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-[var(--fg-faint)]">
          {isEditMode && canReorder && (
            <button
              type="button"
              className="drag-handle -ml-1 rounded p-0.5 text-[var(--fg-muted)] hover:text-[var(--accent)]"
              title="Drag to reorder"
              aria-label={`Reorder ${project.title}`}
            >
              <GripVertical className="h-4 w-4" />
            </button>
          )}
          <span className="text-[var(--accent)]">{code}</span>
          <span>/</span>
          <span className="truncate">{categoryLabel || project.category}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {project.featured && (
            <Star
              className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]"
              aria-label="Featured project"
            />
          )}
          {project.year && (
            <span className="font-mono text-[11px] font-medium text-[var(--fg-muted)]">
              {project.year}
            </span>
          )}

          {isEditMode && (
            <div className="ml-1 flex items-center gap-1 border-l border-[var(--border)] pl-1.5">
              <button
                type="button"
                onClick={() => onToggleHidden(project)}
                className="rounded p-1 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                title={project.hidden ? 'Show project publicly' : 'Hide project from visitors'}
              >
                {project.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="rounded p-1 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent)]"
                title="Edit project"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                className="rounded p-1 text-[var(--fg-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                title="Delete project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {isEditMode && (project.hidden || !project.includeInExport) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
          {project.hidden && (
            <span className="inline-flex items-center gap-1 text-[var(--warning)]">
              <EyeOff className="h-3 w-3" /> {ed.hiddenDraft}
            </span>
          )}
          {!project.includeInExport && (
            <span className="inline-flex items-center gap-1">
              <FileX className="h-3 w-3" /> {ed.excludedFromExport}
            </span>
          )}
        </div>
      )}

      {/* Cover Image */}
      {project.coverImage && (
        <button
          type="button"
          onClick={() => onOpen(project)}
          className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] text-left"
        >
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          {project.gallery.length > 0 && (
            <span className="absolute bottom-2 right-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)]/90 px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
              +{project.gallery.length} gallery
            </span>
          )}
        </button>
      )}

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="text-left text-lg font-bold leading-snug text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
          >
            {project.title}
          </button>
          {project.role && (
            <div className="mt-0.5 font-mono text-[11px] text-[var(--fg-faint)]">
              {project.role}
            </div>
          )}
        </div>

        {project.summary && (
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{project.summary}</p>
        )}

        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className="studio-tag cursor-pointer transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)]"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Footer links */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="font-mono text-xs font-medium text-[var(--accent)] hover:underline"
          >
            {inspectLabel}
          </button>

          {project.links.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {project.links.slice(0, 3).map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={link.label}
                  className="inline-flex items-center gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)]"
                >
                  {getProjectLinkIcon(link.type)}
                  <span className="max-w-[96px] truncate">{link.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
