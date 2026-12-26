import { useCallback, useEffect, useState } from 'react';
import type { UploadedFileItem } from '../types/portfolio';
import { fetchUploadedFiles } from '../lib/api';

let cachedFiles: UploadedFileItem[] | null = null;
let inflightPromise: Promise<UploadedFileItem[]> | null = null;
const listeners = new Set<(files: UploadedFileItem[]) => void>();

/** Notifies every subscribed `useUploadedMedia` hook when the shared uploaded-files list updates. */
function emitMediaUpdate(files: UploadedFileItem[]) {
  for (const listener of listeners) {
    listener(files);
  }
}

/** Fetches the server's `uploads/` listing while deduplicating concurrent requests. */
async function loadMediaFromServer(force = false): Promise<UploadedFileItem[]> {
  if (!force && cachedFiles !== null) {
    return cachedFiles;
  }
  if (!force && inflightPromise) {
    return inflightPromise;
  }

  const req = fetchUploadedFiles()
    .then((files) => {
      cachedFiles = files;
      emitMediaUpdate(files);
      return files;
    })
    .finally(() => {
      if (inflightPromise === req) {
        inflightPromise = null;
      }
    });

  inflightPromise = req;
  return req;
}

/** Invalidates the shared uploaded-media cache and refreshes all mounted media pickers after an upload or delete. */
export function invalidateUploadedMediaCache(): void {
  cachedFiles = null;
  if (listeners.size > 0) {
    void loadMediaFromServer(true).catch(() => {
      // Ignore background refresh errors when user is logged out or offline
    });
  }
}

/** React hook returning the shared list of all files in `uploads/`, with loading state and manual refresh. */
export function useUploadedMedia(enabled = true) {
  const [files, setFiles] = useState<UploadedFileItem[]>(() => cachedFiles ?? []);
  const [loading, setLoading] = useState<boolean>(() => enabled && cachedFiles === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const handleUpdate = (nextFiles: UploadedFileItem[]) => {
      setFiles(nextFiles);
      setLoading(false);
      setError(null);
    };

    listeners.add(handleUpdate);

    if (cachedFiles !== null) {
      setFiles(cachedFiles);
      setLoading(false);
    } else {
      setLoading(true);
      void loadMediaFromServer(false).catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load uploaded media.');
        setLoading(false);
      });
    }

    return () => {
      listeners.delete(handleUpdate);
    };
  }, [enabled]);

  /** Forces a fresh reload of `/api/uploads` from the server. */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await loadMediaFromServer(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh uploaded media.');
      setLoading(false);
    }
  }, []);

  return { files, loading, error, refresh };
}
