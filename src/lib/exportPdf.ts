import type { ExportMode } from '../types/portfolio';

/** Preloads and decodes all images used in the print view so hidden gallery media renders reliably in PDFs. */
async function preloadPrintImages(timeoutMs = 3500): Promise<void> {
  const nodes = Array.from(
    document.querySelectorAll<HTMLImageElement>(
      '.print-projects-full img, .print-avatar, .md-prose img'
    )
  );
  const urls = Array.from(
    new Set(nodes.map((img) => img.currentSrc || img.getAttribute('src') || '').filter(Boolean))
  );
  if (urls.length === 0) return;

  const loaders = urls.map(
    (url) =>
      new Promise<void>((resolve) => {
        const probe = new Image();
        probe.decoding = 'sync';
        const done = () => resolve();
        probe.onload = () => {
          if (typeof probe.decode === 'function') {
            probe.decode().then(done, done);
          } else {
            done();
          }
        };
        probe.onerror = done;
        probe.src = url;
        if (probe.complete) {
          if (typeof probe.decode === 'function') {
            probe.decode().then(done, done);
          } else {
            done();
          }
        }
      })
  );

  await Promise.race([
    Promise.all(loaders),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

/** Applies `data-print-mode` (`full` or `compact`), preloads print media, and triggers native vector `window.print()`. */
export async function triggerPdfExport(mode: ExportMode): Promise<void> {
  const root = document.documentElement;
  const previousMode = root.dataset.printMode;
  root.dataset.printMode = mode;

  let cleanedUp = false;
  /** Restores the previous `data-print-mode` attribute once the print dialog closes. */
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (previousMode) {
      root.dataset.printMode = previousMode;
    } else {
      delete root.dataset.printMode;
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  if (mode === 'full') {
    await preloadPrintImages();
  }

  // Give the browser a frame to apply the print-mode attribute and layout before opening Print dialog
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      window.print();
      // Fallback cleanup for browsers that do not reliably fire afterprint
      setTimeout(cleanup, 1500);
      resolve();
    });
  });
}
