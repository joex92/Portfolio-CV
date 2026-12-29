import { useRef, type PointerEvent } from 'react';
import { Crosshair } from 'lucide-react';

interface WorldPointPadProps {
  x: number;
  y: number;
  onChange: (nextX: number, nextY: number) => void;
}

const SNAP_PRESETS: { label: string; x: number; y: number }[] = [
  { label: 'Top-Left', x: 0, y: 0 },
  { label: 'Center', x: 50, y: 50 },
  { label: 'Top-Right', x: 100, y: 0 },
  { label: 'Bottom-Left', x: 0, y: 100 },
  { label: 'Bottom-Right', x: 100, y: 100 },
];

/** Clamps a numeric coordinate into the integer percentage range `0..100`. */
function clampPercent(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

/** Interactive 2D XY pad for positioning the background's zoom-invariant world anchor point (`0%..100%`). */
export function WorldPointPad({ x, y, onChange }: WorldPointPadProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  /** Converts a pointer's client coordinates inside the 2D pad into clamped `(X%, Y%)` percentages. */
  const updateFromClientPos = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nextX = clampPercent(((clientX - rect.left) / rect.width) * 100);
    const nextY = clampPercent(((clientY - rect.top) / rect.height) * 100);
    onChange(nextX, nextY);
  };

  /** Begins dragging the 2D world anchor handle on mouse or touch down. */
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientPos(e.clientX, e.clientY);
  };

  /** Tracks continuous pointer drags across the 2D coordinate pad. */
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientPos(e.clientX, e.clientY);
  };

  /** Ends pointer drag tracking when released or cancelled. */
  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
            <Crosshair className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>World Anchor Point (Zoom Origin)</span>
          </div>
          <p className="text-[10px] text-[var(--fg-faint)]">
            Point that stays stationary when zooming in/out (0%–100% X / Y)
          </p>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          <label className="inline-flex items-center gap-1 text-[var(--fg-faint)]">
            <span>X</span>
            <input
              type="number"
              min={0}
              max={100}
              value={x}
              onChange={(e) => onChange(clampPercent(Number(e.target.value) || 0), y)}
              className="studio-input min-h-[28px] w-14 px-1.5 py-0.5 text-center font-mono text-[11px]"
            />
            <span>%</span>
          </label>
          <label className="inline-flex items-center gap-1 text-[var(--fg-faint)]">
            <span>Y</span>
            <input
              type="number"
              min={0}
              max={100}
              value={y}
              onChange={(e) => onChange(x, clampPercent(Number(e.target.value) || 0))}
              className="studio-input min-h-[28px] w-14 px-1.5 py-0.5 text-center font-mono text-[11px]"
            />
            <span>%</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
        {/* Interactive 2D Coordinate Surface */}
        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label="2D background world anchor pad"
          className="relative h-28 w-full cursor-crosshair select-none overflow-hidden rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] sm:w-52 shrink-0"
          style={{
            touchAction: 'none',
            backgroundImage:
              'linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
            backgroundSize: '25% 25%',
          }}
        >
          {/* Vertical & Horizontal Crosshair Guides */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--accent)] opacity-70"
            style={{ left: `${x}%` }}
          />
          <div
            className="pointer-events-none absolute left-0 right-0 h-px bg-[var(--accent)] opacity-70"
            style={{ top: `${y}%` }}
          />

          {/* Draggable Origin Handle */}
          <div
            className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)] shadow"
            style={{ left: `${x}%`, top: `${y}%` }}
          />

          <span className="pointer-events-none absolute bottom-1 right-1.5 rounded bg-[var(--bg)]/80 px-1.5 py-0.5 font-mono text-[9px] text-[var(--fg-muted)]">
            {x}%, {y}%
          </span>
        </div>

        {/* Quick-Snap Presets */}
        <div className="flex flex-wrap gap-1.5">
          {SNAP_PRESETS.map((p) => {
            const active = x === p.x && y === p.y;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onChange(p.x, p.y)}
                className="studio-btn min-h-[28px] px-2 py-0.5 font-mono text-[10px]"
                style={
                  active
                    ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                    : undefined
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
