import { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, SlidersHorizontal, Sun } from 'lucide-react';
import type { ThemeId } from '../../types/portfolio';
import {
  getThemeDefinitionSwatches,
  type ColorMode,
  type ThemeDefinition,
} from '../../lib/themes';
import type { EditorUiStrings } from '../../lib/editorUi';

interface ThemeSwitcherProps {
  theme: ThemeId;
  themes: ThemeDefinition[];
  isDark: boolean;
  isAdmin: boolean;
  ed: EditorUiStrings;
  onSelectTheme: (theme: ThemeId) => void;
  onToggleLightDark: () => void;
  onOpenThemeStudio: () => void;
  label?: string;
}

/** Quick Light/Dark toggle plus 5-preset & custom color theme switcher popover. */
export function ThemeSwitcher({
  theme,
  themes,
  isDark,
  isAdmin,
  ed,
  onSelectTheme,
  onToggleLightDark,
  onOpenThemeStudio,
  label = 'Theme',
}: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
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

  const builtIn = themes.filter((t) => t.builtIn);
  const custom = themes.filter((t) => !t.builtIn);
  const activeMode: ColorMode = isDark ? 'dark' : 'light';

  /** Renders a selectable theme menu item with its 3-color swatch preview and active Dark/Light badge. */
  const renderItem = (preset: ThemeDefinition) => {
    const active = preset.id === theme;
    const swatches = getThemeDefinitionSwatches(preset, active ? activeMode : preset.polarity);
    return (
      <button
        key={preset.id}
        type="button"
        role="menuitemradio"
        aria-checked={active}
        onClick={() => {
          onSelectTheme(preset.id);
          setOpen(false);
        }}
        className="flex w-full items-center justify-between gap-3 rounded-[var(--radius)] px-2.5 py-2 text-left transition-colors"
        style={{
          backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
          border: active ? '1px solid var(--accent)' : '1px solid transparent',
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)]">
            <span className="truncate">{preset.name}</span>
            {active && (
              <>
                <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--bg)] px-1 py-0.25 font-mono text-[9px] uppercase text-[var(--accent)]">
                  {activeMode}
                </span>
                <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              </>
            )}
          </div>
          <div className="truncate text-[11px] text-[var(--fg-faint)]">{preset.description}</div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {swatches.map((hex, i) => (
            <span
              key={i}
              className="h-3.5 w-3.5 rounded-full border border-black/25"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </button>
    );
  };

  return (
    <div ref={wrapRef} className="relative flex items-center gap-1.5">
      <button
        type="button"
        onClick={onToggleLightDark}
        className="studio-btn px-2.5"
        title={isDark ? 'Switch current theme to Light mode' : 'Switch current theme to Dark mode'}
        aria-label={
          isDark ? 'Switch current theme to Light mode' : 'Switch current theme to Dark mode'
        }
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="studio-btn px-2.5"
        aria-expanded={open}
        aria-haspopup="menu"
        title="Choose or customize color theme"
      >
        <Palette className="h-4 w-4" />
        <span className="hidden md:inline font-mono text-xs">{label}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="studio-card absolute right-0 top-[calc(100%+6px)] z-50 max-h-[80vh] w-76 overflow-y-auto p-1.5"
          style={{ boxShadow: 'var(--shadow-drawer)' }}
        >
          <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
            {ed.builtInPresets}
          </div>
          <div className="flex flex-col gap-1">{builtIn.map(renderItem)}</div>

          {custom.length > 0 && (
            <>
              <div className="my-1.5 border-t border-[var(--border)]" />
              <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--fg-faint)]">
                {ed.customThemes}
              </div>
              <div className="flex flex-col gap-1">{custom.map(renderItem)}</div>
            </>
          )}

          <div className="my-1.5 border-t border-[var(--border)]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenThemeStudio();
            }}
            className="flex w-full items-center gap-2 rounded-[var(--radius)] px-2.5 py-2 text-left text-xs font-semibold text-[var(--accent)] hover:bg-[var(--bg-subtle)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{isAdmin ? ed.openThemeStudio : ed.customizeColorsMenu}</span>
          </button>
        </div>
      )}
    </div>
  );
}
