import { useEffect, useRef } from 'react';
import type Sortable from 'sortablejs';

interface UseSortableOptions {
  enabled: boolean;
  onReorder: (oldIndex: number, newIndex: number) => void;
  handle?: string;
}

/** React hook lazily loading `SortableJS` only in edit mode for handle-restricted, touch-friendly reordering. */
export function useSortable<T extends HTMLElement>({
  enabled,
  onReorder,
  handle = '.drag-handle',
}: UseSortableOptions) {
  const containerRef = useRef<T | null>(null);
  const onReorderRef = useRef(onReorder);
  onReorderRef.current = onReorder;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !enabled) return;

    let cancelled = false;
    let instance: Sortable | null = null;

    void import('sortablejs').then(({ default: SortableCtor }) => {
      if (cancelled || !containerRef.current) return;
      instance = SortableCtor.create(containerRef.current, {
        animation: 180,
        handle,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        fallbackTolerance: 4,
        touchStartThreshold: 4,
        onEnd: (evt) => {
          const { oldIndex, newIndex } = evt;
          if (
            typeof oldIndex === 'number' &&
            typeof newIndex === 'number' &&
            oldIndex !== newIndex
          ) {
            onReorderRef.current(oldIndex, newIndex);
          }
        },
      });
    });

    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [enabled, handle]);

  return containerRef;
}
