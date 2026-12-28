import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Loader2, Printer } from 'lucide-react';
import type { ExportMode, PortfolioData } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { triggerPdfExport } from '../../lib/exportPdf';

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

  /** Closes the menu and invokes native `@media print` vector PDF export in Full or Compact CV mode. */
  const handlePdf = (mode: ExportMode) => {
    setOpen(false);
    void triggerPdfExport(mode);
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
