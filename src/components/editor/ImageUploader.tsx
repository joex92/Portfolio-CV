import { useRef, useState, type ChangeEvent } from 'react';
import { Crop, ImagePlus, Trash2 } from 'lucide-react';
import { formatBytes, type UploadResult } from '../../lib/imageUpload';
import {
  ImageEditorModal,
  type CropShapeId,
  type ImageEditorPreset,
  type ShareThumbnailBundle,
} from './ImageEditorModal';
import { UploadedMediaPicker } from './UploadedMediaPicker';

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploadedAll?: (bundle: ShareThumbnailBundle) => void;
  preset?: ImageEditorPreset;
  initialShape?: CropShapeId;
  maxSizeMB?: number;
  compact?: boolean;
  /** Shows the inline picker of already-uploaded files from `uploads/` (enabled by default). */
  showLibrary?: boolean;
}

/** Image input component that routes uploads through Edit Image Mode and allows picking already-uploaded media. */
export function ImageUploader({
  label,
  value,
  onChange,
  onUploadedAll,
  preset = 'generic',
  initialShape,
  maxSizeMB = 0.35,
  compact = false,
  showLibrary = true,
}: ImageUploaderProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [editorSource, setEditorSource] = useState<{
    open: boolean;
    file: File | null;
    url: string | null;
  }>({ open: false, file: null, url: null });
  const [stats, setStats] = useState<string | null>(null);

  /** Opens Edit Image Mode immediately after selecting a local file so the raw file is never uploaded unedited. */
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setEditorSource({ open: true, file, url: null });
  };

  /** Opens Edit Image Mode for an already-uploaded image URL to re-frame, re-color, or export all variants. */
  const handleEditExisting = () => {
    if (!value.trim()) return;
    setEditorSource({ open: true, file: null, url: value.trim() });
  };

  /** Stores the uploaded URL and renders a human-readable compression savings readout. */
  const handleUploaded = (result: UploadResult) => {
    onChange(result.url);
    const fmt = result.mimeType.replace('image/', '').toUpperCase();
    if (result.originalBytes > 0 && result.originalBytes !== result.bytes) {
      const savedPct = Math.round((1 - result.bytes / result.originalBytes) * 100);
      const diffText = savedPct > 0 ? ` (-${savedPct}%)` : '';
      setStats(
        `Uploaded edited ${fmt}: ${formatBytes(result.originalBytes)} → ${formatBytes(result.bytes)}${diffText}`
      );
    } else {
      setStats(`Uploaded edited ${fmt}: ${formatBytes(result.bytes)}`);
    }
  };

  /** Handles multi-thumbnail "Save All" results and summarizes all generated file sizes. */
  const handleUploadedAll = (bundle: ShareThumbnailBundle) => {
    onUploadedAll?.(bundle);
    setStats(
      `Saved all 3 files: Banner ${formatBytes(bundle.banner.bytes)} · Square ${formatBytes(bundle.square.bytes)} · Icon ${formatBytes(bundle.icon.bytes)}`
    );
  };

  /** Reuses an already-uploaded image URL from the media library without uploading a duplicate file. */
  const handleSelectExisting = (url: string) => {
    onChange(url);
    setStats('Selected existing uploaded file (no new upload needed).');
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
          {label}
        </span>
        {value && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleEditExisting}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)] hover:underline"
            >
              <Crop className="h-3 w-3" /> Edit / Crop
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setStats(null);
              }}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--danger)] hover:underline"
            >
              <Trash2 className="h-3 w-3" /> Remove
            </button>
          </div>
        )}
      </div>

      <div
        className={`flex gap-3 ${compact ? 'items-center' : 'flex-col sm:flex-row sm:items-start'}`}
      >
        {value && (
          <div
            className={`relative shrink-0 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] ${
              compact ? 'h-16 w-16' : 'h-28 w-full sm:w-44'
            }`}
            style={{
              backgroundImage:
                'linear-gradient(45deg, #252830 25%, transparent 25%), linear-gradient(-45deg, #252830 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252830 75%), linear-gradient(-45deg, transparent 75%, #252830 75%)',
              backgroundSize: '12px 12px',
              backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
              backgroundColor: '#16181f',
            }}
          >
            <img src={value} alt={label} className="h-full w-full object-contain" />
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="studio-btn flex-1 justify-center"
            >
              <ImagePlus className="h-4 w-4 text-[var(--accent)]" />
              <span>Upload &amp; Edit Image</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={handleEditExisting}
                className="studio-btn px-3"
                title="Open Edit Image Mode (crop, superposed overlays, background & alpha)"
              >
                <Crop className="h-4 w-4 text-[var(--accent)]" />
                <span className="hidden sm:inline">Edit</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... or https://..."
            className="studio-input min-h-[34px] font-mono text-xs"
          />

          {stats && <p className="font-mono text-[11px] text-[var(--success)]">{stats}</p>}
        </div>
      </div>

      {showLibrary && (
        <UploadedMediaPicker
          mode="single"
          selectedUrl={value}
          onSelect={handleSelectExisting}
          label="Or choose from uploaded media"
        />
      )}

      <ImageEditorModal
        open={editorSource.open}
        sourceFile={editorSource.file}
        sourceUrl={editorSource.url}
        preset={preset}
        initialShape={initialShape}
        maxSizeMB={maxSizeMB}
        onClose={() => setEditorSource({ open: false, file: null, url: null })}
        onUploaded={handleUploaded}
        onUploadedAll={onUploadedAll ? handleUploadedAll : undefined}
      />
    </div>
  );
}
