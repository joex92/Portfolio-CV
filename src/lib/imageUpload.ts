import { ApiError } from './api';
import { invalidateUploadedMediaCache } from '../hooks/useUploadedMedia';

export interface UploadResult {
  url: string;
  filename: string;
  bytes: number;
  originalBytes: number;
  mimeType: string;
}

export type OutputImageMime = 'image/webp' | 'image/jpeg' | 'image/png';

export interface ImageUploadOptions {
  maxWidthOrHeight?: number;
  maxSizeMB?: number;
  fileType?: OutputImageMime;
  onProgress?: (percent: number) => void;
}

/** Maps an output image MIME type to its canonical file extension. */
function extensionForMime(mime: string): string {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/png') return 'png';
  return 'webp';
}

/** Posts an encoded image `File` to `/api/upload` and returns the saved server URL and byte stats. */
async function postImageFileToServer(file: File, originalBytes: number): Promise<UploadResult> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'same-origin',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      typeof data?.error === 'string' ? data.error : 'Image upload failed.',
      res.status
    );
  }

  invalidateUploadedMediaCache();

  return {
    url: data.url,
    filename: data.filename,
    bytes: data.bytes,
    originalBytes,
    mimeType: data.mimeType,
  };
}

/** Resizes and compresses a local image `File` in the browser via `browser-image-compression` before uploading. */
export async function compressAndUploadImage(
  file: File,
  options?: ImageUploadOptions
): Promise<UploadResult> {
  const originalBytes = file.size;
  const targetType = options?.fileType ?? 'image/webp';
  const ext = extensionForMime(targetType);
  const { default: imageCompression } = await import('browser-image-compression');

  const compressedBlob = await imageCompression(file, {
    maxSizeMB: options?.maxSizeMB ?? 0.35,
    maxWidthOrHeight: options?.maxWidthOrHeight ?? 1600,
    fileType: targetType,
    initialQuality: targetType === 'image/jpeg' ? 0.85 : 0.82,
    useWebWorker: true,
    onProgress: options?.onProgress,
  });

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const outFile = new File([compressedBlob], `${baseName}.${ext}`, {
    type: compressedBlob.type || targetType,
  });

  return postImageFileToServer(outFile, originalBytes);
}

/**
 * Optimizes an already-rendered canvas blob (e.g. from Edit Image Mode)
 * while strictly preserving alpha channels for PNG/WebP and keeping size minimal.
 */
export async function optimizeAndUploadEditedBlob(
  blob: Blob,
  options: {
    baseName?: string;
    mimeType: OutputImageMime;
    maxWidthOrHeight: number;
    maxSizeMB: number;
    originalBytes: number;
    onProgress?: (percent: number) => void;
  }
): Promise<UploadResult> {
  const { mimeType, maxWidthOrHeight, maxSizeMB, originalBytes, onProgress } = options;
  const ext = extensionForMime(mimeType);
  const baseName = (options.baseName || 'edited-image').replace(/\.[^.]+$/, '') || 'edited-image';
  const rawFile = new File([blob], `${baseName}.${ext}`, { type: mimeType });

  let finalFile = rawFile;

  // If the rendered canvas blob is above our target size cap, compress it further with browser-image-compression
  // while keeping exact output mimeType (preserving PNG/WebP alpha channel).
  const targetBytes = maxSizeMB * 1024 * 1024;
  if (rawFile.size > targetBytes) {
    try {
      const { default: imageCompression } = await import('browser-image-compression');
      const compressed = await imageCompression(rawFile, {
        maxSizeMB,
        maxWidthOrHeight,
        fileType: mimeType,
        initialQuality: mimeType === 'image/jpeg' ? 0.84 : 0.82,
        preserveExif: false,
        useWebWorker: true,
        onProgress,
      });
      if (compressed.size < rawFile.size) {
        finalFile = new File([compressed], `${baseName}.${ext}`, {
          type: compressed.type || mimeType,
        });
      }
    } catch {
      // Fall back to canvas-encoded blob cleanly if worker compression fails
      finalFile = rawFile;
    }
  } else {
    onProgress?.(90);
  }

  const uploaded = await postImageFileToServer(finalFile, originalBytes || rawFile.size);
  onProgress?.(100);
  return uploaded;
}

/** Formats a byte count into a readable `B`, `KB`, `MB`, or `GB` string. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
