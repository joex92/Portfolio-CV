import type { ExportMode, PdfBackgroundMode, PdfThemeMode } from '../types/portfolio';
import { CUSTOM_CSS_STYLE_TAG_ID } from './themes';

const PRINT_PAGE_STYLE_ID = 'portfolio-print-page-style';

/** Extracts any external or local `url(...)` background image path from CSS `--bg-image` or `.site-bg-layer`. */
function extractBackgroundImageUrls(): string[] {
  const urls: string[] = [];
  const bgLayer = document.querySelector<HTMLElement>('.site-bg-layer');
  const raw =
    getComputedStyle(document.documentElement).getPropertyValue('--bg-image') ||
    (bgLayer ? getComputedStyle(bgLayer).backgroundImage : '') ||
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

/** Applies `data-print-mode`, `data-print-theme`, and `data-print-bg`, preloads media/bands, and triggers vector `window.print()`. */
export async function triggerPdfExport(
  mode: ExportMode,
  themeMode: PdfThemeMode = 'themed',
  bgMode: PdfBackgroundMode = 'continuous'
): Promise<void> {
  const root = document.documentElement;
  const previousMode = root.dataset.printMode;
  const previousTheme = root.dataset.printTheme;
  const previousBg = root.dataset.printBg;
  root.dataset.printMode = mode;
  root.dataset.printTheme = themeMode;
  root.dataset.printBg = bgMode;

  injectPageBackgroundStyle(themeMode);

  // Notify <SiteBackground /> to expand seamless vertical bands when continuous multi-page PDF is selected
  if (themeMode === 'themed') {
    window.dispatchEvent(
      new CustomEvent('portfolio:prepare-print', {
        detail: { continuous: bgMode === 'continuous' },
      })
    );
  }

  // Temporarily disable custom CSS overrides during White Paper printing so ink-saver stays clean
  const customCssTag = document.getElementById(CUSTOM_CSS_STYLE_TAG_ID) as HTMLStyleElement | null;
  const prevCustomCssDisabled = customCssTag?.disabled ?? false;
  if (themeMode === 'paper' && customCssTag) {
    customCssTag.disabled = true;
  }

  let cleanedUp = false;
  /** Restores previous print attributes, custom CSS state, and injected `@page` rule after printing. */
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
    if (previousBg) {
      root.dataset.printBg = previousBg;
    } else {
      delete root.dataset.printBg;
    }
    if (customCssTag) {
      customCssTag.disabled = prevCustomCssDisabled;
    }
    document.getElementById(PRINT_PAGE_STYLE_ID)?.remove();
    window.dispatchEvent(new CustomEvent('portfolio:cleanup-print'));
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  if (mode === 'full' || themeMode === 'themed') {
    await preloadPrintImages(themeMode === 'themed');
  }

  // Give React 2 animation frames to commit expanded continuous multi-page bands before opening Print dialog
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        // Fallback cleanup for browsers that do not reliably fire afterprint
        setTimeout(cleanup, 1500);
        resolve();
      });
    });
  });
}
