import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ChevronDown,
  Crop,
  GripVertical,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { GalleryImage, Project, ProjectLink } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { SlideOverDrawer } from './SlideOverDrawer';
import { ImageUploader } from './ImageUploader';
import { ImageEditorModal } from './ImageEditorModal';
import { UploadedMediaPicker } from './UploadedMediaPicker';
import { SocialIconPicker } from './SocialIconPicker';
import { MarkdownContent } from '../portfolio/MarkdownContent';
import {
  detectSocialIconFromUrl,
  getSocialIconMeta,
  SocialIcon,
  type SocialIconMeta,
} from '../icons/SocialIcons';
import { compressAndUploadImage } from '../../lib/imageUpload';
import { useSortable } from '../../hooks/useSortable';
import { arrayMove } from '../../hooks/usePortfolio';

interface ProjectEditorProps {
  open: boolean;
  project: Project | null; // null = create new
  categories: string[];
  ed: EditorUiStrings;
  onClose: () => void;
  onSave: (project: Project, isNew: boolean) => Promise<void>;
}

/** Creates a blank `Project` scaffold with sensible defaults for the Add Project drawer. */
function createEmptyProject(defaultCategory: string): Project {
  return {
    id: `proj-${Date.now()}`,
    title: '',
    year: String(new Date().getFullYear()),
    role: '',
    category: defaultCategory || 'Interactive Systems',
    tags: [],
    summary: '',
    descriptionMarkdown: '',
    coverImage: '',
    gallery: [],
    links: [],
    featured: false,
    hidden: false,
    includeInExport: true,
  };
}

/** Slide-over editor for creating or editing projects, Markdown notes, cover/gallery images, links, and export flags. */
export function ProjectEditor({
  open,
  project,
  categories,
  ed,
  onClose,
  onSave,
}: ProjectEditorProps) {
  const isNew = project === null;
  const [draft, setDraft] = useState<Project>(() =>
    project ? structuredClone(project) : createEmptyProject(categories[0])
  );
  const [tagsText, setTagsText] = useState('');
  const [descTab, setDescTab] = useState<'write' | 'preview'>('write');
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [galleryLibraryOpen, setGalleryLibraryOpen] = useState(false);
  const [iconPickerLinkId, setIconPickerLinkId] = useState<string | null>(null);
  const [editingGalleryImg, setEditingGalleryImg] = useState<GalleryImage | null>(null);
  const [saving, setSaving] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const initial = project ? structuredClone(project) : createEmptyProject(categories[0]);
    setDraft(initial);
    setTagsText(initial.tags.join(', '));
    setDescTab('write');
    setGalleryError(null);
    setGalleryLibraryOpen(false);
    setIconPickerLinkId(null);
  }, [open, project, categories]);

  const galleryListRef = useSortable<HTMLDivElement>({
    enabled: open && draft.gallery.length > 1,
    onReorder: (oldIndex, newIndex) => {
      setDraft((prev) => ({
        ...prev,
        gallery: arrayMove(prev.gallery, oldIndex, newIndex),
      }));
    },
  });

  /** Compresses one or more selected gallery images to WebP and appends them to the project's gallery. */
  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    e.target.value = '';
    setUploadingGallery(true);
    setGalleryError(null);
    try {
      const uploaded: GalleryImage[] = [];
      for (const file of files) {
        const res = await compressAndUploadImage(file, {
          maxWidthOrHeight: 1600,
          maxSizeMB: 0.35,
        });
        uploaded.push({
          id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: res.url,
          caption: '',
        });
      }
      setDraft((prev) => ({ ...prev, gallery: [...prev.gallery, ...uploaded] }));
    } catch (err) {
      setGalleryError(err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
    }
  };

  /** Toggles an already-uploaded image URL in or out of the project's gallery without re-uploading. */
  const handleToggleGalleryMedia = (url: string) => {
    setDraft((prev) => {
      const exists = prev.gallery.some((g) => g.url === url);
      if (exists) {
        return {
          ...prev,
          gallery: prev.gallery.filter((g) => g.url !== url),
        };
      }
      return {
        ...prev,
        gallery: [
          ...prev.gallery,
          {
            id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url,
            caption: '',
          },
        ],
      };
    });
  };

  /** Appends a new external link row and opens its visual platform icon picker. */
  const addLink = () => {
    const id = `pl-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      links: [...prev.links, { id, label: '', url: 'https://', type: 'globe' }],
    }));
    setIconPickerLinkId(id);
  };

  /** Applies a partial field update to a single project external link by ID. */
  const updateLink = (id: string, patch: Partial<ProjectLink>) => {
    setDraft((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  /** Updates a project link URL and automatically detects its matching platform icon and default label. */
  const handleLinkUrlChange = (link: ProjectLink, nextUrl: string) => {
    const detected = detectSocialIconFromUrl(nextUrl);
    if (detected) {
      const currentMeta = getSocialIconMeta(link.type);
      const shouldAutoLabel =
        !link.label.trim() ||
        link.label.trim().toLowerCase() === currentMeta.label.toLowerCase();

      updateLink(link.id, {
        url: nextUrl,
        type: detected.id,
        ...(shouldAutoLabel ? { label: detected.label } : {}),
      });
    } else {
      updateLink(link.id, { url: nextUrl });
    }
  };

  /** Applies a chosen icon from the visual picker to a project link and populates blank/default labels. */
  const handleSelectLinkIcon = (link: ProjectLink, meta: SocialIconMeta) => {
    const prevMeta = getSocialIconMeta(link.type);
    const shouldUpdateLabel =
      !link.label.trim() ||
      link.label.trim().toLowerCase() === prevMeta.label.toLowerCase();

    updateLink(link.id, {
      type: meta.id,
      ...(shouldUpdateLabel ? { label: meta.label } : {}),
    });
    setIconPickerLinkId(null);
  };

  /** Deletes an external link from the project draft. */
  const removeLink = (id: string) => {
    if (iconPickerLinkId === id) setIconPickerLinkId(null);
    setDraft((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
  };

  /** Cleans tags, links, and gallery items and saves the new or updated project. */
  const handleSave = async () => {
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const cleanedLinks = draft.links.filter((l) => l.label.trim() && l.url.trim());
      const cleanedGallery = draft.gallery.filter((g) => g.url.trim());

      await onSave(
        {
          ...draft,
          title: draft.title.trim(),
          category: draft.category.trim() || 'Interactive Systems',
          tags,
          links: cleanedLinks,
          gallery: cleanedGallery,
        },
        isNew
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <SlideOverDrawer
      open={open}
      title={isNew ? ed.addProjectTitle : `${ed.editProjectPrefix}: ${project?.title}`}
      subtitle={ed.projectEditorSubtitle}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="studio-btn">
            {ed.cancel}
          </button>
          <button
            type="button"
            disabled={saving || !draft.title.trim()}
            onClick={() => void handleSave()}
            className="studio-btn studio-btn-accent"
          >
            {saving ? ed.saving : isNew ? ed.createProject : ed.saveProject}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.projectTitleLabel}
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. LiDAR Loom"
              className="studio-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.yearLabel}
            </label>
            <input
              type="text"
              value={draft.year}
              onChange={(e) => setDraft((prev) => ({ ...prev, year: e.target.value }))}
              placeholder="2026"
              className="studio-input font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.categoryLabel}
            </label>
            <input
              type="text"
              list="project-category-options"
              value={draft.category}
              onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
              className="studio-input"
            />
            <datalist id="project-category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.yourRoleLabel}
            </label>
            <input
              type="text"
              value={draft.role}
              onChange={(e) => setDraft((prev) => ({ ...prev, role: e.target.value }))}
              placeholder="Lead Artist & Systems Engineer"
              className="studio-input"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            {ed.toolsTagsLabel}
          </label>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="TouchDesigner, ESP32, GLSL, WebAudio"
            className="studio-input font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            {ed.shortSummaryLabel}
          </label>
          <input
            type="text"
            value={draft.summary}
            onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
            placeholder="Concise one-sentence description of the work"
            className="studio-input"
          />
        </div>

        {/* Markdown Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.fullDescriptionLabel}
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setDescTab('write')}
                className="studio-btn min-h-[28px] px-2.5 py-0.5 text-xs"
                style={descTab === 'write' ? { borderColor: 'var(--accent)' } : undefined}
              >
                {ed.write}
              </button>
              <button
                type="button"
                onClick={() => setDescTab('preview')}
                className="studio-btn min-h-[28px] px-2.5 py-0.5 text-xs"
                style={descTab === 'preview' ? { borderColor: 'var(--accent)' } : undefined}
              >
                {ed.previewTab}
              </button>
            </div>
          </div>

          {descTab === 'write' ? (
            <textarea
              value={draft.descriptionMarkdown}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, descriptionMarkdown: e.target.value }))
              }
              rows={7}
              className="studio-textarea font-mono text-xs"
              placeholder="Write detailed architecture notes, artistic concept, technical specs..."
            />
          ) : (
            <div className="min-h-[150px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
              <MarkdownContent markdown={draft.descriptionMarkdown} />
            </div>
          )}
        </div>

        {/* Cover Image */}
        <ImageUploader
          label={ed.coverImageLabel}
          value={draft.coverImage}
          onChange={(url) => setDraft((prev) => ({ ...prev, coverImage: url }))}
          preset="cover"
          maxSizeMB={0.35}
        />

        {/* Gallery Images */}
        <div className="space-y-3 border-t border-[var(--border)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.galleryImagesLabel} ({draft.gallery.length})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGalleryLibraryOpen((v) => !v)}
                className="studio-btn min-h-[30px] px-2.5 text-xs"
                style={
                  galleryLibraryOpen
                    ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                    : undefined
                }
              >
                <Images className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Choose Uploaded</span>
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="studio-btn min-h-[30px] px-2.5 text-xs"
              >
                {uploadingGallery ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-[var(--accent)]" />
                )}
                <span>{ed.addGalleryImages}</span>
              </button>
            </div>
          </div>

          {galleryLibraryOpen && (
            <div className="rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg)] p-3">
              <UploadedMediaPicker
                mode="multi"
                defaultExpanded
                selectedUrls={draft.gallery.map((g) => g.url)}
                onToggle={handleToggleGalleryMedia}
                label="Click uploaded images to add or remove from gallery"
              />
            </div>
          )}

          {galleryError && (
            <p className="font-mono text-[11px] text-[var(--danger)]">{galleryError}</p>
          )}

          {draft.gallery.length > 0 && (
            <div ref={galleryListRef} className="space-y-2">
              {draft.gallery.map((img) => (
                <div
                  key={img.id}
                  data-id={img.id}
                  className="flex flex-col gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-2.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="drag-handle rounded p-1 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                      title="Drag to reorder image"
                    >
                      <GripVertical className="h-4 w-4" />
                    </button>
                    <img
                      src={img.url}
                      alt={img.caption || 'Gallery item'}
                      className="h-14 w-20 shrink-0 rounded-[var(--radius)] border border-[var(--border)] object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={img.caption}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        gallery: prev.gallery.map((g) =>
                          g.id === img.id ? { ...g, caption: e.target.value } : g
                        ),
                      }))
                    }
                    placeholder="Caption (optional)"
                    className="studio-input min-h-[34px] text-xs"
                  />
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingGalleryImg(img)}
                      className="studio-btn min-h-[34px] px-2"
                      title="Edit / Crop gallery image"
                      aria-label="Edit gallery image"
                    >
                      <Crop className="h-4 w-4 text-[var(--accent)]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((g) => g.id !== img.id),
                        }))
                      }
                      className="studio-btn studio-btn-danger min-h-[34px] px-2"
                      aria-label="Remove gallery image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* External Links (spacious 2-row card so URLs are always wide & readable) */}
        <div className="space-y-2.5 border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.externalLinksLabel}
            </span>
            <button type="button" onClick={addLink} className="studio-btn min-h-[30px] px-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> {ed.addLink}
            </button>
          </div>
          <div className="space-y-2.5">
            {draft.links.map((link) => {
              const meta = getSocialIconMeta(link.type);
              const pickerOpen = iconPickerLinkId === link.id;
              return (
                <div
                  key={link.id}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIconPickerLinkId(pickerOpen ? null : link.id)}
                      className="studio-btn min-h-[36px] shrink-0 px-2.5 text-xs"
                      style={
                        pickerOpen
                          ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                          : undefined
                      }
                      title={meta.label}
                    >
                      <SocialIcon name={link.type} className="h-4 w-4 text-[var(--accent)]" />
                      <span className="hidden max-w-[110px] truncate sm:inline">{meta.label}</span>
                      <ChevronDown className="h-3 w-3 opacity-70" />
                    </button>
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => updateLink(link.id, { label: e.target.value })}
                      placeholder={meta.label}
                      className="studio-input min-h-[36px] min-w-0 flex-1 text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(link.id)}
                      className="studio-btn studio-btn-danger min-h-[36px] shrink-0 px-2.5"
                      aria-label={ed.remove}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
                    <input
                      type="text"
                      value={link.url}
                      onChange={(e) => handleLinkUrlChange(link, e.target.value)}
                      placeholder={meta.placeholder || 'https://...'}
                      className="studio-input min-h-[36px] pl-8 font-mono text-xs"
                    />
                  </div>
                  {pickerOpen && (
                    <SocialIconPicker
                      selectedIcon={link.type}
                      searchPlaceholder={ed.searchPlatformPlaceholder}
                      closeLabel={ed.close}
                      onSelect={(item) => handleSelectLinkIcon(link, item)}
                      onClose={() => setIconPickerLinkId(null)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Visibility & Export Switches */}
        <div className="grid grid-cols-1 gap-2.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 sm:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
            <input
              type="checkbox"
              checked={draft.featured}
              onChange={(e) => setDraft((prev) => ({ ...prev, featured: e.target.checked }))}
            />
            <span>{ed.featuredStar}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
            <input
              type="checkbox"
              checked={draft.hidden}
              onChange={(e) => setDraft((prev) => ({ ...prev, hidden: e.target.checked }))}
            />
            <span>{ed.hiddenDraft}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
            <input
              type="checkbox"
              checked={draft.includeInExport}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, includeInExport: e.target.checked }))
              }
            />
            <span>{ed.includeInExport}</span>
          </label>
        </div>
      </div>
      <ImageEditorModal
        open={editingGalleryImg !== null}
        sourceFile={null}
        sourceUrl={editingGalleryImg?.url ?? null}
        preset="cover"
        initialShape="gallery-4-3"
        maxSizeMB={0.35}
        onClose={() => setEditingGalleryImg(null)}
        onUploaded={(result) => {
          if (!editingGalleryImg) return;
          setDraft((prev) => ({
            ...prev,
            gallery: prev.gallery.map((g) =>
              g.id === editingGalleryImg.id ? { ...g, url: result.url } : g
            ),
          }));
        }}
      />
    </SlideOverDrawer>
  );
}
