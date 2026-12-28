import { useMemo, useState } from 'react';
import { FolderPlus, Move } from 'lucide-react';
import type { GalleryImage, Project } from '../../types/portfolio';
import { useSortable } from '../../hooks/useSortable';
import { ProjectFilters } from './ProjectFilters';
import { ProjectCard } from './ProjectCard';
import { MarkdownContent } from './MarkdownContent';

import type { UiStrings } from '../../lib/i18n';
import type { EditorUiStrings } from '../../lib/editorUi';

/** Groups a project's gallery images into explicit pairs so each PDF print row avoids mid-image page splits. */
function chunkGalleryRows(items: GalleryImage[], perRow = 2): GalleryImage[][] {
  const rows: GalleryImage[][] = [];
  for (let i = 0; i < items.length; i += perRow) {
    rows.push(items.slice(i, i + perRow));
  }
  return rows;
}

interface ProjectGridProps {
  projects: Project[];
  categories: string[];
  categoryLabels?: Record<string, string>;
  ui: UiStrings;
  ed: EditorUiStrings;
  isEditMode: boolean;
  onOpenProject: (project: Project) => void;
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onToggleHidden: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  onReorderProjects: (oldIndex: number, newIndex: number) => void;
}

/** Interactive filterable & drag-reorderable project grid paired with dedicated Full Portfolio and Compact CV print layouts. */
export function ProjectGrid({
  projects,
  categories,
  categoryLabels = {},
  ui,
  ed,
  isEditMode,
  onOpenProject,
  onAddProject,
  onEditProject,
  onToggleHidden,
  onDeleteProject,
  onReorderProjects,
}: ProjectGridProps) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const webVisibleProjects = useMemo(
    () => (isEditMode ? projects : projects.filter((p) => !p.hidden)),
    [projects, isEditMode]
  );

  const exportableProjects = useMemo(
    () => projects.filter((p) => !p.hidden && p.includeInExport),
    [projects]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of webVisibleProjects) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [webVisibleProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return webVisibleProjects.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (activeTag && !p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [webVisibleProjects, activeCategory, activeTag, searchQuery]);

  const isFiltered = activeCategory !== 'All' || activeTag !== null || searchQuery.trim() !== '';
  const canReorder = isEditMode && !isFiltered;

  const gridRef = useSortable<HTMLDivElement>({
    enabled: canReorder,
    onReorder: onReorderProjects,
  });

  const allCategories = useMemo(() => {
    const set = new Set(categories);
    for (const p of webVisibleProjects) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [categories, webVisibleProjects]);

  return (
    <section id="projects" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-3 print-section-heading">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
            {ui.selectedWorksLabel}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[var(--fg)]">{ui.projectsTitle}</h2>
        </div>

        {isEditMode && (
          <div className="no-print flex items-center gap-2">
            {isFiltered ? (
              <span className="font-mono text-[11px] text-[var(--fg-faint)]">
                {ed.clearFiltersToReorder}
              </span>
            ) : (
              <span className="hidden items-center gap-1 font-mono text-[11px] text-[var(--fg-faint)] sm:inline-flex">
                <Move className="h-3 w-3" /> {ed.dragToReorder}
              </span>
            )}
            <button type="button" onClick={onAddProject} className="studio-btn studio-btn-accent">
              <FolderPlus className="h-4 w-4" />
              <span>{ed.addProject}</span>
            </button>
          </div>
        )}
      </div>

      <ProjectFilters
        categories={allCategories}
        categoryLabels={categoryLabels}
        counts={categoryCounts}
        totalCount={webVisibleProjects.length}
        activeCategory={activeCategory}
        activeTag={activeTag}
        searchQuery={searchQuery}
        allLabel={ui.allCategories}
        searchPlaceholder={ui.filterPlaceholder}
        onCategoryChange={setActiveCategory}
        onClearTag={() => setActiveTag(null)}
        onSearchChange={setSearchQuery}
      />

      {/* Interactive Web Grid (hidden during print; dedicated export view below handles print cleanly) */}
      <div className="no-print">
        {filteredProjects.length === 0 ? (
          <div className="studio-card p-8 text-center">
            <p className="font-mono text-sm text-[var(--fg-muted)]">
              No projects match the current filter.
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setActiveTag(null);
                  setSearchQuery('');
                }}
                className="studio-btn mt-3"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                categoryLabel={categoryLabels[project.category] || project.category}
                inspectLabel={ui.inspectWork}
                ed={ed}
                index={idx}
                isEditMode={isEditMode}
                canReorder={canReorder}
                onOpen={onOpenProject}
                onSelectTag={(tag) => setActiveTag((cur) => (cur === tag ? null : tag))}
                onEdit={onEditProject}
                onToggleHidden={onToggleHidden}
                onDelete={onDeleteProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Dedicated Vector Print View: Full Portfolio Mode */}
      {exportableProjects.length > 0 && (
        <div className="print-only print-projects-full">
          {exportableProjects.map((project, idx) => {
            const galleryItems = project.gallery.filter((g) => g.url.trim());
            const hasGallery = galleryItems.length > 0;
            return (
              <article
                key={`print-full-${project.id}`}
                className={`studio-card ${hasGallery ? 'print-card-multi' : 'print-card'}`}
              >
                <div className="print-avoid-break">
                  {project.coverImage && (
                    <div className="print-project-cover-wrap">
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="print-project-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-bold text-[var(--fg)]">
                        <span className="mr-2 font-mono text-xs text-[var(--fg-faint)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {project.title}
                      </h3>
                      <span className="shrink-0 font-mono text-xs text-[var(--fg-faint)]">
                        {categoryLabels[project.category] || project.category}
                        {project.year ? ` · ${project.year}` : ''}
                      </span>
                    </div>
                    {project.role && (
                      <div className="font-mono text-xs text-[var(--fg-faint)]">{project.role}</div>
                    )}
                    {project.summary && (
                      <p className="text-sm font-medium text-[var(--fg)]">{project.summary}</p>
                    )}
                    {project.descriptionMarkdown && (
                      <MarkdownContent markdown={project.descriptionMarkdown} />
                    )}
                    {project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {project.tags.map((tag) => (
                          <span key={tag} className="studio-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {project.links.length > 0 && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono text-[11px]">
                        {project.links.map((link) => (
                          <a key={link.id} href={link.url}>
                            {link.label}: {link.url.replace(/^https?:\/\//, '')}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {hasGallery && (
                  <div className="px-4 pb-4">
                    <div className="print-gallery-section">
                      <div className="print-gallery-label font-mono">
                        Media Gallery ({galleryItems.length})
                      </div>
                      <div className="print-gallery-rows">
                        {chunkGalleryRows(galleryItems, 2).map((row, rowIdx) => (
                          <div key={`${project.id}-row-${rowIdx}`} className="print-gallery-row">
                            {row.map((img, colIdx) => {
                              const mediaIdx = rowIdx * 2 + colIdx;
                              const isTrailingOdd = galleryItems.length > 1 && row.length === 1;
                              return (
                                <figure
                                  key={img.id || `${project.id}-media-${mediaIdx}`}
                                  className={`print-gallery-item ${
                                    isTrailingOdd ? 'print-gallery-item--half' : ''
                                  }`}
                                >
                                  <div className="print-gallery-frame">
                                    <img
                                      src={img.url}
                                      alt={img.caption || `${project.title} — ${mediaIdx + 1}`}
                                      className="print-gallery-img"
                                    />
                                  </div>
                                  {img.caption && (
                                    <figcaption className="print-gallery-caption font-mono">
                                      {img.caption}
                                    </figcaption>
                                  )}
                                </figure>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Dedicated Vector Print View: Compact CV Mode */}
      {exportableProjects.length > 0 && (
        <div className="print-only print-projects-compact">
          {exportableProjects.map((project) => (
            <div
              key={`print-compact-${project.id}`}
              className="print-card border-b border-[var(--border)] pb-2"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-semibold text-[var(--fg)]">
                  {project.title}
                  {project.role && (
                    <span className="font-normal text-[var(--fg-muted)]"> — {project.role}</span>
                  )}
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[var(--fg-faint)]">
                  {categoryLabels[project.category] || project.category}
                  {project.year ? ` · ${project.year}` : ''}
                </span>
              </div>
              {project.summary && (
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{project.summary}</p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10px] text-[var(--fg-faint)]">
                {project.tags.length > 0 && <span>{project.tags.join(' · ')}</span>}
                {project.links[0] && (
                  <a href={project.links[0].url}>
                    {project.links[0].url.replace(/^https?:\/\//, '')}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
