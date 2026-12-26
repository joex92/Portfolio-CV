import { useEffect, useState } from 'react';
import { ChevronDown, GripVertical, Link2, Plus, Search, Trash2, X } from 'lucide-react';
import type { LinkItem, Profile } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { SlideOverDrawer } from './SlideOverDrawer';
import { ImageUploader } from './ImageUploader';
import { MarkdownContent } from '../portfolio/MarkdownContent';
import {
  detectSocialIconFromUrl,
  getSocialIconMeta,
  SOCIAL_ICON_CATEGORIES,
  SOCIAL_ICONS,
  SocialIcon,
  type SocialIconMeta,
} from '../icons/SocialIcons';
import { useSortable } from '../../hooks/useSortable';
import { arrayMove } from '../../hooks/usePortfolio';

interface ProfileEditorProps {
  open: boolean;
  profile: Profile;
  categories: string[];
  ed: EditorUiStrings;
  onClose: () => void;
  onSave: (profile: Profile, categories: string[]) => Promise<void>;
}

/** Slide-over editor for profile identity, avatar, availability badge, Markdown bio, Linktree-style social links, and categories. */
export function ProfileEditor({
  open,
  profile,
  categories,
  ed,
  onClose,
  onSave,
}: ProfileEditorProps) {
  const [draft, setDraft] = useState<Profile>(profile);
  const [rolesText, setRolesText] = useState(profile.roles.join(', '));
  const [categoriesText, setCategoriesText] = useState(categories.join(', '));
  const [bioTab, setBioTab] = useState<'write' | 'preview'>('write');
  const [iconPickerLinkId, setIconPickerLinkId] = useState<string | null>(null);
  const [iconSearch, setIconSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(structuredClone(profile));
    setRolesText(profile.roles.join(', '));
    setCategoriesText(categories.join(', '));
    setBioTab('write');
    setIconPickerLinkId(null);
    setIconSearch('');
  }, [open, profile, categories]);

  const linksListRef = useSortable<HTMLDivElement>({
    enabled: open && draft.links.length > 1,
    onReorder: (oldIndex, newIndex) => {
      setDraft((prev) => ({
        ...prev,
        links: arrayMove(prev.links, oldIndex, newIndex),
      }));
    },
  });

  /** Updates one social link entry by ID with a partial field patch. */
  const updateLink = (id: string, patch: Partial<LinkItem>) => {
    setDraft((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  /** Updates a social link URL and automatically detects the matching brand icon and default label. */
  const handleLinkUrlChange = (link: LinkItem, nextUrl: string) => {
    const detected = detectSocialIconFromUrl(nextUrl);
    if (detected) {
      const currentMeta = getSocialIconMeta(link.icon);
      const shouldAutoLabel =
        !link.label.trim() ||
        link.label.trim().toLowerCase() === currentMeta.label.toLowerCase() ||
        link.label.trim().toLowerCase() === 'new link';

      updateLink(link.id, {
        url: nextUrl,
        icon: detected.id,
        ...(shouldAutoLabel ? { label: detected.label } : {}),
      });
    } else {
      updateLink(link.id, { url: nextUrl });
    }
  };

  /** Applies a chosen platform icon from the visual picker and updates blank/default labels cleanly. */
  const handleSelectIcon = (link: LinkItem, meta: SocialIconMeta) => {
    const prevMeta = getSocialIconMeta(link.icon);
    const shouldUpdateLabel =
      !link.label.trim() ||
      link.label.trim().toLowerCase() === prevMeta.label.toLowerCase() ||
      link.label.trim().toLowerCase() === 'new link';

    updateLink(link.id, {
      icon: meta.id,
      ...(shouldUpdateLabel ? { label: meta.label } : {}),
    });
    setIconPickerLinkId(null);
    setIconSearch('');
  };

  /** Appends a new social link row and opens its visual icon picker when created without a preset. */
  const addLink = (preset?: SocialIconMeta) => {
    const id = `lnk-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        {
          id,
          label: preset ? preset.label : '',
          url: preset?.placeholder?.startsWith('mailto:') ? 'mailto:' : 'https://',
          icon: preset ? preset.id : 'globe',
        },
      ],
    }));
    if (!preset) {
      setIconPickerLinkId(id);
      setIconSearch('');
    }
  };

  /** Removes a social link entry from the draft profile. */
  const removeLink = (id: string) => {
    if (iconPickerLinkId === id) setIconPickerLinkId(null);
    setDraft((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
  };

  /** Normalizes comma-separated roles/categories and saves the edited profile to the server. */
  const handleSave = async () => {
    if (!draft.name.trim()) return;
    setSaving(true);
    try {
      const roles = rolesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const nextCategories = categoriesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanedLinks = draft.links.filter((l) => l.label.trim() && l.url.trim());
      await onSave(
        {
          ...draft,
          name: draft.name.trim(),
          roles,
          links: cleanedLinks,
        },
        nextCategories.length > 0 ? nextCategories : categories
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const filteredIcons = iconSearch.trim()
    ? SOCIAL_ICONS.filter(
        (item) =>
          item.label.toLowerCase().includes(iconSearch.trim().toLowerCase()) ||
          item.id.toLowerCase().includes(iconSearch.trim().toLowerCase()) ||
          item.category.toLowerCase().includes(iconSearch.trim().toLowerCase())
      )
    : SOCIAL_ICONS;

  return (
    <SlideOverDrawer
      open={open}
      title={ed.editProfileTitle}
      subtitle={ed.editProfileSubtitle}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="studio-btn">
            {ed.cancel}
          </button>
          <button
            type="button"
            disabled={saving || !draft.name.trim()}
            onClick={() => void handleSave()}
            className="studio-btn studio-btn-accent"
          >
            {saving ? ed.saving : ed.saveProfile}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <ImageUploader
          label={ed.avatarLabel}
          value={draft.avatarUrl}
          onChange={(url) => setDraft((prev) => ({ ...prev, avatarUrl: url }))}
          preset="avatar"
          maxSizeMB={0.18}
          compact
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.nameLabel}
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              className="studio-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.locationLabel}
            </label>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
              placeholder="Berlin, DE / Remote"
              className="studio-input"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            {ed.taglineLabel}
          </label>
          <input
            type="text"
            value={draft.tagline}
            onChange={(e) => setDraft((prev) => ({ ...prev, tagline: e.target.value }))}
            className="studio-input"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            {ed.rolesLabel}
          </label>
          <input
            type="text"
            value={rolesText}
            onChange={(e) => setRolesText(e.target.value)}
            placeholder="Creative Technologist, Interactive Artist, Hardware Engineer"
            className="studio-input"
          />
        </div>

        {/* Availability Badge */}
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.availabilityBadge}
            </span>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--fg)]">
              <input
                type="checkbox"
                checked={draft.availability.show}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    availability: { ...prev.availability, show: e.target.checked },
                  }))
                }
              />
              <span>{ed.showBadge}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={draft.availability.status}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  availability: {
                    ...prev.availability,
                    status: e.target.value as Profile['availability']['status'],
                  },
                }))
              }
              className="studio-select"
            >
              <option value="available">Available (Green)</option>
              <option value="limited">Limited (Amber)</option>
              <option value="unavailable">Booked (Muted)</option>
            </select>
            <input
              type="text"
              value={draft.availability.label}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  availability: { ...prev.availability, label: e.target.value },
                }))
              }
              placeholder="Available for commissions"
              className="studio-input sm:col-span-2"
            />
          </div>
        </div>

        {/* Markdown Bio */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.bioMarkdown}
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setBioTab('write')}
                className="studio-btn min-h-[28px] px-2.5 py-0.5 text-xs"
                style={bioTab === 'write' ? { borderColor: 'var(--accent)' } : undefined}
              >
                {ed.write}
              </button>
              <button
                type="button"
                onClick={() => setBioTab('preview')}
                className="studio-btn min-h-[28px] px-2.5 py-0.5 text-xs"
                style={bioTab === 'preview' ? { borderColor: 'var(--accent)' } : undefined}
              >
                {ed.previewTab}
              </button>
            </div>
          </div>

          {bioTab === 'write' ? (
            <textarea
              value={draft.bioMarkdown}
              onChange={(e) => setDraft((prev) => ({ ...prev, bioMarkdown: e.target.value }))}
              rows={5}
              className="studio-textarea font-mono text-xs"
              placeholder="Supports **bold**, *italic*, bullet lists, and [links](https://...)"
            />
          ) : (
            <div className="min-h-[120px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
              <MarkdownContent markdown={draft.bioMarkdown} />
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.emailLabel}
            </label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
              className="studio-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {ed.websiteLabel}
            </label>
            <input
              type="url"
              value={draft.website}
              onChange={(e) => setDraft((prev) => ({ ...prev, website: e.target.value }))}
              placeholder="https://..."
              className="studio-input"
            />
          </div>
        </div>

        {/* Social & Profile Links (clean 2-row spacious layout: URL always full-width & readable) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                {ed.socialLinksHeading} ({draft.links.length})
              </span>
              <p className="text-[11px] text-[var(--fg-faint)]">{ed.socialLinksHint}</p>
            </div>
            <button
              type="button"
              onClick={() => addLink()}
              className="studio-btn studio-btn-accent min-h-[32px] px-2.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> {ed.addSocialLink}
            </button>
          </div>

          <div ref={linksListRef} className="space-y-2.5">
            {draft.links.map((link) => {
              const meta = getSocialIconMeta(link.icon);
              const pickerOpen = iconPickerLinkId === link.id;
              return (
                <div
                  key={link.id}
                  data-id={link.id}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2"
                >
                  {/* Row 1: Drag + Icon Picker + Label + Delete */}
                  <div className="flex items-center gap-2">
                    {draft.links.length > 1 && (
                      <button
                        type="button"
                        className="drag-handle shrink-0 rounded p-1 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                        title={ed.dragToReorder}
                        aria-label={ed.dragToReorder}
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIconPickerLinkId(pickerOpen ? null : link.id);
                        setIconSearch('');
                      }}
                      className="studio-btn min-h-[38px] shrink-0 px-2.5 text-xs"
                      style={
                        pickerOpen
                          ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                          : undefined
                      }
                      title={`${meta.label}`}
                    >
                      <SocialIcon name={link.icon} className="h-4 w-4 text-[var(--accent)]" />
                      <span className="hidden max-w-[100px] truncate sm:inline">{meta.label}</span>
                      <ChevronDown className="h-3 w-3 opacity-70" />
                    </button>

                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => updateLink(link.id, { label: e.target.value })}
                      placeholder={meta.label}
                      className="studio-input min-h-[38px] min-w-0 flex-1 text-xs font-medium"
                    />

                    <button
                      type="button"
                      onClick={() => removeLink(link.id)}
                      aria-label={ed.remove}
                      className="studio-btn studio-btn-danger min-h-[38px] shrink-0 px-2.5"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Row 2: Full-width spacious URL field */}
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

                  {/* Visual Linktree-style Social Icon Picker */}
                  {pickerOpen && (
                    <div className="rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
                          <input
                            type="search"
                            value={iconSearch}
                            onChange={(e) => setIconSearch(e.target.value)}
                            placeholder={ed.searchPlatformPlaceholder}
                            className="studio-input min-h-[34px] pl-8 text-xs"
                            autoFocus
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setIconPickerLinkId(null)}
                          className="studio-btn min-h-[34px] px-2"
                          aria-label={ed.close}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                        {SOCIAL_ICON_CATEGORIES.map((category) => {
                          const items = filteredIcons.filter((i) => i.category === category);
                          if (items.length === 0) return null;
                          return (
                            <div key={category} className="space-y-1.5">
                              <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
                                {category}
                              </div>
                              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                                {items.map((item) => {
                                  const selected = item.id === meta.id;
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => handleSelectIcon(link, item)}
                                      className="flex items-center gap-2 rounded-[var(--radius)] border px-2.5 py-2 text-left text-xs transition-colors hover:border-[var(--accent)]"
                                      style={{
                                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                                        backgroundColor: selected
                                          ? 'var(--accent-soft)'
                                          : 'var(--bg)',
                                        color: 'var(--fg)',
                                      }}
                                    >
                                      <SocialIcon
                                        name={item.id}
                                        className="h-4 w-4 shrink-0 text-[var(--accent)]"
                                      />
                                      <span className="truncate">{item.label}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}

                        {filteredIcons.length === 0 && (
                          <p className="py-4 text-center font-mono text-xs text-[var(--fg-faint)]">
                            No matching platforms. Try &ldquo;Website / Other&rdquo;.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Project Filter Categories */}
        <div className="space-y-1.5 border-t border-[var(--border)] pt-4">
          <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            {ed.projectCategoriesLabel}
          </label>
          <input
            type="text"
            value={categoriesText}
            onChange={(e) => setCategoriesText(e.target.value)}
            placeholder="Interactive Systems, Audio/Visual, Hardware, Web/Code"
            className="studio-input"
          />
        </div>
      </div>
    </SlideOverDrawer>
  );
}
