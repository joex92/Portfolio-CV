import { Search, X } from 'lucide-react';

interface ProjectFiltersProps {
  categories: string[];
  categoryLabels?: Record<string, string>;
  counts: Record<string, number>;
  totalCount: number;
  activeCategory: string;
  activeTag: string | null;
  searchQuery: string;
  allLabel?: string;
  searchPlaceholder?: string;
  onCategoryChange: (cat: string) => void;
  onClearTag: () => void;
  onSearchChange: (q: string) => void;
}

/** Category pill filter bar, active tag chip, and keyword search input for filtering the projects showcase. */
export function ProjectFilters({
  categories,
  categoryLabels = {},
  counts,
  totalCount,
  activeCategory,
  activeTag,
  searchQuery,
  allLabel = 'All',
  searchPlaceholder = 'Filter title, tool, tag…',
  onCategoryChange,
  onClearTag,
  onSearchChange,
}: ProjectFiltersProps) {
  return (
    <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onCategoryChange('All')}
          className="studio-btn min-h-[32px] px-3 py-1 font-mono text-xs"
          style={
            activeCategory === 'All'
              ? {
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                  borderColor: 'var(--accent)',
                }
              : undefined
          }
        >
          <span>{allLabel}</span>
          <span className="opacity-70">{totalCount}</span>
        </button>

        {categories.map((cat) => {
          const active = activeCategory === cat;
          const count = counts[cat] || 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className="studio-btn min-h-[32px] px-3 py-1 font-mono text-xs"
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                      borderColor: 'var(--accent)',
                    }
                  : undefined
              }
            >
              <span>{categoryLabels[cat] || cat}</span>
              <span className="opacity-70">{count}</span>
            </button>
          );
        })}

        {activeTag && (
          <button
            type="button"
            onClick={onClearTag}
            className="inline-flex items-center gap-1 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs text-[var(--fg)]"
          >
            <span>#{activeTag}</span>
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="relative w-full sm:w-60">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="studio-input min-h-[34px] pl-8 pr-8 text-xs font-mono"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--fg-faint)] hover:text-[var(--fg)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
