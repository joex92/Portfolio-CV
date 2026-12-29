import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface SlideOverDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  /** Keeps the live page completely sharp & untinted behind the drawer (used by Theme Studio). */
  transparentBackdrop?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

/** Responsive slide-over drawer (right panel on desktop, full-screen sheet on mobile) with sticky header and footer. */
export function SlideOverDrawer({
  open,
  title,
  subtitle,
  transparentBackdrop = false,
  onClose,
  footer,
  children,
}: SlideOverDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`no-print fixed inset-0 z-50 flex justify-end ${
        transparentBackdrop ? 'bg-transparent' : 'bg-black/65 backdrop-blur-xs'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full flex-col border-l border-[var(--border)] bg-[var(--bg-elevated)] sm:max-w-2xl"
        style={{ boxShadow: 'var(--shadow-drawer)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--fg)] sm:text-lg">{title}</h2>
            {subtitle && (
              <p className="truncate font-mono text-[11px] text-[var(--fg-faint)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="studio-btn min-h-[36px] px-2.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>

        {/* Sticky footer */}
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
