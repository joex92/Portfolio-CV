import { useEffect, useMemo, useRef, useState } from 'react';
import type { BackgroundAnimation, BackgroundScrollMode } from '../../types/portfolio';
import type { ProceduralNoiseConfig } from '../../hooks/useTheme';
import { ProceduralBackgroundSvg } from './ProceduralBackgroundSvg';

export interface SiteBackgroundProps {
  scrollMode: BackgroundScrollMode;
  parallaxSpeed: number;
  animation: BackgroundAnimation;
  isTiling: boolean;
  proceduralNoise: ProceduralNoiseConfig | null;
}

const BAND_MAX_HEIGHT = 1600;
const MAX_BANDS = 12; // Covers up to 19,200px tall pages/PDFs cleanly without hitting GPU texture caps

/** Estimates the total height needed when printing a multi-page Full Portfolio PDF continuously. */
function estimateContinuousPrintHeight(fallbackDocH: number): number {
  const fullCards = document.querySelectorAll('.print-projects-full article').length;
  const galleryFigs = document.querySelectorAll('.print-projects-full .print-gallery-item').length;
  const cvItems = document.querySelectorAll('#cv .print-cv-item').length;
  const estimated = 900 + fullCards * 520 + galleryFigs * 480 + cvItems * 120;
  return Math.min(BAND_MAX_HEIGHT * MAX_BANDS, Math.max(fallbackDocH, estimated, 2400));
}

/**
 * Dedicated full-viewport / full-document background layer powering CSS patterns, live non-repeating
 * vertical-band SVG noise, exact 1:1 scroll, unclamped full-travel parallax, ambient keyframes,
 * and both Continuous and Repeat-Page Themed PDF exports.
 */
export function SiteBackground({
  scrollMode,
  parallaxSpeed,
  animation,
  isTiling,
  proceduralNoise,
}: SiteBackgroundProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  const [metrics, setMetrics] = useState<{ vw: number; vh: number; docH: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    docH: typeof document !== 'undefined' ? Math.max(900, document.documentElement.scrollHeight) : 1800,
  }));

  const [continuousPrintHeight, setContinuousPrintHeight] = useState<number | null>(null);

  // Measure viewport + full document height so 1:1 scroll and parallax calculate exact travel cleanly
  useEffect(() => {
    /** Reads current viewport and document dimensions without thrashing state when unchanged. */
    const measure = () => {
      const vw = Math.max(320, Math.round(window.innerWidth));
      const vh = Math.max(320, Math.round(window.innerHeight));
      const rootParentH = rootRef.current?.parentElement?.scrollHeight ?? 0;
      const docH = Math.max(vh, Math.round(Math.max(document.documentElement.scrollHeight, rootParentH)));
      setMetrics((prev) =>
        prev.vw === vw && prev.vh === vh && Math.abs(prev.docH - docH) < 24
          ? prev
          : { vw, vh, docH }
      );
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measure)
        : null;
    if (ro && document.body) {
      ro.observe(document.body);
    }

    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, []);

  // Expand seamless procedural bands cleanly when printing in Continuous Multi-Page PDF mode
  useEffect(() => {
    /** Ensures continuous multi-page print exports have seamless vertical bands across every PDF page. */
    const handlePreparePrint = (ev: Event) => {
      const detail = (ev as CustomEvent<{ continuous?: boolean }>).detail;
      const isContinuous =
        detail?.continuous ?? document.documentElement.dataset.printBg !== 'repeat-page';
      if (isContinuous && proceduralNoise) {
        setContinuousPrintHeight(estimateContinuousPrintHeight(metrics.docH));
      } else {
        setContinuousPrintHeight(null);
      }
    };

    /** Restores screen band sizing after the print dialog closes. */
    const handleAfterPrint = () => {
      setContinuousPrintHeight(null);
    };

    window.addEventListener('portfolio:prepare-print', handlePreparePrint);
    window.addEventListener('portfolio:cleanup-print', handleAfterPrint);
    window.addEventListener('beforeprint', handlePreparePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('portfolio:prepare-print', handlePreparePrint);
      window.removeEventListener('portfolio:cleanup-print', handleAfterPrint);
      window.removeEventListener('beforeprint', handlePreparePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [proceduralNoise, metrics.docH]);

  // Compute exact travel & layer height for unclamped parallax / 1:1 scroll on procedural & non-tiling layers
  const effectiveDocH = Math.max(metrics.docH, metrics.vh + 1800);
  const maxScroll = Math.max(0, effectiveDocH - metrics.vh);
  const absSpeed = Math.abs(parallaxSpeed);
  const parallaxTravel =
    scrollMode === 'parallax' && !isTiling
      ? Math.min(BAND_MAX_HEIGHT * (MAX_BANDS - 1), Math.ceil(maxScroll * absSpeed))
      : 0;
  const reverseParallax = scrollMode === 'parallax' && parallaxSpeed < 0;

  // Target total height to fill with seamless vertical procedural bands
  const proceduralTotalHeight = useMemo(() => {
    if (!proceduralNoise) return metrics.vh;
    if (continuousPrintHeight !== null) return continuousPrintHeight;
    if (scrollMode === 'scroll') {
      return Math.min(BAND_MAX_HEIGHT * MAX_BANDS, Math.max(metrics.vh, metrics.docH));
    }
    if (scrollMode === 'parallax') {
      return Math.min(BAND_MAX_HEIGHT * MAX_BANDS, metrics.vh + parallaxTravel);
    }
    return metrics.vh;
  }, [proceduralNoise, continuousPrintHeight, scrollMode, metrics.vh, metrics.docH, parallaxTravel]);

  // World-space Y offset for the top edge of Band 0 (shifted up by -travel on reverse parallax)
  const baseBandWorldY =
    continuousPrintHeight === null && reverseParallax ? -parallaxTravel : 0;

  // Build stacked seamless vertical bands (each <= 1600px tall so GPU textures stay crisp on every device)
  const bands = useMemo(() => {
    if (!proceduralNoise) return [];
    const totalH = Math.max(metrics.vh, Math.round(proceduralTotalHeight));
    const list: Array<{ index: number; top: number; height: number; yOffset: number }> = [];
    let y = 0;
    let idx = 0;
    while (y < totalH && idx < MAX_BANDS) {
      const h = Math.min(BAND_MAX_HEIGHT, totalH - y);
      list.push({
        index: idx,
        top: y,
        height: h,
        yOffset: baseBandWorldY + y,
      });
      y += h;
      idx += 1;
    }
    return list;
  }, [proceduralNoise, proceduralTotalHeight, metrics.vh, baseBandWorldY]);

  // Smooth RAF-coalesced scroll engine:
  // - 'fixed': stays pinned (0x)
  // - 'scroll' (1:1): uses native position:absolute on .site-bg-root -> exact 1:1 motion (+ supports Motion tab test scrubber!)
  // - 'parallax' on tiling CSS: updates --bg-scroll-offset infinitely at exact speed * scrollY
  // - 'parallax' on procedural / non-tiling: GPU translate3d across full pre-sized travel height -> constant speed, zero snapping!
  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    if (scrollMode === 'fixed') {
      el.style.setProperty('--bg-scroll-offset', '0px');
      el.style.transform = '';
      return;
    }

    const speed = scrollMode === 'scroll' ? 1 : parallaxSpeed;
    let rafId = 0;
    let simulatedScrollY: number | null = null;

    /** Applies exact unclamped parallax (or simulated Motion-tab test scrub) offset on the next frame. */
    const applyScrollOffset = () => {
      rafId = 0;
      const realScrollY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      const scrollY = simulatedScrollY !== null ? simulatedScrollY : realScrollY;

      // In native 1:1 scroll mode, only apply transform when actively scrubbing the Theme Studio preview slider
      if (scrollMode === 'scroll' && simulatedScrollY === null) {
        el.style.setProperty('--bg-scroll-offset', '0px');
        el.style.transform = '';
        return;
      }

      if (isTiling) {
        el.style.transform = '';
        el.style.setProperty('--bg-scroll-offset', `${Math.round(-scrollY * speed)}px`);
      } else if (proceduralNoise) {
        el.style.setProperty('--bg-scroll-offset', '0px');
        const raw = -scrollY * speed;
        const limit =
          scrollMode === 'parallax'
            ? parallaxTravel
            : Math.max(0, proceduralTotalHeight - metrics.vh);
        const clamped =
          speed >= 0
            ? Math.max(-limit, Math.min(0, raw))
            : Math.max(0, Math.min(limit, raw));
        el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
      } else {
        // Non-tiling CSS gradients / cover image: smooth proportional travel inside oversized buffer
        el.style.setProperty('--bg-scroll-offset', '0px');
        const maxBuf = window.innerHeight * 0.16;
        const liveMax = Math.max(
          maxScroll,
          document.documentElement.scrollHeight - window.innerHeight,
          1200
        );
        const progress = Math.min(1, scrollY / liveMax);
        const offset = -progress * maxBuf * Math.max(-1, Math.min(1, speed * 2));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    };

    /** Schedules a scroll update coalesced to one frame per refresh. */
    const onScroll = () => {
      simulatedScrollY = null;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScrollOffset);
      }
    };

    /** Allows Theme Studio's Motion tab scroll-test slider to preview parallax live while the drawer is open. */
    const onPreviewScroll = (ev: Event) => {
      const detail = (ev as CustomEvent<{ scrollY: number | null }>).detail;
      simulatedScrollY = detail?.scrollY ?? null;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScrollOffset);
      }
    };

    applyScrollOffset();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('portfolio:preview-scroll', onPreviewScroll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('portfolio:preview-scroll', onPreviewScroll);
      el.style.setProperty('--bg-scroll-offset', '0px');
      el.style.transform = '';
    };
  }, [
    scrollMode,
    parallaxSpeed,
    isTiling,
    proceduralNoise,
    parallaxTravel,
    proceduralTotalHeight,
    maxScroll,
    metrics.vh,
  ]);

  // Inline geometry for the parallax/scroll procedural layer
  const proceduralLayerStyle = proceduralNoise
    ? continuousPrintHeight !== null
      ? { top: 0, height: `${proceduralTotalHeight}px` }
      : scrollMode === 'parallax'
        ? {
            top: reverseParallax ? `${-parallaxTravel}px` : 0,
            height: `${proceduralTotalHeight}px`,
            bottom: 'auto',
          }
        : scrollMode === 'scroll'
          ? { top: 0, height: `${proceduralTotalHeight}px`, bottom: 'auto' }
          : undefined
    : undefined;

  return (
    <div
      ref={rootRef}
      className="site-bg-root"
      data-bg-scroll={scrollMode}
      aria-hidden="true"
    >
      <div
        ref={layerRef}
        className="site-bg-layer"
        data-bg-scroll={scrollMode}
        data-bg-anim={animation}
        data-bg-tiling={isTiling ? 'true' : 'false'}
        data-bg-procedural={proceduralNoise ? 'true' : 'false'}
        style={proceduralLayerStyle}
      >
        {proceduralNoise &&
          bands.map((band) => (
            <div
              key={`${band.index}-${band.height}`}
              className="site-bg-band"
              style={{ top: `${band.top}px`, height: `${band.height}px` }}
            >
              <ProceduralBackgroundSvg
                config={proceduralNoise}
                width={metrics.vw}
                height={band.height}
                yOffset={band.yOffset}
                anchorHeight={metrics.vh}
                idPrefix={`site-b${band.index}`}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
