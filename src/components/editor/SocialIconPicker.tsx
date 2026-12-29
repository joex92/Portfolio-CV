import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  getSocialIconMeta,
  SOCIAL_ICON_CATEGORIES,
  SOCIAL_ICONS,
  SocialIcon,
  type SocialIconMeta,
} from '../icons/SocialIcons';

interface SocialIconPickerProps {
  /** Currently selected icon ID (normalized internally). */
  selectedIcon: string;
  /** Localized search placeholder string. */
  searchPlaceholder?: string;
  /** Localized close button aria-label. */
  closeLabel?: string;
  /** Called when the user selects a platform icon from the catalog. */
  onSelect: (meta: SocialIconMeta) => void;
  /** Called when the user closes the picker panel. */
  onClose: () => void;
}

/** Reusable searchable, categorized visual picker exposing all 45+ profile/social platform icons for any external link. */
export function SocialIconPicker({
  selectedIcon,
  searchPlaceholder = 'Search platform (GitHub, YouTube, Instagram, Bandcamp...)',
  closeLabel = 'Close',
  onSelect,
  onClose,
}: SocialIconPickerProps) {
  const [search, setSearch] = useState('');
  const activeMeta = getSocialIconMeta(selectedIcon);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SOCIAL_ICONS;
    return SOCIAL_ICONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="studio-input min-h-[34px] pl-8 text-xs"
            autoFocus
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          className="studio-btn min-h-[34px] px-2"
          aria-label={closeLabel}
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
                  const selected = item.id === activeMeta.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect(item)}
                      className="flex items-center gap-2 rounded-[var(--radius)] border px-2.5 py-2 text-left text-xs transition-colors hover:border-[var(--accent)]"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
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
  );
}
