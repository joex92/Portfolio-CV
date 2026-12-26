import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Images,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useUploadedMedia } from '../../hooks/useUploadedMedia';
import { formatBytes } from '../../lib/imageUpload';

interface UploadedMediaPickerProps {
  /** Single-file selection (avatar, cover, share thumbnail) or multi-file toggle (project gallery). */
  mode?: 'single' | 'multi';
  /** Currently selected URL in single-select mode. */
  selectedUrl?: string;
  /** Currently selected URLs in multi-select mode. */
  selectedUrls?: string[];
  /** Custom section label above the thumbnail browser. */
  label?: string;
  /** Starts expanded in grid view instead of the compact horizontal strip. */
  defaultExpanded?: boolean;
  /** Called when a thumbnail is clicked in single-select mode. */
  onSelect?: (url: string) => void;
  /** Called when a thumbnail is toggled in multi-select mode. */
  onToggle?: (url: string) => void;
}

const CHECKERBOARD_STYLE = {
  backgroundImage:
    'linear-gradient(45deg, #252830 25%, transparent 25%), linear-gradient(-45deg, #252830 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252830 75%), linear-gradient(-45deg, transparent 75%, #252830 75%)',
  backgroundSize: '10px 10px',
  backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
  backgroundColor: '#16181f',
} as const;

/** Reusable browser for selecting already-uploaded files from `uploads/` without re-uploading duplicates. */
export function UploadedMediaPicker({
  mode = 'single',
  selectedUrl = '',
  selectedUrls = [],
  label = 'Or choose from uploaded media',
  defaultExpanded = false,
  onSelect,
  onToggle,
}: UploadedMediaPickerProps) {
  const { files, loading, error, refresh } = useUploadedMedia(true);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [search, setSearch] = useState('');

  const selectedSet = useMemo(() => {
    if (mode === 'multi') return new Set(selectedUrls);
    return selectedUrl ? new Set([selectedUrl]) : new Set<string>();
  }, [mode, selectedUrl, selectedUrls]);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) =>
        f.filename.toLowerCase().includes(q) ||
        f.ext.toLowerCase().includes(q) ||
        (f.isSeed && 'seed default'.includes(q))
    );
  }, [files, search]);

  /** Handles thumbnail click according to single-select or multi-select mode. */
  const handlePick = (url: string) => {
    if (mode === 'multi') {
      onToggle?.(url);
    } else {
      onSelect?.(url);
    }
  };

  if (!loading && !error && files.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
          <Images className="h-3 w-3 text-[var(--accent)]" />
          <span>
            {label} ({files.length})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {files.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--accent)] hover:underline"
            >
              {expanded ? (
                <>
                  <span>Compact</span>
                  <ChevronUp className="h-3 w-3" />
                </>
              ) : (
                <>
                  <span>Browse all</span>
                  <ChevronDown className="h-3 w-3" />
                </>
              )}
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => void refresh()}
            className="rounded p-1 text-[var(--fg-faint)] hover:text-[var(--accent)] disabled:opacity-50"
            title="Refresh uploaded files list"
            aria-label="Refresh uploaded files list"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <p className="font-mono text-[10px] text-[var(--danger)]">{error}</p>
      )}

      {expanded && files.length > 4 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--fg-faint)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by filename or format (png, webp, jpg, seed)..."
            className="studio-input min-h-[30px] pl-7 font-mono text-[11px]"
          />
        </div>
      )}

      {loading && files.length === 0 ? (
        <div className="flex items-center gap-1.5 py-2 font-mono text-[10px] text-[var(--fg-faint)]">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Loading uploaded files…</span>
        </div>
      ) : expanded ? (
        <div className="max-h-56 overflow-y-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-2">
          {filteredFiles.length === 0 ? (
            <p className="py-4 text-center font-mono text-[11px] text-[var(--fg-faint)]">
              No uploaded files match &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {filteredFiles.map((file) => {
                const selected = selectedSet.has(file.url);
                return (
                  <button
                    key={file.filename}
                    type="button"
                    onClick={() => handlePick(file.url)}
                    title={`${file.filename} · ${formatBytes(file.bytes)}`}
                    className="group relative flex flex-col overflow-hidden rounded-[var(--radius)] border text-left transition-all hover:border-[var(--accent)]"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border)',
                      boxShadow: selected ? '0 0 0 1px var(--accent)' : undefined,
                    }}
                  >
                    <div
                      className="relative flex h-16 w-full items-center justify-center overflow-hidden"
                      style={CHECKERBOARD_STYLE}
                    >
                      <img
                        src={file.url}
                        alt={file.filename}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                      {selected && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 border-t border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 font-mono text-[9px] text-[var(--fg-muted)]">
                      <span className="truncate">
                        {file.isSeed ? file.filename.replace(/^seed-/, '') : file.ext}
                      </span>
                      <span className="shrink-0 text-[var(--fg-faint)]">
                        {formatBytes(file.bytes)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {files.map((file) => {
            const selected = selectedSet.has(file.url);
            return (
              <button
                key={file.filename}
                type="button"
                onClick={() => handlePick(file.url)}
                title={`${file.filename} · ${formatBytes(file.bytes)}`}
                className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[var(--radius)] border transition-all hover:border-[var(--accent)]"
                style={{
                  ...CHECKERBOARD_STYLE,
                  borderColor: selected ? 'var(--accent)' : 'var(--border)',
                  boxShadow: selected ? '0 0 0 1px var(--accent)' : undefined,
                  opacity: selected ? 1 : 0.85,
                }}
              >
                <img
                  src={file.url}
                  alt={file.filename}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
                {selected && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
                <span className="pointer-events-none absolute bottom-0 left-0 right-0 truncate bg-black/70 px-1 text-center font-mono text-[8px] leading-tight text-white/90">
                  {file.ext} · {formatBytes(file.bytes)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
