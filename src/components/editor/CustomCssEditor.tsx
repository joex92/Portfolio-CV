import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';

interface CustomCssEditorProps {
  value: string;
  liveEnabled: boolean;
  onChange: (nextCss: string) => void;
  onToggleLive: (enabled: boolean) => void;
}

const CSS_SNIPPETS: { label: string; title: string; code: string }[] = [
  {
    label: '+ Background',
    title: 'Insert custom .site-bg-layer CSS rule',
    code: `.site-bg-layer {\n  background-image:\n    radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 55%),\n    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0 1px, transparent 1px 16px);\n}\n`,
  },
  {
    label: '+ Cards',
    title: 'Insert custom .studio-card styling',
    code: `.studio-card {\n  border-color: color-mix(in srgb, var(--accent) 35%, var(--border));\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);\n}\n`,
  },
  {
    label: '+ Glass',
    title: 'Insert frosted glassmorphism card rule',
    code: `.studio-card {\n  background-color: color-mix(in srgb, var(--bg-elevated) 78%, transparent);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n}\n`,
  },
  {
    label: '+ Keyframes',
    title: 'Insert CSS @keyframes background motion',
    code: `@keyframes studioGlowDrift {\n  0%, 100% { transform: scale(1) translate3d(0, 0, 0); }\n  50% { transform: scale(1.06) translate3d(0, -14px, 0); }\n}\n\n.site-bg-layer {\n  animation: studioGlowDrift 18s ease-in-out infinite;\n}\n`,
  },
  {
    label: '+ Print / PDF',
    title: 'Insert @media print override for Themed PDF',
    code: `@media print {\n  html[data-print-theme="themed"] .studio-card {\n    border-width: 1px;\n  }\n}\n`,
  },
  {
    label: '+ Type',
    title: 'Insert display typography refinement',
    code: `h1, h2 {\n  letter-spacing: -0.03em;\n}\n`,
  },
];

const CSS_TOKENS = [
  '.site-bg-root',
  '.site-bg-layer',
  '.studio-card',
  '.studio-tag',
  '.studio-btn',
  'var(--bg)',
  'var(--bg-elevated)',
  'var(--fg)',
  'var(--fg-muted)',
  'var(--accent)',
  'var(--border)',
  'var(--radius)',
];

/** Checks whether curly braces `{ }` and block comments are balanced in a CSS string. */
function checkCssBalance(css: string): { balanced: boolean; message: string } {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '');
  let depth = 0;
  for (const ch of stripped) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    if (depth < 0) {
      return { balanced: false, message: 'Unexpected closing "}" brace' };
    }
  }
  if (depth > 0) {
    return { balanced: false, message: `${depth} unclosed "{" brace${depth > 1 ? 's' : ''}` };
  }
  return { balanced: true, message: 'Braces balanced' };
}

/** Lightly formats CSS indentation and block spacing without requiring an external parser. */
function formatCssLightly(raw: string): string {
  const lines = raw
    .replace(/\r\n/g, '\n')
    .replace(/\{\s*/g, ' {\n')
    .replace(/\s*\}\s*/g, '\n}\n')
    .replace(/;\s*/g, ';\n')
    .split('\n');

  let indent = 0;
  const out: string[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('}')) {
      indent = Math.max(0, indent - 1);
    }
    out.push(`${'  '.repeat(indent)}${line}`);
    if (line.endsWith('{')) {
      indent += 1;
    }
    if (line === '}' && indent === 0) {
      out.push('');
    }
  }
  return out.join('\n').trim() + (out.length > 0 ? '\n' : '');
}

/** Advanced manual CSS editor with snippet insertion toolbar, token cheat sheet, Tab support, formatting, and live-apply toggle. */
export function CustomCssEditor({
  value,
  liveEnabled,
  onChange,
  onToggleLive,
}: CustomCssEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [showTokens, setShowTokens] = useState(false);
  const [copied, setCopied] = useState(false);

  const balance = useMemo(() => checkCssBalance(value), [value]);
  const lineCount = value ? value.split('\n').length : 1;

  /** Inserts a snippet or token at the current caret position inside the CSS textarea. */
  const insertAtCursor = (text: string, addNewlineBefore = false) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(value ? `${value.trimEnd()}\n\n${text}` : text);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const prefix =
      addNewlineBefore && start > 0 && !value.slice(0, start).endsWith('\n') ? '\n\n' : '';
    const next = `${value.slice(0, start)}${prefix}${text}${value.slice(end)}`;
    onChange(next);

    const nextCaret = start + prefix.length + text.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  /** Handles Tab key inside the code textarea to insert two-space indentation cleanly. */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertAtCursor('  ', false);
    }
  };

  /** Copies the current custom CSS buffer to the system clipboard. */
  const handleCopy = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors on restricted origins
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Manual Custom CSS (Advanced)</span>
          </div>
          <p className="text-[11px] text-[var(--fg-faint)]">
            Targets live site &amp; Themed PDF. <code>@import</code> and <code>javascript:</code>{' '}
            are stripped automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleLive(!liveEnabled)}
          className="studio-btn min-h-[30px] px-2.5 font-mono text-[11px]"
          style={
            liveEnabled
              ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
              : undefined
          }
          title={liveEnabled ? 'Pause live CSS injection while editing' : 'Resume live CSS preview'}
        >
          {liveEnabled ? (
            <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
          ) : (
            <EyeOff className="h-3.5 w-3.5 text-[var(--fg-faint)]" />
          )}
          <span>{liveEnabled ? 'Live Preview: ON' : 'Live Preview: PAUSED'}</span>
        </button>
      </div>

      {/* CSS Toolbar: Quick Snippets + Formatting / Token Utilities */}
      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {CSS_SNIPPETS.map((snip) => (
              <button
                key={snip.label}
                type="button"
                onClick={() => insertAtCursor(snip.code, true)}
                title={snip.title}
                className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
              >
                {snip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setShowTokens((v) => !v)}
              className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
              style={
                showTokens
                  ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                  : undefined
              }
              title="Show clickable selectors & CSS variables"
            >
              <Sparkles className="h-3 w-3 text-[var(--accent)]" />
              <span>Tokens</span>
            </button>
            <button
              type="button"
              disabled={!value.trim()}
              onClick={() => onChange(formatCssLightly(value))}
              className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
              title="Auto-indent & format CSS"
            >
              <Wand2 className="h-3 w-3" />
              <span>Format</span>
            </button>
            <button
              type="button"
              disabled={!value.trim()}
              onClick={() => void handleCopy()}
              className="studio-btn min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
              title="Copy CSS"
            >
              {copied ? <Check className="h-3 w-3 text-[var(--success)]" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              disabled={!value.trim()}
              onClick={() => onChange('')}
              className="studio-btn studio-btn-danger min-h-[26px] px-2 py-0.5 font-mono text-[10px]"
              title="Clear custom CSS"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Clickable Selector & CSS Variable Cheat Sheet */}
        {showTokens && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
              Insert:
            </span>
            {CSS_TOKENS.map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => insertAtCursor(tok, false)}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)] hover:border-[var(--accent)]"
              >
                {tok}
              </button>
            ))}
          </div>
        )}

        {/* Code Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          maxLength={12000}
          rows={11}
          placeholder={`/* Example: override background, cards, or print rules */\n.site-bg-layer {\n  /* background-image: ...; */\n}`}
          className="block w-full resize-y border-0 bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--fg)] outline-none"
        />

        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono text-[10px]">
          <div className="flex items-center gap-1.5">
            {balance.balanced ? (
              <span className="text-[var(--success)]">✓ {balance.message}</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[var(--warning)]">
                <AlertTriangle className="h-3 w-3" />
                {balance.message}
              </span>
            )}
          </div>
          <span className="text-[var(--fg-faint)]">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {value.length.toLocaleString()} /
            12,000 chars · Tab indents
          </span>
        </div>
      </div>
    </div>
  );
}
