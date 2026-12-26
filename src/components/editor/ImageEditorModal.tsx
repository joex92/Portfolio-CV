import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  RotateCw,
  Scissors,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  formatBytes,
  optimizeAndUploadEditedBlob,
  type OutputImageMime,
  type UploadResult,
} from '../../lib/imageUpload';

export type ImageEditorPreset = 'share' | 'avatar' | 'cover' | 'generic';

export type CropShapeId =
  | 'share-banner'
  | 'share-square'
  | 'avatar-square'
  | 'avatar-circle'
  | 'cover-16-10'
  | 'wide-16-9'
  | 'gallery-4-3';

export interface ShareThumbnailBundle {
  banner: UploadResult;
  square: UploadResult;
  icon: UploadResult;
}

interface OverlayGuideSpec {
  id: string;
  label: string;
  badge: string;
  kind: 'rect' | 'circle' | 'rounded';
  aspect?: number;
  color: string;
  dash?: string;
  defaultVisible: boolean;
  exportCropId?: CropShapeId;
  exportWidth?: number;
  exportHeight?: number;
}

interface PresetCanvasSpec {
  width: number;
  height: number;
  defaultExportId: CropShapeId;
  guides: OverlayGuideSpec[];
  hint: string;
}

const PRESET_CANVAS: Record<ImageEditorPreset, PresetCanvasSpec> = {
  share: {
    width: 1200,
    height: 630,
    defaultExportId: 'share-banner',
    hint: 'All share preview crops superposed on 1 canvas — frame once and click "Save All" to generate Banner, Square & Icon together',
    guides: [
      {
        id: 'share-banner',
        label: '1.91:1 Share Banner',
        badge: '1.91:1 BANNER',
        kind: 'rect',
        aspect: 1200 / 630,
        color: '#f8fafc',
        defaultVisible: true,
        exportCropId: 'share-banner',
        exportWidth: 1200,
        exportHeight: 630,
      },
      {
        id: 'cover-16-10',
        label: '16:10 Card',
        badge: '16:10 CARD',
        kind: 'rect',
        aspect: 16 / 10,
        color: '#34d399',
        dash: '10 8',
        defaultVisible: true,
        exportCropId: 'cover-16-10',
        exportWidth: 1440,
        exportHeight: 900,
      },
      {
        id: 'share-square',
        label: '1:1 Square / WhatsApp',
        badge: '1:1 SQUARE',
        kind: 'rect',
        aspect: 1,
        color: '#38bdf8',
        dash: '12 8',
        defaultVisible: true,
        exportCropId: 'share-square',
        exportWidth: 800,
        exportHeight: 800,
      },
      {
        id: 'avatar-circle',
        label: 'Circle / Icon',
        badge: 'CIRCLE / ICON',
        kind: 'circle',
        aspect: 1,
        color: '#fbbf24',
        dash: '6 7',
        defaultVisible: true,
        exportCropId: 'avatar-circle',
        exportWidth: 512,
        exportHeight: 512,
      },
    ],
  },
  avatar: {
    width: 512,
    height: 512,
    defaultExportId: 'avatar-square',
    hint: 'Square, Rounded, and Circular avatar frames superposed simultaneously on 1 canvas',
    guides: [
      {
        id: 'avatar-square',
        label: '1:1 Square',
        badge: '1:1 SQUARE',
        kind: 'rect',
        aspect: 1,
        color: '#f8fafc',
        defaultVisible: true,
        exportCropId: 'avatar-square',
        exportWidth: 512,
        exportHeight: 512,
      },
      {
        id: 'avatar-rounded',
        label: 'Rounded Frame',
        badge: 'ROUNDED',
        kind: 'rounded',
        aspect: 1,
        color: '#34d399',
        dash: '8 6',
        defaultVisible: true,
      },
      {
        id: 'avatar-circle',
        label: 'Circle Crop',
        badge: 'CIRCLE',
        kind: 'circle',
        aspect: 1,
        color: '#38bdf8',
        defaultVisible: true,
        exportCropId: 'avatar-circle',
        exportWidth: 512,
        exportHeight: 512,
      },
    ],
  },
  cover: {
    width: 1440,
    height: 900,
    defaultExportId: 'cover-16-10',
    hint: 'Portfolio 16:10 card with 16:9 widescreen, 4:3 gallery, and 1:1 square crops superposed together',
    guides: [
      {
        id: 'cover-16-10',
        label: '16:10 Project Card',
        badge: '16:10 CARD',
        kind: 'rect',
        aspect: 16 / 10,
        color: '#f8fafc',
        defaultVisible: true,
        exportCropId: 'cover-16-10',
        exportWidth: 1440,
        exportHeight: 900,
      },
      {
        id: 'wide-16-9',
        label: '16:9 Widescreen',
        badge: '16:9 WIDE',
        kind: 'rect',
        aspect: 16 / 9,
        color: '#fbbf24',
        dash: '12 8',
        defaultVisible: true,
        exportCropId: 'wide-16-9',
        exportWidth: 1600,
        exportHeight: 900,
      },
      {
        id: 'gallery-4-3',
        label: '4:3 Gallery',
        badge: '4:3 GALLERY',
        kind: 'rect',
        aspect: 4 / 3,
        color: '#34d399',
        dash: '10 8',
        defaultVisible: true,
        exportCropId: 'gallery-4-3',
        exportWidth: 1200,
        exportHeight: 900,
      },
      {
        id: 'share-square',
        label: '1:1 Square',
        badge: '1:1 SQUARE',
        kind: 'rect',
        aspect: 1,
        color: '#38bdf8',
        dash: '10 8',
        defaultVisible: true,
        exportCropId: 'share-square',
        exportWidth: 800,
        exportHeight: 800,
      },
    ],
  },
  generic: {
    width: 1440,
    height: 900,
    defaultExportId: 'cover-16-10',
    hint: 'All common thumbnail aspect shapes superposed on 1 canvas',
    guides: [
      {
        id: 'cover-16-10',
        label: '16:10 Card',
        badge: '16:10',
        kind: 'rect',
        aspect: 16 / 10,
        color: '#f8fafc',
        defaultVisible: true,
        exportCropId: 'cover-16-10',
        exportWidth: 1440,
        exportHeight: 900,
      },
      {
        id: 'wide-16-9',
        label: '16:9 Wide',
        badge: '16:9',
        kind: 'rect',
        aspect: 16 / 9,
        color: '#fbbf24',
        dash: '12 8',
        defaultVisible: true,
        exportCropId: 'wide-16-9',
        exportWidth: 1600,
        exportHeight: 900,
      },
      {
        id: 'gallery-4-3',
        label: '4:3 Gallery',
        badge: '4:3',
        kind: 'rect',
        aspect: 4 / 3,
        color: '#34d399',
        dash: '10 8',
        defaultVisible: true,
        exportCropId: 'gallery-4-3',
        exportWidth: 1200,
        exportHeight: 900,
      },
      {
        id: 'share-square',
        label: '1:1 Square',
        badge: '1:1',
        kind: 'rect',
        aspect: 1,
        color: '#38bdf8',
        dash: '10 8',
        defaultVisible: true,
        exportCropId: 'share-square',
        exportWidth: 800,
        exportHeight: 800,
      },
    ],
  },
};

const BG_SWATCHES = [
  { label: 'Obsidian', hex: '#0b0d11' },
  { label: 'Pure Black', hex: '#000000' },
  { label: 'Warm Paper', hex: '#f6f4ef' },
  { label: 'Pure White', hex: '#ffffff' },
  { label: 'Blueprint', hex: '#071324' },
  { label: 'Synth Dark', hex: '#0d0b08' },
];

type BgMode = 'transparent' | 'solid';
type FormatChoice = 'auto' | OutputImageMime;

interface ImageEditorModalProps {
  open: boolean;
  sourceFile: File | null;
  sourceUrl: string | null;
  preset: ImageEditorPreset;
  initialShape?: CropShapeId;
  maxSizeMB?: number;
  onClose: () => void;
  onUploaded: (result: UploadResult) => void;
  onUploadedAll?: (bundle: ShareThumbnailBundle) => void;
}

/** Computes the largest concentric rectangle of ratio `aspect` that fits inside `(canvasW, canvasH)`. */
function computeInnerRect(canvasW: number, canvasH: number, aspect: number) {
  const canvasAspect = canvasW / canvasH;
  let w: number;
  let h: number;
  if (canvasAspect >= aspect) {
    h = canvasH;
    w = h * aspect;
  } else {
    w = canvasW;
    h = w / aspect;
  }
  return {
    x: (canvasW - w) / 2,
    y: (canvasH - h) / 2,
    w,
    h,
  };
}

/** Draws the transformed image (and optional solid backdrop) onto a 2D canvas context while preserving alpha when transparent. */
function drawImageComposite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  params: {
    canvasW: number;
    canvasH: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
    rotationDeg: number;
    bgMode: BgMode;
    bgColor: string;
  }
) {
  const { canvasW, canvasH, zoom, offsetX, offsetY, rotationDeg, bgMode, bgColor } = params;

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.save();

  if (bgMode === 'solid') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  const rad = (rotationDeg * Math.PI) / 180;
  const swapped = Math.abs(rotationDeg) % 180 === 90;
  const naturalW = swapped ? img.naturalHeight : img.naturalWidth;
  const naturalH = swapped ? img.naturalWidth : img.naturalHeight;
  const coverScale = Math.max(canvasW / naturalW, canvasH / naturalH);
  const drawScale = coverScale * zoom;

  ctx.translate(canvasW / 2 + offsetX, canvasH / 2 + offsetY);
  ctx.rotate(rad);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    (-img.naturalWidth * drawScale) / 2,
    (-img.naturalHeight * drawScale) / 2,
    img.naturalWidth * drawScale,
    img.naturalHeight * drawScale
  );

  ctx.restore();
}

/** Slices a cropped region from `fullCanvas`, optionally clips to a circle alpha mask, and encodes it as a Blob. */
async function sliceCanvasToBlob(
  fullCanvas: HTMLCanvasElement,
  rect: { x: number; y: number; w: number; h: number },
  outW: number,
  outH: number,
  mimeType: OutputImageMime,
  clipCircle: boolean
): Promise<Blob> {
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('Output canvas context unavailable.');

  outCtx.clearRect(0, 0, outW, outH);
  outCtx.save();

  if (clipCircle) {
    outCtx.beginPath();
    outCtx.arc(outW / 2, outH / 2, Math.min(outW, outH) / 2, 0, Math.PI * 2);
    outCtx.closePath();
    outCtx.clip();
  }

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(fullCanvas, rect.x, rect.y, rect.w, rect.h, 0, 0, outW, outH);
  outCtx.restore();

  const quality =
    mimeType === 'image/jpeg' ? 0.86 : mimeType === 'image/webp' ? 0.84 : undefined;

  return new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode edited image.'))),
      mimeType,
      quality
    );
  });
}

/** Interactive Canvas image editor with superposed shape overlays, alpha preservation, backdrop color picker, and multi-thumbnail "Save All" export. */
export function ImageEditorModal({
  open,
  sourceFile,
  sourceUrl,
  preset,
  initialShape,
  maxSizeMB = 0.32,
  onClose,
  onUploaded,
  onUploadedAll,
}: ImageEditorModalProps) {
  const spec = PRESET_CANVAS[preset] || PRESET_CANVAS.generic;
  const exportableGuides = useMemo(
    () => spec.guides.filter((g) => Boolean(g.exportCropId)),
    [spec]
  );

  const resolvedDefaultExport: CropShapeId =
    initialShape && exportableGuides.some((g) => g.exportCropId === initialShape)
      ? initialShape
      : spec.defaultExportId;

  const [exportCropId, setExportCropId] = useState<CropShapeId>(resolvedDefaultExport);
  const [visibleGuides, setVisibleGuides] = useState<Record<string, boolean>>({});
  const [showGrid, setShowGrid] = useState(true);

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [hasTransparencyHint, setHasTransparencyHint] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(0);

  const [bgMode, setBgMode] = useState<BgMode>('transparent');
  const [bgColor, setBgColor] = useState('#0b0d11');
  const [clipCircleAlpha, setClipCircleAlpha] = useState(false);
  const [formatChoice, setFormatChoice] = useState<FormatChoice>('auto');

  const [saving, setSaving] = useState(false);
  const [savingLabel, setSavingLabel] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origOffsetX: 0,
    origOffsetY: 0,
  });

  const activeExportGuide = useMemo(
    () =>
      exportableGuides.find((g) => g.exportCropId === exportCropId) ?? exportableGuides[0],
    [exportableGuides, exportCropId]
  );

  const activeExportRect = useMemo(
    () => computeInnerRect(spec.width, spec.height, activeExportGuide.aspect ?? 1),
    [spec.width, spec.height, activeExportGuide.aspect]
  );

  useEffect(() => {
    if (!open) return;
    setExportCropId(resolvedDefaultExport);
    const initialVis: Record<string, boolean> = {};
    for (const g of spec.guides) {
      initialVis[g.id] = g.defaultVisible;
    }
    setVisibleGuides(initialVis);
    setShowGrid(true);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotationDeg(0);
    setClipCircleAlpha(resolvedDefaultExport === 'avatar-circle');
    setFormatChoice('auto');
    setSaveError(null);
    setLoadError(null);
    setSavingLabel('');
  }, [open, resolvedDefaultExport, spec, sourceFile, sourceUrl]);

  useEffect(() => {
    if (!open || (!sourceFile && !sourceUrl)) {
      setImgEl(null);
      return;
    }

    let objectUrl: string | null = null;
    let cancelled = false;
    const img = new Image();

    if (sourceFile) {
      objectUrl = URL.createObjectURL(sourceFile);
      img.src = objectUrl;
    } else if (sourceUrl) {
      img.crossOrigin = 'anonymous';
      img.src = sourceUrl;
    }

    img.onload = () => {
      if (cancelled) return;
      setImgEl(img);
      setLoadError(null);

      let detectedAlpha = false;
      const fileHint =
        sourceFile?.type === 'image/png' ||
        sourceFile?.type === 'image/webp' ||
        sourceFile?.type === 'image/svg+xml' ||
        /\.(png|webp|svg)(\?|$)/i.test(sourceUrl || '');

      if (fileHint) {
        try {
          const probe = document.createElement('canvas');
          probe.width = 64;
          probe.height = 64;
          const pCtx = probe.getContext('2d');
          if (pCtx) {
            pCtx.clearRect(0, 0, 64, 64);
            pCtx.drawImage(img, 0, 0, 64, 64);
            const pixels = pCtx.getImageData(0, 0, 64, 64).data;
            for (let i = 3; i < pixels.length; i += 4) {
              if (pixels[i] < 250) {
                detectedAlpha = true;
                break;
              }
            }
          }
        } catch {
          detectedAlpha = Boolean(fileHint);
        }
      }

      setHasTransparencyHint(detectedAlpha);
      setBgMode(detectedAlpha ? 'transparent' : preset === 'share' ? 'solid' : 'transparent');

      if (detectedAlpha && preset === 'share') {
        const cover = Math.max(spec.width / img.naturalWidth, spec.height / img.naturalHeight);
        const contain = Math.min(spec.width / img.naturalWidth, spec.height / img.naturalHeight);
        const fitMarginZoom = Number(((contain / cover) * 0.84).toFixed(2));
        setZoom(Math.max(0.25, Math.min(1, fitMarginZoom)));
      }
    };

    img.onerror = () => {
      if (cancelled) return;
      setLoadError('Could not load image for editing. Try uploading the image file directly.');
    };

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, sourceFile, sourceUrl, preset, spec.width, spec.height]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, saving, onClose]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage || !imgEl) return;
    const handleWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setZoom((z) => Math.max(0.2, Math.min(4, Number((z + delta).toFixed(2)))));
    };
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [open, imgEl]);

  const effectiveOutputMime: OutputImageMime = useMemo(() => {
    if (formatChoice !== 'auto') return formatChoice;
    const needsAlpha = bgMode === 'transparent';
    if (preset === 'share') {
      return needsAlpha ? 'image/png' : 'image/jpeg';
    }
    return 'image/webp';
  }, [formatChoice, bgMode, preset]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !imgEl) return;

    canvas.width = spec.width;
    canvas.height = spec.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawImageComposite(ctx, imgEl, {
      canvasW: spec.width,
      canvasH: spec.height,
      zoom,
      offsetX,
      offsetY,
      rotationDeg,
      bgMode,
      bgColor,
    });
  }, [imgEl, spec.width, spec.height, zoom, offsetX, offsetY, rotationDeg, bgMode, bgColor]);

  /** Applies quick zoom presets (fill, fit, padded margin, or fit to selected inner export crop). */
  const applyFraming = useCallback(
    (mode: 'fill' | 'fit' | 'margin' | 'fit-export') => {
      if (!imgEl) return;
      const swapped = Math.abs(rotationDeg) % 180 === 90;
      const natW = swapped ? imgEl.naturalHeight : imgEl.naturalWidth;
      const natH = swapped ? imgEl.naturalWidth : imgEl.naturalHeight;
      const cover = Math.max(spec.width / natW, spec.height / natH);
      const contain = Math.min(spec.width / natW, spec.height / natH);

      if (mode === 'fill') {
        setZoom(1);
      } else if (mode === 'fit') {
        setZoom(Math.max(0.2, Number((contain / cover).toFixed(3))));
      } else if (mode === 'margin') {
        setZoom(Math.max(0.2, Number(((contain / cover) * 0.82).toFixed(3))));
      } else {
        const targetContain = Math.min(activeExportRect.w / natW, activeExportRect.h / natH);
        setZoom(Math.max(0.2, Number(((targetContain / cover) * 0.88).toFixed(3))));
      }
      setOffsetX(0);
      setOffsetY(0);
    },
    [imgEl, rotationDeg, spec.width, spec.height, activeExportRect.w, activeExportRect.h]
  );

  /** Starts drag-to-pan pointer tracking on mouse or touch input. */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!imgEl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: offsetX,
      origOffsetY: offsetY,
    };
  };

  /** Translates pointer drag movement into exact unified-canvas pixel offsets. */
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scaleX = spec.width / rect.width;
    const scaleY = spec.height / rect.height;
    setOffsetX(drag.origOffsetX + (e.clientX - drag.startX) * scaleX);
    setOffsetY(drag.origOffsetY + (e.clientY - drag.startY) * scaleY);
  };

  /** Ends active drag-to-pan tracking when pointer lifts or cancels. */
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.pointerId === e.pointerId) {
      dragStateRef.current.active = false;
    }
  };

  /** Toggles visibility of an individual superposed shape overlay guide. */
  const toggleGuideVisibility = (id: string) => {
    setVisibleGuides((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /** Renders the full unified offscreen composite canvas used by both single-save and Save All exports. */
  const renderUnifiedOffscreenCanvas = (exportBgMode: BgMode): HTMLCanvasElement => {
    if (!imgEl) throw new Error('Image is not loaded.');
    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = spec.width;
    fullCanvas.height = spec.height;
    const fullCtx = fullCanvas.getContext('2d');
    if (!fullCtx) throw new Error('Canvas 2D context unavailable.');

    drawImageComposite(fullCtx, imgEl, {
      canvasW: spec.width,
      canvasH: spec.height,
      zoom,
      offsetX,
      offsetY,
      rotationDeg,
      bgMode: exportBgMode,
      bgColor,
    });
    return fullCanvas;
  };

  /** Exports, optimizes, and uploads only the currently selected Save Area crop. */
  const handleSaveSingle = async () => {
    if (!imgEl) return;
    setSaving(true);
    setSaveError(null);
    setSavingLabel('Optimizing & uploading…');

    try {
      const exportBgMode: BgMode = effectiveOutputMime === 'image/jpeg' ? 'solid' : bgMode;
      const fullCanvas = renderUnifiedOffscreenCanvas(exportBgMode);
      const outW = activeExportGuide.exportWidth || spec.width;
      const outH = activeExportGuide.exportHeight || spec.height;
      const clipCircle =
        activeExportGuide.kind === 'circle' && exportBgMode === 'transparent' && clipCircleAlpha;

      const blob = await sliceCanvasToBlob(
        fullCanvas,
        activeExportRect,
        outW,
        outH,
        effectiveOutputMime,
        clipCircle
      );

      const uploaded = await optimizeAndUploadEditedBlob(blob, {
        baseName: sourceFile?.name || activeExportGuide.id,
        mimeType: effectiveOutputMime,
        maxWidthOrHeight: Math.max(outW, outH),
        maxSizeMB,
        originalBytes: sourceFile?.size || blob.size,
      });

      onUploaded(uploaded);
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save edited image.');
    } finally {
      setSaving(false);
      setSavingLabel('');
    }
  };

  /** Exports, optimizes, and uploads all 3 share thumbnail sizes (1200×630 Banner, 800×800 Square, 512×512 Icon) from one edit. */
  const handleSaveAllShareThumbnails = async () => {
    if (!imgEl || !onUploadedAll) return;
    setSaving(true);
    setSaveError(null);

    try {
      const exportBgMode: BgMode = effectiveOutputMime === 'image/jpeg' ? 'solid' : bgMode;
      const fullCanvas = renderUnifiedOffscreenCanvas(exportBgMode);
      const baseSlug = (sourceFile?.name || 'share-thumb').replace(/\.[^.]+$/, '');
      const squareRect = computeInnerRect(spec.width, spec.height, 1);

      // 1/3: Large Banner (1200×630) for X, LinkedIn, Facebook, Discord
      setSavingLabel('Saving 1/3: Banner (1200×630)…');
      const bannerBlob = await sliceCanvasToBlob(
        fullCanvas,
        { x: 0, y: 0, w: spec.width, h: spec.height },
        1200,
        630,
        effectiveOutputMime,
        false
      );
      const banner = await optimizeAndUploadEditedBlob(bannerBlob, {
        baseName: `${baseSlug}-banner`,
        mimeType: effectiveOutputMime,
        maxWidthOrHeight: 1200,
        maxSizeMB: 0.3,
        originalBytes: sourceFile?.size || bannerBlob.size,
      });

      // 2/3: Compact Square (800×800) for WhatsApp / iMessage / Compact Cards
      setSavingLabel('Saving 2/3: Square (800×800)…');
      const squareBlob = await sliceCanvasToBlob(
        fullCanvas,
        squareRect,
        800,
        800,
        effectiveOutputMime,
        false
      );
      const square = await optimizeAndUploadEditedBlob(squareBlob, {
        baseName: `${baseSlug}-square`,
        mimeType: effectiveOutputMime,
        maxWidthOrHeight: 800,
        maxSizeMB: 0.24,
        originalBytes: sourceFile?.size || squareBlob.size,
      });

      // 3/3: Site Icon / Favicon / Apple Touch Icon (512×512) — PNG if transparent/circle-clipped, else effective format
      setSavingLabel('Saving 3/3: Icon (512×512)…');
      const iconClipCircle = exportBgMode === 'transparent' && clipCircleAlpha;
      const iconMime: OutputImageMime =
        exportBgMode === 'transparent' ? 'image/png' : effectiveOutputMime;
      const iconBlob = await sliceCanvasToBlob(
        fullCanvas,
        squareRect,
        512,
        512,
        iconMime,
        iconClipCircle
      );
      const icon = await optimizeAndUploadEditedBlob(iconBlob, {
        baseName: `${baseSlug}-icon`,
        mimeType: iconMime,
        maxWidthOrHeight: 512,
        maxSizeMB: 0.16,
        originalBytes: sourceFile?.size || iconBlob.size,
      });

      onUploadedAll({ banner, square, icon });
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save all thumbnails.');
    } finally {
      setSaving(false);
      setSavingLabel('');
    }
  };

  if (!open) return null;

  const supportsSaveAll = preset === 'share' && Boolean(onUploadedAll);
  const outW = activeExportGuide.exportWidth || spec.width;
  const outH = activeExportGuide.exportHeight || spec.height;
  const isCroppedToInner =
    Math.abs(activeExportRect.w - spec.width) > 1 ||
    Math.abs(activeExportRect.h - spec.height) > 1 ||
    activeExportGuide.kind === 'circle';

  const mimeLabel =
    effectiveOutputMime === 'image/png'
      ? 'PNG (Alpha)'
      : effectiveOutputMime === 'image/jpeg'
        ? 'JPEG (Universal)'
        : 'WebP (Optimal Alpha)';

  const canvasRatio = spec.width / spec.height;
  const maskId = `export-dim-mask-${preset}`;

  return (
    <div
      className="no-print fixed inset-0 z-[60] flex items-end justify-center bg-black/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Image Mode"
      onClick={() => !saving && onClose()}
    >
      <div
        className="studio-card flex max-h-[96vh] w-full max-w-4xl flex-col overflow-hidden"
        style={{ boxShadow: 'var(--shadow-drawer)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Scissors className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="truncate text-sm font-bold sm:text-base">
                Edit Image Mode — Unified Multi-Shape Overlays
              </h2>
            </div>
            <p className="truncate font-mono text-[11px] text-[var(--fg-faint)]">
              {supportsSaveAll
                ? `Save All generates 1200×630 Banner + 800×800 Square + 512×512 Icon · ${mimeLabel}`
                : `Export: ${activeExportGuide.label} (${outW}×${outH}px) · ${mimeLabel}`}
              {hasTransparencyHint ? ' · Alpha detected' : ''}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="studio-btn min-h-[34px] px-2"
            aria-label="Close image editor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Superposed Overlay Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                Overlays:
              </span>
              {spec.guides.map((guide) => {
                const shown = visibleGuides[guide.id] ?? guide.defaultVisible;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => toggleGuideVisibility(guide.id)}
                    className="studio-btn min-h-[28px] px-2 py-0.5 font-mono text-[11px]"
                    style={{
                      opacity: shown ? 1 : 0.45,
                      borderColor: shown ? guide.color : 'var(--border)',
                    }}
                    title={shown ? `Hide ${guide.label} overlay` : `Show ${guide.label} overlay`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: guide.color }}
                    />
                    <span>{guide.label}</span>
                    {shown ? (
                      <Eye className="h-3 w-3 opacity-75" />
                    ) : (
                      <EyeOff className="h-3 w-3 opacity-60" />
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className="studio-btn min-h-[28px] px-2 py-0.5 font-mono text-[11px]"
                style={{ opacity: showGrid ? 1 : 0.5 }}
              >
                3×3 Grid
              </button>
            </div>

            {exportableGuides.length > 1 && (
              <div className="flex items-center gap-1.5">
                <label className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                  Single Save:
                </label>
                <select
                  value={exportCropId}
                  onChange={(e) => {
                    const nextId = e.target.value as CropShapeId;
                    setExportCropId(nextId);
                    setClipCircleAlpha(nextId === 'avatar-circle');
                  }}
                  className="studio-select min-h-[28px] w-auto py-0.5 font-mono text-[11px]"
                >
                  {exportableGuides.map((g) => (
                    <option key={g.exportCropId} value={g.exportCropId}>
                      {g.label} ({g.exportWidth}×{g.exportHeight})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Single Unified Aspect-Locked Canvas Stage */}
          <div className="flex flex-col items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[#090a0d] p-3 sm:p-5">
            {loadError ? (
              <div className="py-12 text-center font-mono text-xs text-[var(--danger)]">
                {loadError}
              </div>
            ) : !imgEl ? (
              <div className="flex items-center gap-2 py-16 font-mono text-xs text-[var(--fg-muted)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                <span>Loading image…</span>
              </div>
            ) : (
              <div
                ref={stageRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative mx-auto cursor-grab select-none overflow-hidden rounded-[var(--radius)] border border-[var(--border-strong)] active:cursor-grabbing"
                style={{
                  width: `min(100%, 680px, calc(44vh * ${canvasRatio.toFixed(6)}))`,
                  aspectRatio: `${spec.width} / ${spec.height}`,
                  touchAction: 'none',
                  backgroundImage:
                    'linear-gradient(45deg, #252830 25%, transparent 25%), linear-gradient(-45deg, #252830 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252830 75%), linear-gradient(-45deg, transparent 75%, #252830 75%)',
                  backgroundSize: '18px 18px',
                  backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
                  backgroundColor: '#171920',
                }}
              >
                <canvas ref={previewCanvasRef} className="block h-full w-full" />

                {/* Superposed Transparent Vector Overlays */}
                <svg
                  viewBox={`0 0 ${spec.width} ${spec.height}`}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    {isCroppedToInner && (
                      <mask id={maskId}>
                        <rect width={spec.width} height={spec.height} fill="white" />
                        {activeExportGuide.kind === 'circle' ? (
                          <circle
                            cx={activeExportRect.x + activeExportRect.w / 2}
                            cy={activeExportRect.y + activeExportRect.h / 2}
                            r={Math.min(activeExportRect.w, activeExportRect.h) / 2}
                            fill="black"
                          />
                        ) : (
                          <rect
                            x={activeExportRect.x}
                            y={activeExportRect.y}
                            width={activeExportRect.w}
                            height={activeExportRect.h}
                            fill="black"
                          />
                        )}
                      </mask>
                    )}
                  </defs>

                  {isCroppedToInner && (
                    <rect
                      width={spec.width}
                      height={spec.height}
                      fill="rgba(0, 0, 0, 0.45)"
                      mask={`url(#${maskId})`}
                    />
                  )}

                  {showGrid && (
                    <g stroke="rgba(255,255,255,0.2)" strokeWidth="1.5">
                      <line x1={spec.width / 3} y1={0} x2={spec.width / 3} y2={spec.height} />
                      <line
                        x1={(spec.width * 2) / 3}
                        y1={0}
                        x2={(spec.width * 2) / 3}
                        y2={spec.height}
                      />
                      <line x1={0} y1={spec.height / 3} x2={spec.width} y2={spec.height / 3} />
                      <line
                        x1={0}
                        y1={(spec.height * 2) / 3}
                        x2={spec.width}
                        y2={(spec.height * 2) / 3}
                      />
                    </g>
                  )}

                  {spec.guides.map((guide) => {
                    const shown = visibleGuides[guide.id] ?? guide.defaultVisible;
                    if (!shown) return null;

                    const box = computeInnerRect(spec.width, spec.height, guide.aspect ?? 1);
                    const isExportTarget = guide.exportCropId === exportCropId;
                    const strokeW = isExportTarget ? 3.5 : 2.2;
                    const inset = strokeW / 2;
                    const fontSize = Math.max(15, Math.round(spec.height * 0.028));

                    if (guide.kind === 'circle') {
                      const cx = box.x + box.w / 2;
                      const cy = box.y + box.h / 2;
                      const r = Math.min(box.w, box.h) / 2 - inset;
                      return (
                        <g key={guide.id}>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke={guide.color}
                            strokeWidth={strokeW}
                            strokeDasharray={guide.dash}
                            opacity={isExportTarget ? 0.98 : 0.82}
                          />
                          <text
                            x={cx}
                            y={cy + r - fontSize * 0.65}
                            textAnchor="middle"
                            fill={guide.color}
                            fontFamily="monospace"
                            fontWeight="600"
                            fontSize={fontSize}
                          >
                            {guide.badge}
                          </text>
                        </g>
                      );
                    }

                    const rx = guide.kind === 'rounded' ? Math.min(box.w, box.h) * 0.14 : 0;
                    const isFullBox = box.x === 0 && box.y === 0;
                    const labelX =
                      guide.kind === 'rounded'
                        ? 14
                        : isFullBox
                          ? spec.width - 14
                          : box.x + 12;
                    const labelY =
                      guide.kind === 'rounded' || isFullBox
                        ? spec.height - 12
                        : box.y + fontSize + 8;
                    const labelAnchor =
                      guide.kind === 'rounded' ? 'start' : isFullBox ? 'end' : 'start';

                    return (
                      <g key={guide.id}>
                        <rect
                          x={box.x + inset}
                          y={box.y + inset}
                          width={Math.max(0, box.w - strokeW)}
                          height={Math.max(0, box.h - strokeW)}
                          rx={rx}
                          fill="none"
                          stroke={guide.color}
                          strokeWidth={strokeW}
                          strokeDasharray={isExportTarget ? undefined : guide.dash}
                          opacity={isExportTarget ? 0.98 : 0.85}
                        />
                        <text
                          x={labelX}
                          y={labelY}
                          textAnchor={labelAnchor}
                          fill={guide.color}
                          fontFamily="monospace"
                          fontWeight="600"
                          fontSize={fontSize}
                        >
                          {guide.badge}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 font-mono text-[10px] text-white/90">
                  <Move className="h-3 w-3" />
                  <span>Drag to position</span>
                </div>
              </div>
            )}

            <p className="mt-2 text-center font-mono text-[11px] text-[var(--fg-faint)]">
              {spec.hint}
            </p>
          </div>

          {/* Transform Controls + Background & Alpha Controls */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Zoom &amp; Framing
                </span>
                <span className="font-mono text-xs text-[var(--accent)]">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.12).toFixed(2))))}
                  className="studio-btn min-h-[32px] px-2"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <input
                  type="range"
                  min={0.2}
                  max={3.5}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.12).toFixed(2))))}
                  className="studio-btn min-h-[32px] px-2"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => applyFraming('fill')}
                  className="studio-btn min-h-[30px] px-2.5 text-xs"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Fill</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyFraming('fit')}
                  className="studio-btn min-h-[30px] px-2.5 text-xs"
                >
                  <Minimize2 className="h-3 w-3" />
                  <span>Fit</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyFraming(isCroppedToInner ? 'fit-export' : 'margin')}
                  className="studio-btn min-h-[30px] px-2.5 text-xs"
                >
                  <Square className="h-3 w-3" />
                  <span>{isCroppedToInner ? 'Fit Save Area' : 'Fit + Margin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRotationDeg((r) => (r + 90) % 360)}
                  className="studio-btn min-h-[30px] px-2.5 text-xs"
                >
                  <RotateCw className="h-3 w-3" />
                  <span>90°</span>
                </button>
              </div>
            </div>

            {/* Background Color & Alpha Channel Controls */}
            <div className="space-y-2.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Background &amp; Alpha
                </span>
                <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                  {bgMode === 'transparent' ? 'Alpha Kept' : `Solid ${bgColor}`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBgMode('transparent')}
                  className="studio-btn min-h-[32px] px-2.5 text-xs"
                  style={
                    bgMode === 'transparent'
                      ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                      : undefined
                  }
                  title="Preserve transparent alpha channel"
                >
                  <span
                    className="h-4 w-4 rounded-xs border border-white/30"
                    style={{
                      backgroundImage:
                        'linear-gradient(45deg, #666 25%, transparent 25%), linear-gradient(-45deg, #666 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #666 75%), linear-gradient(-45deg, transparent 75%, #666 75%)',
                      backgroundSize: '8px 8px',
                      backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                      backgroundColor: '#ccc',
                    }}
                  />
                  <span>Transparent</span>
                </button>

                {BG_SWATCHES.map((sw) => {
                  const active =
                    bgMode === 'solid' && bgColor.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => {
                        setBgMode('solid');
                        setBgColor(sw.hex);
                      }}
                      title={sw.label}
                      aria-label={`Background ${sw.label}`}
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius)] border transition-transform hover:scale-105"
                      style={{
                        backgroundColor: sw.hex,
                        borderColor: active ? 'var(--accent)' : 'var(--border-strong)',
                        boxShadow: active ? '0 0 0 2px var(--accent)' : undefined,
                      }}
                    >
                      {active && (
                        <Check
                          className="h-3.5 w-3.5"
                          style={{
                            color:
                              sw.hex === '#ffffff' || sw.hex === '#f6f4ef' ? '#000' : '#fff',
                          }}
                        />
                      )}
                    </button>
                  );
                })}

                <label
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1"
                  title="Pick any custom background color"
                >
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => {
                      setBgMode('solid');
                      setBgColor(e.target.value);
                    }}
                    className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                    {bgMode === 'solid' ? bgColor : 'Color'}
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {bgMode === 'transparent' &&
                (activeExportGuide.kind === 'circle' || supportsSaveAll) ? (
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--fg)]">
                    <input
                      type="checkbox"
                      checked={clipCircleAlpha}
                      onChange={(e) => setClipCircleAlpha(e.target.checked)}
                    />
                    <span>Clip circle icon (alpha)</span>
                  </label>
                ) : (
                  <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                    {bgMode === 'transparent'
                      ? 'Alpha channel preserved in upload'
                      : 'Composited onto solid color'}
                  </span>
                )}

                <select
                  value={formatChoice}
                  onChange={(e) => setFormatChoice(e.target.value as FormatChoice)}
                  aria-label="Output format"
                  className="studio-select min-h-[30px] w-auto py-1 font-mono text-[11px]"
                >
                  <option value="auto">Auto ({mimeLabel})</option>
                  <option value="image/webp">WebP (Smallest + Alpha)</option>
                  <option value="image/png">PNG (Universal Alpha)</option>
                  <option value="image/jpeg">JPEG (Universal Opaque)</option>
                </select>
              </div>
            </div>
          </div>

          {saveError && (
            <p className="rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 font-mono text-xs text-[var(--fg)]">
              {saveError}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-5">
          <div className="font-mono text-[11px] text-[var(--fg-faint)]">
            {saving
              ? savingLabel
              : sourceFile
                ? `Source: ${sourceFile.name} (${formatBytes(sourceFile.size)})`
                : 'Uploads modified optimal file(s)'}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={saving} onClick={onClose} className="studio-btn">
              Cancel
            </button>

            {supportsSaveAll ? (
              <>
                <button
                  type="button"
                  disabled={saving || !imgEl}
                  onClick={() => void handleSaveSingle()}
                  className="studio-btn"
                  title={`Save only ${activeExportGuide.label} (${outW}×${outH})`}
                >
                  <span>Save Single ({outW}×{outH})</span>
                </button>
                <button
                  type="button"
                  disabled={saving || !imgEl}
                  onClick={() => void handleSaveAllShareThumbnails()}
                  className="studio-btn studio-btn-accent"
                  title="Generate & upload Banner (1200×630), Square (800×800), and Icon (512×512) in one click"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Layers className="h-4 w-4" />
                  )}
                  <span>Save All Needed Files (3)</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={saving || !imgEl}
                onClick={() => void handleSaveSingle()}
                className="studio-btn studio-btn-accent"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>Save &amp; Upload Modified Image</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
