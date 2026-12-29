import type { ExportMode, PdfThemeMode } from '../types/portfolio';

const PRINT_PAGE_STYLE_ID = 'portfolio-print-page-style';

/** Extracts any external or local `url(...)` background image path from CSS `--bg-image` / `backgroundImage`. */
function extractBackgroundImageUrls(): string[] {
  const urls: string[] = [];
  const raw =
    getComputedStyle(document.documentElement).getPropertyValue('--bg-image') ||
    getComputedStyle(document.body).backgroundImage ||
    '';
  const regex = /url\(["']?([^"')]+)["']?\)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const candidate = match[1]?.trim();
    if (candidate && !candidate.startsWith('data:')) {
      urls.push(candidate);
    }
  }
  return urls;
}

/** Preloads and decodes all images used in the print view (and active background image) before printing. */
async function preloadPrintImages(includeBackground: boolean, timeoutMs = 3500): Promise<void> {
  const nodes = Array.from(
    document.querySelectorAll<HTMLImageElement>(
      '.print-projects-full img, .print-avatar, .md-prose img'
    )
  );
  const bgUrls = includeBackground ? extractBackgroundImageUrls() : [];
  const urls = Array.from(
    new Set([
      ...nodes.map((img) => img.currentSrc || img.getAttribute('src') || ''),
      ...bgUrls,
    ].filter(Boolean))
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

/** Injects a temporary `@page` rule with the resolved theme canvas color so PDF outer margins match seamlessly. */
function injectPageBackgroundStyle(themeMode: PdfThemeMode): void {
  document.getElementById(PRINT_PAGE_STYLE_ID)?.remove();
  const resolvedBg =
    themeMode === 'paper'
      ? '#ffffff'
      : getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() ||
        getComputedStyle(document.body).backgroundColor ||
        '#ffffff';

  const style = document.createElement('style');
  style.id = PRINT_PAGE_STYLE_ID;
  style.textContent = `@media print { @page { background-color: ${resolvedBg}; } }`;
  document.head.appendChild(style);
}

/** Applies `data-print-mode` and `data-print-theme`, preloads media/backgrounds, and triggers vector `window.print()`. */
export async function triggerPdfExport(
  mode: ExportMode,
  themeMode: PdfThemeMode = 'themed'
): Promise<void> {
  const root = document.documentElement;
  const previousMode = root.dataset.printMode;
  const previousTheme = root.dataset.printTheme;
  root.dataset.printMode = mode;
  root.dataset.printTheme = themeMode;

  injectPageBackgroundStyle(themeMode);

  let cleanedUp = false;
  /** Restores previous print attributes and removes the injected `@page` background rule after printing. */
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (previousMode) {
      root.dataset.printMode = previousMode;
    } else {
      delete root.dataset.printMode;
    }
    if (previousTheme) {
      root.dataset.printTheme = previousTheme;
    } else {
      delete root.dataset.printTheme;
    }
    document.getElementById(PRINT_PAGE_STYLE_ID)?.remove();
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  if (mode === 'full' || themeMode === 'themed') {
    await preloadPrintImages(themeMode === 'themed');
  }

  // Give the browser a frame to apply the print attributes and layout before opening Print dialog
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      window.print();
      // Fallback cleanup for browsers that do not reliably fire afterprint
      setTimeout(cleanup, 1500);
      resolve();
    });
  });
}
