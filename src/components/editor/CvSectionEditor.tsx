import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Link2, Plus, Trash2 } from 'lucide-react';
import type { CvItem, CvSection, CvSectionType, SkillGroup } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { SlideOverDrawer } from './SlideOverDrawer';
import { SocialIconPicker } from './SocialIconPicker';
import {
  detectSocialIconFromUrl,
  getSocialIconMeta,
  SocialIcon,
  type SocialIconMeta,
} from '../icons/SocialIcons';
import { useSortable } from '../../hooks/useSortable';
import { arrayMove } from '../../hooks/usePortfolio';

interface CvSectionEditorProps {
  open: boolean;
  section: CvSection | null; // null = create new
  ed: EditorUiStrings;
  onClose: () => void;
  onSave: (section: CvSection, isNew: boolean) => Promise<void>;
}

const SECTION_TYPES: { value: CvSectionType; label: string }[] = [
  { value: 'experience', label: 'Experience' },
  { value: 'exhibitions', label: 'Exhibitions & Events' },
  { value: 'education', label: 'Education' },
  { value: 'skills', label: 'Technical & Artistic Skills' },
  { value: 'custom', label: 'Custom Section' },
];

/** Creates an empty CV section scaffold for the Add CV Section drawer. */
function createEmptySection(): CvSection {
  return {
    id: `sec-${Date.now()}`,
    type: 'custom',
    title: '',
    showOnWeb: true,
    includeInExport: true,
    items: [],
    skillGroups: [],
  };
}

/** Creates a blank timeline entry scaffold for Experience, Exhibitions, Education, or Custom sections. */
function createEmptyItem(): CvItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    title: '',
    organization: '',
    location: '',
    period: '',
    descriptionMarkdown: '',
    url: '',
    tags: [],
    hidden: false,
  };
}

/** Creates a blank skill category group scaffold for Skills sections. */
function createEmptySkillGroup(): SkillGroup {
  return {
    id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    label: '',
    skills: [],
  };
}

/** Slide-over editor for CV section metadata, web/export visibility toggles, and drag-reorderable entries or skill groups. */
export function CvSectionEditor({ open, section, ed, onClose, onSave }: CvSectionEditorProps) {
  const isNew = section === null;
  const [draft, setDraft] = useState<CvSection>(() =>
    section ? structuredClone(section) : createEmptySection()
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [iconPickerItemId, setIconPickerItemId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const initial = section ? structuredClone(section) : createEmptySection();
    setDraft(initial);
    setExpandedId(initial.items[0]?.id ?? null);
    setIconPickerItemId(null);
  }, [open, section]);

  const itemsRef = useSortable<HTMLDivElement>({
    enabled: open && draft.type !== 'skills' && draft.items.length > 1,
    onReorder: (oldIndex, newIndex) => {
      setDraft((prev) => ({
        ...prev,
        items: arrayMove(prev.items, oldIndex, newIndex),
      }));
    },
  });

  const skillsRef = useSortable<HTMLDivElement>({
    enabled: open && draft.type === 'skills' && draft.skillGroups.length > 1,
    onReorder: (oldIndex, newIndex) => {
      setDraft((prev) => ({
        ...prev,
        skillGroups: arrayMove(prev.skillGroups, oldIndex, newIndex),
      }));
    },
  });

  /** Applies a partial update to a single CV entry by ID. */
  const updateItem = (id: string, patch: Partial<CvItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  /** Updates a CV entry link URL and automatically detects its platform icon when possible. */
  const handleItemUrlChange = (item: CvItem, nextUrl: string) => {
    const detected = detectSocialIconFromUrl(nextUrl);
    if (detected) {
      updateItem(item.id, { url: nextUrl, urlIcon: detected.id });
    } else {
      updateItem(item.id, { url: nextUrl });
    }
  };

  /** Assigns a selected platform icon to a CV entry's external link. */
  const handleSelectItemIcon = (item: CvItem, meta: SocialIconMeta) => {
    updateItem(item.id, { urlIcon: meta.id });
    setIconPickerItemId(null);
  };

  /** Prepends a new CV entry to the section and expands it for immediate editing. */
  const addItem = () => {
    const fresh = createEmptyItem();
    setDraft((prev) => ({ ...prev, items: [fresh, ...prev.items] }));
    setExpandedId(fresh.id);
  };

  /** Deletes a CV entry by ID from the draft section. */
  const removeItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  /** Appends a new skill group card to a Skills section. */
  const addSkillGroup = () => {
    setDraft((prev) => ({
      ...prev,
      skillGroups: [...prev.skillGroups, createEmptySkillGroup()],
    }));
  };

  /** Applies a partial update to a skill group by ID. */
  const updateSkillGroup = (id: string, patch: Partial<SkillGroup>) => {
    setDraft((prev) => ({
      ...prev,
      skillGroups: prev.skillGroups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  /** Deletes a skill group from a Skills section. */
  const removeSkillGroup = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      skillGroups: prev.skillGroups.filter((g) => g.id !== id),
    }));
  };

  /** Filters out blank entries/groups and persists the CV section changes. */
  const handleSave = async () => {
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      const cleanedItems = draft.items.filter((i) => i.title.trim());
      const cleanedSkills = draft.skillGroups.filter((g) => g.label.trim());
      await onSave(
        {
          ...draft,
          title: draft.title.trim(),
          items: cleanedItems,
          skillGroups: cleanedSkills,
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
      title={isNew ? ed.addCvSectionTitle : `${ed.editSectionPrefix}: ${section?.title}`}
      subtitle={ed.cvEditorSubtitle}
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
            {saving ? ed.saving : isNew ? ed.createSection : ed.saveSection}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.sectionTitleLabel}
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Residencies & Grants"
              className="studio-input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.layoutTypeLabel}
            </label>
            <select
              value={draft.type}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, type: e.target.value as CvSectionType }))
              }
              className="studio-select"
            >
              {SECTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visibility toggles */}
        <div className="grid grid-cols-1 gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
            <input
              type="checkbox"
              checked={draft.showOnWeb}
              onChange={(e) => setDraft((prev) => ({ ...prev, showOnWeb: e.target.checked }))}
            />
            <span>{ed.showOnWebLabel}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
            <input
              type="checkbox"
              checked={draft.includeInExport}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, includeInExport: e.target.checked }))
              }
            />
            <span>{ed.includeInExportLabel}</span>
          </label>
        </div>

        {draft.type === 'skills' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                {ed.skillGroupsLabel} ({draft.skillGroups.length})
              </span>
              <button
                type="button"
                onClick={addSkillGroup}
                className="studio-btn min-h-[30px] px-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> {ed.addGroup}
              </button>
            </div>

            <div ref={skillsRef} className="space-y-3">
              {draft.skillGroups.map((group) => (
                <div
                  key={group.id}
                  data-id={group.id}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="drag-handle rounded p-1 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      value={group.label}
                      onChange={(e) => updateSkillGroup(group.id, { label: e.target.value })}
                      placeholder="Group label (e.g. Hardware & Fabrication)"
                      className="studio-input min-h-[36px] text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => removeSkillGroup(group.id)}
                      className="studio-btn studio-btn-danger min-h-[36px] px-2"
                      aria-label="Delete skill group"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={group.skills.join(', ')}
                    onChange={(e) =>
                      updateSkillGroup(group.id, {
                        skills: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Comma-separated skills (e.g. ESP32, KiCad, DMX512)"
                    className="studio-input min-h-[36px] font-mono text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                {ed.entriesLabel} ({draft.items.length}) — {ed.dragToReorder}
              </span>
              <button
                type="button"
                onClick={addItem}
                className="studio-btn studio-btn-accent min-h-[30px] px-2.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> {ed.addEntry}
              </button>
            </div>

            <div ref={itemsRef} className="space-y-2.5">
              {draft.items.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <div
                    key={item.id}
                    data-id={item.id}
                    className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 bg-[var(--bg-subtle)] px-3 py-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <button
                          type="button"
                          className="drag-handle rounded p-0.5 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                          title="Drag to reorder entry"
                        >
                          <GripVertical className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="truncate text-left text-xs font-semibold text-[var(--fg)]"
                        >
                          {item.title || '(Untitled entry)'}
                          {item.period ? ` · ${item.period}` : ''}
                        </button>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="rounded p-1 text-[var(--fg-muted)] hover:text-[var(--fg)]"
                          aria-label="Toggle entry fields"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="rounded p-1 text-[var(--fg-muted)] hover:text-[var(--danger)]"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-3 p-3.5">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateItem(item.id, { title: e.target.value })}
                            placeholder="Title / Role / Degree *"
                            className="studio-input text-xs"
                          />
                          <input
                            type="text"
                            value={item.period}
                            onChange={(e) => updateItem(item.id, { period: e.target.value })}
                            placeholder="Period (e.g. 2023 — Present)"
                            className="studio-input font-mono text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={item.organization}
                            onChange={(e) => updateItem(item.id, { organization: e.target.value })}
                            placeholder="Organization / Venue / Institution"
                            className="studio-input text-xs"
                          />
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => updateItem(item.id, { location: e.target.value })}
                            placeholder="Location (e.g. Berlin, DE)"
                            className="studio-input text-xs"
                          />
                        </div>

                        <textarea
                          value={item.descriptionMarkdown}
                          onChange={(e) =>
                            updateItem(item.id, { descriptionMarkdown: e.target.value })
                          }
                          rows={3}
                          placeholder="Markdown bullets or concise notes..."
                          className="studio-textarea font-mono text-xs"
                        />

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {(() => {
                              const resolvedIcon =
                                item.urlIcon || detectSocialIconFromUrl(item.url)?.id || 'demo';
                              const iconMeta = getSocialIconMeta(resolvedIcon);
                              const pickerOpen = iconPickerItemId === item.id;
                              return (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setIconPickerItemId(pickerOpen ? null : item.id)
                                  }
                                  className="studio-btn min-h-[38px] shrink-0 px-2.5 text-xs"
                                  style={
                                    pickerOpen
                                      ? {
                                          borderColor: 'var(--accent)',
                                          backgroundColor: 'var(--accent-soft)',
                                        }
                                      : undefined
                                  }
                                  title={`Link icon: ${iconMeta.label}`}
                                >
                                  <SocialIcon
                                    name={resolvedIcon}
                                    className="h-4 w-4 text-[var(--accent)]"
                                  />
                                  <span className="hidden max-w-[96px] truncate sm:inline">
                                    {iconMeta.label}
                                  </span>
                                  <ChevronDown className="h-3 w-3 opacity-70" />
                                </button>
                              );
                            })()}
                            <div className="relative min-w-0 flex-1">
                              <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
                              <input
                                type="text"
                                value={item.url}
                                onChange={(e) => handleItemUrlChange(item, e.target.value)}
                                placeholder="Link URL (optional, auto-detects icon)"
                                className="studio-input min-h-[38px] pl-8 font-mono text-xs"
                              />
                            </div>
                          </div>

                          {iconPickerItemId === item.id && (
                            <SocialIconPicker
                              selectedIcon={
                                item.urlIcon || detectSocialIconFromUrl(item.url)?.id || 'demo'
                              }
                              searchPlaceholder={ed.searchPlatformPlaceholder}
                              closeLabel={ed.close}
                              onSelect={(meta) => handleSelectItemIcon(item, meta)}
                              onClose={() => setIconPickerItemId(null)}
                            />
                          )}
                        </div>

                        <input
                          type="text"
                          value={item.tags.join(', ')}
                          onChange={(e) =>
                            updateItem(item.id, {
                              tags: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Tags (comma-separated)"
                          className="studio-input font-mono text-xs"
                        />

                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--fg-muted)]">
                          <input
                            type="checkbox"
                            checked={item.hidden}
                            onChange={(e) => updateItem(item.id, { hidden: e.target.checked })}
                          />
                          <span>Hide this entry from visitors &amp; exports</span>
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
}
