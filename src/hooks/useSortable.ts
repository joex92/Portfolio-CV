import { useEffect, useRef } from 'react';
import Sortable from 'sortablejs';

interface UseSortableOptions {
  enabled: boolean;
  onReorder: (oldIndex: number, newIndex: number) => void;
  handle?: string;
}

/** React hook wrapping `SortableJS` with handle-restricted, touch-friendly drag-and-drop reordering. */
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

    const instance = Sortable.create(el, {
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

    return () => {
      instance.destroy();
    };
  }, [enabled, handle]);

  return containerRef;
}
