import type { ExportMode } from '../types/portfolio';

/** Applies `data-print-mode` (`full` or `compact`) to `<html>` and triggers native vector `window.print()`. */
export function triggerPdfExport(mode: ExportMode): void {
  const root = document.documentElement;
  const previousMode = root.dataset.printMode;
  root.dataset.printMode = mode;

  const cleanup = () => {
    if (previousMode) {
      root.dataset.printMode = previousMode;
    } else {
      delete root.dataset.printMode;
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  // Give the browser a frame to apply the print-mode attribute before opening Print dialog
  requestAnimationFrame(() => {
    window.print();
    // Fallback cleanup for browsers that do not reliably fire afterprint
    setTimeout(cleanup, 1500);
  });
}
