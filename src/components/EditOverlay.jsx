import { useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, Check, ArrowLeftRight, ArrowUpDown } from 'lucide-react';
import { SCALE_MIN, SCALE_MAX } from '../lib/draw/adjust.js';
import { cx } from './ui.jsx';

const MIN_HIT = 30; // css px - small items still get a finger-sized target
const HANDLE = 26;
const EDGE = 18; // reach of the side dots (width / height)
const clampS = (v) => Math.min(SCALE_MAX, Math.max(SCALE_MIN, v));

/** Where an element's selection box sits on screen (css px, relative to the preview). */
function boxOf(e, k) {
  const w = Math.max(e.w * k, MIN_HIT);
  const h = Math.max(e.h * k, MIN_HIT);
  return { l: e.cx * k - w / 2, t: e.cy * k - h / 2, w, h };
}

/**
 * Sits on top of the preview canvas. Tap an item to select it, drag it to move it, drag the dot on its
 * corner to scale it, the dot on its right edge to change only the width, the dot on its bottom edge to
 * change only the height. Nothing here is drawn into the exported image.
 */
export function EditOverlay({ elements, size, k, selected, onSelect, onAdjust, adjustOf }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const [guide, setGuide] = useState({ x: false, y: false });

  const point = (ev) => {
    const r = ref.current.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top, k: r.width / size.w };
  };

  const onDown = (ev) => {
    if (ev.button != null && ev.button > 0) return;
    const { x, y } = point(ev);
    const sel = elements.find((e) => e.key === selected);
    if (sel) {
      const b = boxOf(sel, k);
      const cxp = sel.cx * k;
      const cyp = sel.cy * k;
      const grab = (mode, d0) => {
        drag.current = { mode, key: sel.key, cxp, cyp, d0, sx0: sel.sx, sy0: sel.sy };
        ref.current.setPointerCapture(ev.pointerId);
        ev.preventDefault();
      };
      if (Math.hypot(x - (b.l + b.w), y - (b.t + b.h)) <= HANDLE) return grab('size', Math.max(8, Math.hypot(x - cxp, y - cyp)));
      if (Math.hypot(x - (b.l + b.w), y - (b.t + b.h / 2)) <= EDGE) return grab('width', Math.max(8, Math.abs(x - cxp)));
      if (Math.hypot(x - (b.l + b.w / 2), y - (b.t + b.h)) <= EDGE) return grab('height', Math.max(8, Math.abs(y - cyp)));
    }
    let hit = null;
    for (let i = elements.length - 1; i >= 0; i--) {
      const b = boxOf(elements[i], k);
      if (x >= b.l && x <= b.l + b.w && y >= b.t && y <= b.t + b.h) {
        hit = elements[i];
        break;
      }
    }
    if (!hit) {
      onSelect(null);
      return;
    }
    onSelect(hit.key);
    const a = adjustOf(hit.key);
    drag.current = { mode: 'move', key: hit.key, x0: x, y0: y, k: point(ev).k, base: hit.base, dx0: a.dx * size.w, dy0: a.dy * size.h };
    ref.current.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  };

  const onMove = (ev) => {
    const d = drag.current;
    if (!d) return;
    const { x, y } = point(ev);
    if (d.mode === 'size') {
      const f = Math.hypot(x - d.cxp, y - d.cyp) / d.d0;
      onAdjust(d.key, { sx: clampS(d.sx0 * f), sy: clampS(d.sy0 * f) });
      return;
    }
    if (d.mode === 'width') {
      onAdjust(d.key, { sx: clampS(d.sx0 * (Math.abs(x - d.cxp) / d.d0)) });
      return;
    }
    if (d.mode === 'height') {
      onAdjust(d.key, { sy: clampS(d.sy0 * (Math.abs(y - d.cyp) / d.d0)) });
      return;
    }
    const W = size.w;
    const H = size.h;
    let cx = d.base.cx + d.dx0 + (x - d.x0) / d.k;
    let cy = d.base.cy + d.dy0 + (y - d.y0) / d.k;
    cx = Math.min(W * 0.98, Math.max(W * 0.02, cx));
    cy = Math.min(H * 0.98, Math.max(H * 0.02, cy));
    const sx = Math.abs(cx - W / 2) < W * 0.012;
    const sy = Math.abs(cy - H / 2) < H * 0.012;
    if (sx) cx = W / 2;
    if (sy) cy = H / 2;
    setGuide((g) => (g.x === sx && g.y === sy ? g : { x: sx, y: sy }));
    onAdjust(d.key, { dx: (cx - d.base.cx) / W, dy: (cy - d.base.cy) / H });
  };

  const onUp = () => {
    drag.current = null;
    setGuide({ x: false, y: false });
  };

  return (
    <div
      ref={ref}
      className="absolute inset-0 z-10 cursor-move touch-none select-none"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="application"
      aria-label="Move and resize items on the poster"
    >
      {elements.map((e) => {
        const b = boxOf(e, k);
        const on = e.key === selected;
        return (
          <div
            key={e.key}
            className={cx('pointer-events-none absolute rounded-[3px]', on ? 'border-2 border-gold-300 bg-gold-300/10' : 'border border-dashed border-white/70 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]')}
            style={{ left: b.l, top: b.t, width: b.w, height: b.h }}
          >
            {on && (
              <>
                <span
                  className={cx(
                    'absolute left-[-2px] whitespace-nowrap rounded bg-gold-300 px-1.5 py-[1px] text-[11px] font-semibold leading-4 text-ink-950',
                    b.t > 22 ? '-top-[22px]' : 'top-full mt-0.5',
                  )}
                >
                  {e.label}
                </span>
                <span
                  className="absolute grid place-items-center rounded-full border-2 border-white bg-gold-400 text-ink-950 shadow-lg"
                  style={{ width: HANDLE, height: HANDLE, right: -HANDLE / 2, bottom: -HANDLE / 2 }}
                >
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 3h3v3M6 13H3v-3M13 3L9.5 6.5M3 13l3.5-3.5" />
                  </svg>
                </span>
                <span
                  className="absolute grid place-items-center rounded-full border-2 border-white bg-gold-400 text-ink-950 shadow-lg"
                  style={{ width: 22, height: 22, right: -11, top: '50%', marginTop: -11 }}
                >
                  <ArrowLeftRight size={12} strokeWidth={2.4} aria-hidden />
                </span>
                <span
                  className="absolute grid place-items-center rounded-full border-2 border-white bg-gold-400 text-ink-950 shadow-lg"
                  style={{ width: 22, height: 22, bottom: -11, left: '50%', marginLeft: -11 }}
                >
                  <ArrowUpDown size={12} strokeWidth={2.4} aria-hidden />
                </span>
              </>
            )}
          </div>
        );
      })}
      {guide.x && <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-fuchsia-400/90" />}
      {guide.y && <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-fuchsia-400/90" />}
    </div>
  );
}

const iconBtn =
  'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-cream outline-none ring-gold-400/60 transition focus-visible:ring-2 active:bg-ink-800 disabled:opacity-40';

/** Toolbar shown under the preview while moving things around. */
const stepBtn =
  'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-ink-700 bg-ink-850 text-cream outline-none ring-gold-400/60 transition focus-visible:ring-2 active:bg-ink-800';

/** A small `-  icon Label  +` control for one axis. */
function Stepper({ icon, label, value, onMinus, onPlus }) {
  return (
    <div className="flex items-center gap-1">
      <button type="button" className={stepBtn} aria-label={`${label} smaller`} onClick={onMinus}>
        <Minus size={16} />
      </button>
      <div className="flex min-w-[5.5rem] flex-col items-center leading-tight">
        <span className="flex items-center gap-1 text-[11px] font-semibold text-gold-200">
          {icon}
          {label}
        </span>
        <span className="text-[11px] tabular-nums text-mute">{value}%</span>
      </div>
      <button type="button" className={stepBtn} aria-label={`${label} bigger`} onClick={onPlus}>
        <Plus size={16} />
      </button>
    </div>
  );
}

export function EditBar({ selected, canReset, anyMoved, onScale, onStretch, onReset, onResetAll, onDone }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-ink-800 bg-ink-900 px-3 py-2 sm:gap-2">
      <div className="min-w-0 flex-1 leading-tight">
        {selected ? (
          <>
            <div className="truncate text-sm font-semibold text-gold-200">{selected.label}</div>
            <div className="truncate text-[11px] text-mute">Drag to move · corner dot scales · side dots stretch</div>
          </>
        ) : (
          <>
            <div className="truncate text-sm font-semibold">Move &amp; resize</div>
            <div className="truncate text-[11px] text-mute">Tap anything on the poster</div>
          </>
        )}
      </div>
      <button type="button" className={iconBtn} aria-label="Make smaller" disabled={!selected} onClick={() => onScale(1 / 1.1)}>
        <Minus size={18} />
      </button>
      <button type="button" className={iconBtn} aria-label="Make bigger" disabled={!selected} onClick={() => onScale(1.1)}>
        <Plus size={18} />
      </button>
      <button
        type="button"
        className={cx(iconBtn, 'sm:w-auto sm:gap-1.5 sm:px-3 sm:text-xs sm:font-medium')}
        aria-label={selected ? 'Put this item back' : 'Put everything back'}
        disabled={selected ? !canReset : !anyMoved}
        onClick={selected ? onReset : onResetAll}
      >
        <RotateCcw size={16} />
        <span className="hidden sm:inline">{selected ? 'Reset' : 'Reset all'}</span>
      </button>
      <button
        type="button"
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gold-400 px-3.5 text-sm font-semibold text-ink-950 outline-none ring-gold-200 transition focus-visible:ring-2 active:bg-gold-500"
        onClick={onDone}
      >
        <Check size={18} strokeWidth={2.6} />
        Done
      </button>
      {selected && (
        <div className="order-last flex w-full items-center justify-center gap-4 pt-1 sm:gap-6">
          <Stepper icon={<ArrowLeftRight size={12} aria-hidden />} label="Width" value={Math.round(selected.sx * 100)} onMinus={() => onStretch('sx', 1 / 1.08)} onPlus={() => onStretch('sx', 1.08)} />
          <Stepper icon={<ArrowUpDown size={12} aria-hidden />} label="Height" value={Math.round(selected.sy * 100)} onMinus={() => onStretch('sy', 1 / 1.08)} onPlus={() => onStretch('sy', 1.08)} />
        </div>
      )}
    </div>
  );
}
