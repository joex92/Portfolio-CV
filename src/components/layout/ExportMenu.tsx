import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Loader2, Palette, Printer } from 'lucide-react';
import type {
  ExportMode,
  PdfBackgroundMode,
  PdfThemeMode,
  PortfolioData,
} from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { triggerPdfExport } from '../../lib/exportPdf';

const PDF_THEME_STORAGE_KEY = 'portfolio_pdf_theme_mode';
const PDF_BG_MODE_STORAGE_KEY = 'portfolio_pdf_bg_mode';

/** Reads the user's preferred PDF color style (`themed` or `paper`) from `localStorage`. */
function readSavedPdfThemeMode(): PdfThemeMode {
  try {
    return localStorage.getItem(PDF_THEME_STORAGE_KEY) === 'paper' ? 'paper' : 'themed';
  } catch {
    return 'themed';
  }
}

/** Reads the user's preferred multi-page PDF background flow (`continuous` or `repeat-page`) from `localStorage`. */
function readSavedPdfBgMode(): PdfBackgroundMode {
  try {
    return localStorage.getItem(PDF_BG_MODE_STORAGE_KEY) === 'repeat-page'
      ? 'repeat-page'
      : 'continuous';
  } catch {
    return 'continuous';
  }
}

interface ExportMenuProps {
  portfolio: PortfolioData;
  categoryLabels?: Record<string, string>;
  label?: string;
  ed: EditorUiStrings;
  onNotify: (message: string, type?: 'ok' | 'err') => void;
}

/** Dropdown menu triggering native vector PDF print exports and lazy-loaded client-side `.docx` exports. */
export function ExportMenu({
  portfolio,
  categoryLabels,
  label = 'Export',
  ed,
  onNotify,
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [pdfThemeMode, setPdfThemeMode] = useState<PdfThemeMode>(() => readSavedPdfThemeMode());
  const [pdfBgMode, setPdfBgMode] = useState<PdfBackgroundMode>(() => readSavedPdfBgMode());
  const [exportingDocx, setExportingDocx] = useState<ExportMode | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  /** Updates and persists whether PDF exports keep the active theme/background or use white paper. */
  const handleTogglePdfTheme = (keepTheme: boolean) => {
    const next: PdfThemeMode = keepTheme ? 'themed' : 'paper';
    setPdfThemeMode(next);
    try {
      localStorage.setItem(PDF_THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage quota errors
    }
  };

  /** Updates and persists whether multi-page themed PDFs continue the background seamlessly or repeat per page. */
  const handleSelectPdfBgMode = (next: PdfBackgroundMode) => {
    setPdfBgMode(next);
    try {
      localStorage.setItem(PDF_BG_MODE_STORAGE_KEY, next);
    } catch {
      // ignore storage quota errors
    }
  };

  /** Closes the menu and invokes native `@media print` vector PDF export in Full or Compact CV mode. */
  const handlePdf = (mode: ExportMode) => {
    setOpen(false);
    void triggerPdfExport(mode, pdfThemeMode, pdfBgMode);
  };

  /** Dynamically loads `exportDocx` and downloads a structured `.docx` file from live localized JSON. */
  const handleDocx = async (mode: ExportMode) => {
    setExportingDocx(mode);
    try {
      const { exportPortfolioToDocx } = await import('../../lib/exportDocx');
      await exportPortfolioToDocx(portfolio, mode, categoryLabels);
      onNotify(
        mode === 'compact' ? 'Compact CV (.docx) downloaded.' : 'Full Portfolio (.docx) downloaded.',
        'ok'
      );
      setOpen(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'DOCX export failed.', 'err');
    } finally {
      setExportingDocx(null);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="studio-btn px-2.5 sm:px-3"
        aria-expanded={open}
        aria-haspopup="menu"
        title="Export PDF or DOCX"
      >
        <Download className="h-4 w-4 text-[var(--accent)]" />
        <span className="hidden sm:inline font-mono text-xs">{label}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="studio-card absolute right-0 top-[calc(100%+6px)] z-50 w-72 p-1.5"
          style={{ boxShadow: 'var(--shadow-drawer)' }}
        >
          <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
            {ed.pdfVectorHeading}
          </div>

          <div className="mx-1.5 mb-1.5 space-y-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs">
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={pdfThemeMode === 'themed'}
                onChange={(e) => handleTogglePdfTheme(e.target.checked)}
                className="mt-0.5"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium text-[var(--fg)]">
                  <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Keep theme &amp; background</span>
                </div>
                <div className="text-[10px] leading-snug text-[var(--fg-faint)]">
                  {pdfThemeMode === 'themed'
                    ? 'Enable "Background graphics" in Print dialog'
                    : 'Ink-saving white paper & black text'}
                </div>
              </div>
            </label>

            {pdfThemeMode === 'themed' && (
              <div className="grid grid-cols-2 gap-1 border-t border-[var(--border)] pt-2">
                <button
                  type="button"
                  onClick={() => handleSelectPdfBgMode('continuous')}
                  className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
                  style={
                    pdfBgMode === 'continuous'
                      ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                      : undefined
                  }
                  title="Background flows continuously from page 1 to page N"
                >
                  Continuous
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPdfBgMode('repeat-page')}
                  className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
                  style={
                    pdfBgMode === 'repeat-page'
                      ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                      : undefined
                  }
                  title="Same framed background on every PDF page"
                >
                  Same / Page
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => handlePdf('full')}
            className="flex w-full items-start gap-2.5 rounded-[var(--radius)] px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
          >
            <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div>
              <div className="text-xs font-semibold text-[var(--fg)]">{ed.fullPortfolioPdf}</div>
              <div className="text-[11px] text-[var(--fg-faint)]">
                Covers, full project notes, links &amp; CV
              </div>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handlePdf('compact')}
            className="flex w-full items-start gap-2.5 rounded-[var(--radius)] px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
          >
            <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
            <div>
              <div className="text-xs font-semibold text-[var(--fg)]">{ed.compactCvPdf}</div>
              <div className="text-[11px] text-[var(--fg-faint)]">
                Clean 1–2 page resume layout
              </div>
            </div>
          </button>

          <div className="my-1.5 border-t border-[var(--border)]" />

          <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
            {ed.wordDocHeading}
          </div>
          <button
            type="button"
            role="menuitem"
            disabled={exportingDocx !== null}
            onClick={() => void handleDocx('full')}
            className="flex w-full items-start gap-2.5 rounded-[var(--radius)] px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60"
          >
            {exportingDocx === 'full' ? (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[var(--accent)]" />
            ) : (
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            )}
            <div>
              <div className="text-xs font-semibold text-[var(--fg)]">{ed.fullPortfolioDocx}</div>
              <div className="text-[11px] text-[var(--fg-faint)]">
                Editable Word portfolio with links
              </div>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={exportingDocx !== null}
            onClick={() => void handleDocx('compact')}
            className="flex w-full items-start gap-2.5 rounded-[var(--radius)] px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60"
          >
            {exportingDocx === 'compact' ? (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[var(--accent)]" />
            ) : (
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
            )}
            <div>
              <div className="text-xs font-semibold text-[var(--fg)]">{ed.compactCvDocx}</div>
              <div className="text-[11px] text-[var(--fg-faint)]">
                Structured Word resume from live JSON
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
