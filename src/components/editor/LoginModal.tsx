import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, Loader2, X } from 'lucide-react';
import type { EditorUiStrings } from '../../lib/editorUi';

interface LoginModalProps {
  open: boolean;
  authConfigured: boolean;
  ed: EditorUiStrings;
  onClose: () => void;
  onLogin: (password: string) => Promise<void>;
}

/** Password dialog triggered via stealth entry (secret URL, Ctrl+Shift+E, or 5× footer tap) to unlock Edit Mode. */
export function LoginModal({ open, authConfigured, ed, onClose, onLogin }: LoginModalProps) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setPassword('');
    setError(null);
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  /** Submits the admin password to `/api/auth/login` and closes the dialog on success. */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Enter your admin password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onLogin(password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div
        className="studio-card w-full max-w-md overflow-hidden"
        style={{ boxShadow: 'var(--shadow-drawer)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--accent)]" />
            <h2 id="login-modal-title" className="text-sm font-bold uppercase tracking-wider font-mono">
              {ed.adminAccessTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="studio-btn min-h-[30px] px-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {!authConfigured && (
            <div className="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-xs text-[var(--fg)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
              <div>
                <code>ADMIN_PASSWORD</code> is not configured in <code>.env</code> yet. Set it and
                restart the server to unlock editing.
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password-input"
              className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]"
            >
              {ed.adminPasswordLabel}
            </label>
            <input
              ref={inputRef}
              id="admin-password-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password from .env"
              className="studio-input"
              disabled={submitting || !authConfigured}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-[var(--radius)] border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--fg)]">
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="studio-btn">
              {ed.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || !authConfigured}
              className="studio-btn studio-btn-accent"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{ed.unlockEditor}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
