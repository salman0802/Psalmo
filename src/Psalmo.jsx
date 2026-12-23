// Psalmo - Bible verse flyer & social media poster generator for South Indian Christian users.
// English / Telugu / Hindi, mobile-first, exports crisp 1080p PNGs from an HTML5 canvas.
//
//   <Psalmo />  is fully self-contained: all artwork is vector code (no external images).

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LayoutTemplate, BookOpen, UserRound, CalendarDays, Palette, Download, Share2, Loader2, CircleCheck, CircleAlert, Move } from 'lucide-react';

import { SIZES, SIZE_MAP, GREETING_PRESETS, makeDefaultConfig, mergeConfig, pickDesign } from './lib/constants.js';
import { TEMPLATE_MAP } from './lib/templates.js';
import { renderFlyer, fontRequests } from './lib/draw/render.js';
import { clearMeasureCache } from './lib/draw/text.js';
import { clamp } from './lib/draw/util.js';
import { ensureFonts, exportBlob, downloadBlob, shareBlob, canShareFiles, fileNameFor, loadPhoto } from './lib/exporter.js';
import { loadDraft, saveDraft, clearDraft, loadTemplates, saveTemplates } from './lib/storage.js';

import TemplatesTab from './tabs/TemplatesTab.jsx';
import VerseTab from './tabs/VerseTab.jsx';
import PersonTab from './tabs/PersonTab.jsx';
import DetailsTab from './tabs/DetailsTab.jsx';
import StyleTab from './tabs/StyleTab.jsx';
import { Btn, cx } from './components/ui.jsx';
import { EditOverlay, EditBar } from './components/EditOverlay.jsx';
import { withElementAdjust, withoutElementAdjust, countAdjusted, scalesOf } from './lib/draw/adjust.js';

const TABS = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'verse', label: 'Verse', icon: BookOpen },
  { id: 'person', label: 'Person', icon: UserRound },
  { id: 'details', label: 'Details', icon: CalendarDays },
  { id: 'style', label: 'Style', icon: Palette },
];

const NO_COLORS = { bg1: null, bg2: null, accent: null, text: null };
const NO_FONTS = { en: null, te: null, hi: null, heading: null };

/* ------------------------------------------------------------------ small hooks */

function useMedia(query) {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

function useViewportHeight() {
  const [h, setH] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 800));
  useEffect(() => {
    const on = () => setH(window.innerHeight);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return h;
}

/* ------------------------------------------------------------------ live preview */

function Stage({ cfg, assets, size, fontTick, editing, onStartEdit, onStopEdit, selected, onSelect, onAdjust, onResetOne, onResetAll }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [elements, setElements] = useState([]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // fit the poster inside the stage without ever overflowing
  const pad = 12;
  const scale = Math.max(0, Math.min((box.w - pad * 2) / size.w, (box.h - pad * 2) / size.h));
  const cw = Math.max(1, Math.floor(size.w * scale));
  const ch = Math.max(1, Math.floor(size.h * scale));
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
  const pv = clamp((cw * dpr) / size.w, 0.25, 1);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || box.w === 0) return undefined;
    const raf = requestAnimationFrame(() => {
      const w = Math.round(size.w * pv);
      const h = Math.round(size.h * pv);
      if (c.width !== w) c.width = w;
      if (c.height !== h) c.height = h;
      const ctx = c.getContext('2d');
      ctx.setTransform(pv, 0, 0, pv, 0, 0);
      ctx.clearRect(0, 0, size.w, size.h);
      try {
        const plan = renderFlyer(ctx, cfg, assets, size.w, size.h);
        if (editing) setElements(plan.elements || []);
      } catch (e) {
        console.error('render failed', e);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [cfg, assets, size, pv, fontTick, box.w, editing]);

  const sel = editing ? elements.find((e) => e.key === selected) || null : null;
  const table = cfg.adjust?.[`${size.w}x${size.h}`] || {};
  const adjustOf = (key) => ({ dx: table[key]?.dx || 0, dy: table[key]?.dy || 0, ...scalesOf(table[key]) });

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div ref={wrapRef} className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(233,185,73,0.10),transparent_65%)]" />
        <div className="relative" style={{ width: cw, height: ch }}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Live poster preview"
            style={{ width: cw, height: ch }}
            className="block rounded-md shadow-[0_18px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/10"
          />
          {editing && <EditOverlay elements={elements} size={size} k={cw / size.w} selected={selected} onSelect={onSelect} onAdjust={onAdjust} adjustOf={adjustOf} />}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={onStartEdit}
            aria-label="Move and resize items on the poster"
            className="absolute right-2 top-2 z-20 flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-ink-900/85 px-3.5 text-xs font-semibold text-cream shadow-lg outline-none ring-gold-400/60 backdrop-blur transition focus-visible:ring-2 active:bg-ink-800"
          >
            <Move size={16} className="text-gold-300" />
            Move
          </button>
        )}
      </div>
      {editing && (
        <EditBar
          selected={sel}
          canReset={!!(sel && table[sel.key])}
          anyMoved={Object.keys(table).length > 0}
          onScale={(f) => sel && onAdjust(sel.key, { mul: f })}
          onStretch={(axis, f) => sel && onAdjust(sel.key, { [axis]: adjustOf(sel.key)[axis] * f })}
          onReset={() => sel && onResetOne(sel.key)}
          onResetAll={onResetAll}
          onDone={onStopEdit}
        />
      )}
    </div>
  );
}

function AspectIcon({ w, h, active }) {
  const k = 16 / Math.max(w, h);
  return (
    <span
      className={cx('shrink-0 rounded-[3px] border-2', active ? 'border-gold-400 bg-gold-400/25' : 'border-ink-500')}
      style={{ width: Math.max(8, w * k), height: Math.max(8, h * k) }}
    />
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7ae" />
          <stop offset="0.55" stopColor="#e9b949" />
          <stop offset="1" stopColor="#a8761f" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="#2a1535" />
      <path d="M17 7h6v9h9v6h-9v11h-6V22H8v-6h9z" fill="url(#lg)" />
      <path d="M31 6l1.1 2.9L35 10l-2.9 1.1L31 14l-1.1-2.9L27 10l2.9-1.1z" fill="#fbe7ae" />
    </svg>
  );
}

/* ------------------------------------------------------------------ app */

/** Drafts / saved templates may name a style that has since been retired: fall back to the default one. */
function withKnownStyle(c) {
  if (TEMPLATE_MAP[c.templateId]) return c;
  return { ...c, templateId: makeDefaultConfig().templateId, adjust: {}, colors: { ...NO_COLORS }, fonts: { ...NO_FONTS }, bgStyle: 'template' };
}

export default function Psalmo() {
  const [cfg, setCfg] = useState(() => withKnownStyle(mergeConfig(makeDefaultConfig(), loadDraft())));
  const [photo, setPhoto] = useState(null);
  const [art, setArt] = useState(null);
  const [logo, setLogo] = useState(null);
  const [tab, setTab] = useState('templates');
  const [sheet, setSheet] = useState('half'); // 'peek' | 'half' | 'full'
  const [dragPx, setDragPx] = useState(null);
  const [saved, setSaved] = useState(() => loadTemplates());
  const [fontTick, setFontTick] = useState(0);
  const [busy, setBusy] = useState(null); // 'download' | 'share' | null
  const [toast, setToast] = useState(null);
  const [shareOk] = useState(() => canShareFiles());
  const [editing, setEditing] = useState(false);
  const [selKey, setSelKey] = useState(null);

  const isDesktop = useMedia('(min-width: 1024px)');
  const vh = useViewportHeight();
  const size = SIZE_MAP[cfg.sizeId] || SIZES[0];
  const assets = useMemo(() => ({ photo, art, logo }), [photo, art, logo]);

  const update = useCallback((patch) => {
    setCfg((c) => ({ ...c, ...(typeof patch === 'function' ? patch(c) : patch) }));
  }, []);

  const flash = useCallback((msg, kind = 'ok') => {
    setToast({ msg, kind, id: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  /* fonts: load what the poster needs, then repaint */
  const fontKey = JSON.stringify(fontRequests(cfg));
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      ensureFonts(cfg).then(() => alive && setFontTick((n) => n + 1));
    }, 120);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontKey]);
  useEffect(() => {
    if (!document.fonts?.addEventListener) return undefined;
    const on = () => {
      clearMeasureCache();
      setFontTick((n) => n + 1);
    };
    document.fonts.addEventListener('loadingdone', on);
    return () => document.fonts.removeEventListener('loadingdone', on);
  }, []);

  /* autosave the working draft (never the photo) */
  useEffect(() => {
    const t = setTimeout(() => saveDraft(cfg), 400);
    return () => clearTimeout(t);
  }, [cfg]);

  /* dev helper for poking at the app from the console */
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  useEffect(() => {
    if (import.meta.env.DEV) {
      window.__psalmo = {
        update,
        getCfg: () => cfgRef.current,
        setTab,
        setSheet,
        exportInfo: async () => {
          const blob = await exportBlob(cfgRef.current, assetsRef.current, SIZE_MAP[cfgRef.current.sizeId]);
          const bmp = await createImageBitmap(blob);
          return { bytes: blob.size, w: bmp.width, h: bmp.height, type: blob.type };
        },
      };
    }
  }, [update]);

  /* ---------------- actions ---------------- */

  const onSelectTemplate = (id) =>
    update((c) => {
      const patch = { templateId: id, colors: { ...NO_COLORS }, fonts: { ...NO_FONTS }, bgStyle: 'template', adjust: {} };
      // poster templates carry their own tag line ("Today's Promise"); only swap it if the user hasn't typed their own
      if (GREETING_PRESETS.includes(c.greeting)) patch.greeting = TEMPLATE_MAP[id]?.greeting || 'Good Morning';
      return patch;
    });

  const onPickFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('Please choose an image file', 'error');
      return;
    }
    try {
      const c = await loadPhoto(file);
      setPhoto(c);
      update({ showPhoto: true, photoAdj: { zoom: 1, x: 0, y: c.height > c.width * 1.1 ? 30 : 0 } });
      flash('Photo added - fine-tune it with the sliders');
    } catch {
      flash("Couldn't read that image. Try a JPG or PNG.", 'error');
    }
  };

  const onPickArt = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('Please choose an image file', 'error');
      return;
    }
    try {
      setArt(await loadPhoto(file, 2000));
      update({ showArt: true, artAdj: { zoom: 1, x: 0, y: 0 } });
      flash('Picture added');
    } catch {
      flash("Couldn't read that image. Try a JPG or PNG.", 'error');
    }
  };

  const onPickLogo = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('Please choose an image file', 'error');
      return;
    }
    try {
      setLogo(await loadPhoto(file, 600));
      update({ showLogo: true });
      flash('Logo added');
    } catch {
      flash("Couldn't read that image. Try a JPG or PNG.", 'error');
    }
  };

  const onSaveTemplate = (name) => {
    const entry = {
      id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
      name: name || `My design ${saved.length + 1}`,
      createdAt: Date.now(),
      design: pickDesign(cfg),
    };
    const next = [entry, ...saved];
    if (saveTemplates(next)) {
      setSaved(next);
      flash(`Saved "${entry.name}"`);
    } else flash("Couldn't save - browser storage is full or blocked", 'error');
  };

  const onLoadTemplate = (t) => {
    update((c) => withKnownStyle(mergeConfig(c, t.design)));
    setSelKey(null);
    flash(`Loaded "${t.name}"`);
  };

  const onDeleteTemplate = (id) => {
    const next = saved.filter((t) => t.id !== id);
    saveTemplates(next);
    setSaved(next);
  };

  /* ---------------- move / resize ---------------- */

  const adjustItem = useCallback(
    (key, patch) => update((c) => {
      const sz = SIZE_MAP[c.sizeId] || SIZES[0];
      return { adjust: withElementAdjust(c.adjust, sz.w, sz.h, key, patch) };
    }),
    [update],
  );
  const resetItem = (key) => update((c) => ({ adjust: withoutElementAdjust(c.adjust, size.w, size.h, key) }));
  const resetLayout = () => {
    update((c) => {
      const next = { ...(c.adjust || {}) };
      delete next[`${size.w}x${size.h}`];
      return { adjust: next };
    });
    setSelKey(null);
  };
  const startEdit = () => {
    setEditing(true);
    setSelKey(null);
    if (!isDesktop) setSheet('peek'); // give the poster the whole screen while arranging it
  };
  const stopEdit = () => {
    setEditing(false);
    setSelKey(null);
    if (!isDesktop) setSheet((s) => (s === 'peek' ? 'half' : s));
  };

  // keyboard: arrows nudge, +/- resize, Esc finishes
  useEffect(() => {
    if (!editing) return undefined;
    const on = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') {
        setEditing(false);
        setSelKey(null);
        return;
      }
      if (!selKey) return;
      const step = e.shiftKey ? 0.01 : 0.002;
      const stored = (cfgRef.current.adjust?.[`${size.w}x${size.h}`] || {})[selKey] || {};
      const cur = { dx: stored.dx || 0, dy: stored.dy || 0, ...scalesOf(stored) };
      // Alt + arrows stretch: left / right change the width, up / down the height
      const m = e.altKey
        ? { ArrowLeft: { sx: cur.sx / 1.03 }, ArrowRight: { sx: cur.sx * 1.03 }, ArrowUp: { sy: cur.sy * 1.03 }, ArrowDown: { sy: cur.sy / 1.03 } }[e.key]
        : {
            ArrowLeft: { dx: cur.dx - step },
            ArrowRight: { dx: cur.dx + step },
            ArrowUp: { dy: cur.dy - step },
            ArrowDown: { dy: cur.dy + step },
            '+': { mul: 1.05 },
            '=': { mul: 1.05 },
            '-': { mul: 1 / 1.05 },
          }[e.key];
      if (m) {
        e.preventDefault();
        adjustItem(selKey, m);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        update((c) => ({ adjust: withoutElementAdjust(c.adjust, size.w, size.h, selKey) }));
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [editing, selKey, size.w, size.h, adjustItem, update]);

  // a different poster size has different items - drop the selection
  useEffect(() => {
    setSelKey(null);
  }, [cfg.sizeId, cfg.templateId]);

  const onReset = () => {
    clearDraft();
    setPhoto(null);
    setArt(null);
    setLogo(null);
    setCfg(makeDefaultConfig());
    flash('Back to the default poster');
  };

  const runExport = async (kind) => {
    if (busy) return;
    setBusy(kind);
    try {
      const blob = await exportBlob(cfg, assets, size);
      const name = fileNameFor(cfg, size);
      if (kind === 'download') {
        downloadBlob(blob, name);
        flash(`Saved ${size.w}×${size.h} PNG`);
      } else {
        const r = await shareBlob(blob, name, cfg.labels?.en || 'Bible verse poster');
        if (r === 'downloaded') flash("Sharing isn't available here - downloaded instead");
        else if (r === 'shared') flash('Shared!');
      }
    } catch (e) {
      console.error(e);
      flash('Something went wrong creating the image', 'error');
    } finally {
      setBusy(null);
    }
  };

  /* ---------------- bottom sheet ---------------- */

  const TAB_BAR = 60;
  const HANDLE = 30;
  const fullPx = Math.round(vh * 0.74) - TAB_BAR - HANDLE;
  const halfPx = Math.round(clamp(vh * 0.32, 210, 320));
  const snapPx = { peek: 0, half: halfPx, full: fullPx };
  const contentPx = dragPx ?? snapPx[sheet];
  const sheetOpen = isDesktop || contentPx > 40;

  const drag = useRef(null);
  const onHandleDown = (e) => {
    drag.current = { y: e.clientY, h: snapPx[sheet], moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onHandleMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dy = d.y - e.clientY;
    if (Math.abs(dy) > 6) d.moved = true;
    if (d.moved) setDragPx(clamp(d.h + dy, 0, fullPx));
  };
  const onHandleUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      setSheet((s) => (s === 'peek' ? 'half' : s === 'half' ? 'peek' : 'half'));
    } else if (dragPx != null) {
      const opts = Object.entries(snapPx);
      const best = opts.reduce((a, b) => (Math.abs(b[1] - dragPx) < Math.abs(a[1] - dragPx) ? b : a));
      setSheet(best[0]);
    }
    setDragPx(null);
  };

  const onTab = (id) => {
    setTab(id);
    if (!isDesktop && sheet === 'peek') setSheet('half');
  };

  /* ---------------- render ---------------- */

  const tabProps = { cfg, update };
  const body = {
    templates: (
      <TemplatesTab
        cfg={cfg}
        assets={assets}
        size={size}
        fontTick={fontTick}
        saved={saved}
        onSelect={onSelectTemplate}
        onSave={onSaveTemplate}
        onLoad={onLoadTemplate}
        onDelete={onDeleteTemplate}
        onReset={onReset}
      />
    ),
    verse: <VerseTab {...tabProps} />,
    person: <PersonTab {...tabProps} photo={photo} onPickFile={onPickFile} onRemovePhoto={() => setPhoto(null)} />,
    details: <DetailsTab {...tabProps} logo={logo} onPickLogo={onPickLogo} onRemoveLogo={() => setLogo(null)} />,
    style: <StyleTab {...tabProps} art={art} onPickArt={onPickArt} onRemoveArt={() => setArt(null)} movedCount={countAdjusted(cfg.adjust, size.w, size.h)} onResetLayout={resetLayout} onStartEdit={startEdit} />,
  }[tab];

  const tplName = TEMPLATE_MAP[cfg.templateId]?.name;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ink-950 font-ui text-cream">
      {/* top bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-ink-800 bg-ink-900 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-[17px] font-semibold tracking-tight">
              <span className="text-gold-300">Psalm</span>o
            </h1>
            <p className="truncate text-[11px] text-mute">
              <span className="indic !leading-none text-gold-400">కీర్తన</span> · Bible verse posters
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {shareOk && (
            <Btn variant="subtle" className="w-11 px-0" aria-label="Share poster" onClick={() => runExport('share')} disabled={!!busy}>
              {busy === 'share' ? <Loader2 size={20} className="animate-spin" /> : <Share2 size={20} />}
            </Btn>
          )}
          <Btn icon={busy === 'download' ? Loader2 : Download} onClick={() => runExport('download')} disabled={!!busy} aria-label="Download PNG">
            <span>Download</span>
          </Btn>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* preview column */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-3 pb-0.5 pt-2" role="radiogroup" aria-label="Poster size">
            {SIZES.map((s) => {
              const active = s.id === cfg.sizeId;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={`${s.label} - ${s.w}×${s.h}`}
                  onClick={() => update({ sizeId: s.id })}
                  className={cx(
                    'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-2 outline-none ring-gold-400/60 transition focus-visible:ring-2 lg:max-w-40',
                    active ? 'border-gold-400 bg-gold-400/10' : 'border-ink-700 bg-ink-850 active:bg-ink-800',
                  )}
                >
                  <AspectIcon w={s.w} h={s.h} active={active} />
                  <span className="text-left leading-tight">
                    <span className={cx('block text-xs font-semibold', active ? 'text-gold-200' : 'text-cream')}>{s.short}</span>
                    <span className="block text-[10px] text-mute">{s.ratio}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <Stage
            cfg={cfg}
            assets={assets}
            size={size}
            fontTick={fontTick}
            editing={editing}
            onStartEdit={startEdit}
            onStopEdit={stopEdit}
            selected={selKey}
            onSelect={setSelKey}
            onAdjust={adjustItem}
            onResetOne={resetItem}
            onResetAll={resetLayout}
          />

          <div className="hidden shrink-0 items-center justify-center gap-3 pb-4 lg:flex">
            <Btn icon={busy === 'download' ? Loader2 : Download} onClick={() => runExport('download')} disabled={!!busy} className="px-6">
              Download PNG
            </Btn>
            <Btn variant="subtle" icon={busy === 'share' ? Loader2 : Share2} onClick={() => runExport('share')} disabled={!!busy} className="px-6">
              Share
            </Btn>
            <span className="text-xs text-mute">
              {size.w}×{size.h}px · {tplName}
            </span>
          </div>
        </main>

        {/* control sheet (mobile) / side panel (desktop) */}
        <aside
          className={cx(
            'relative flex shrink-0 flex-col border-t border-ink-700 bg-ink-900 shadow-[0_-14px_40px_rgba(0,0,0,0.55)]',
            'rounded-t-3xl lg:h-auto lg:w-[460px] lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none',
            dragPx == null && 'transition-[height] duration-200 ease-out',
          )}
          style={isDesktop ? undefined : { height: HANDLE + TAB_BAR + contentPx }}
        >
          <div
            className="flex h-[30px] shrink-0 cursor-grab touch-none select-none items-center justify-center lg:hidden"
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            onPointerCancel={onHandleUp}
            role="button"
            aria-label={sheet === 'peek' ? 'Open controls' : 'Collapse controls to see more of the poster'}
          >
            <span className="h-1.5 w-12 rounded-full bg-ink-500" />
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="panel-scroll min-h-0 flex-1 overflow-y-auto">
            {sheetOpen && body}
          </div>

          <nav
            role="tablist"
            aria-label="Editor sections"
            className="order-last grid h-[60px] shrink-0 grid-cols-5 border-t border-ink-800 bg-ink-900 pb-[env(safe-area-inset-bottom)] box-content lg:order-first lg:h-16 lg:border-b lg:border-t-0 lg:pb-0"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`panel-${id}`}
                  onClick={() => onTab(id)}
                  className={cx(
                    'relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium outline-none transition focus-visible:bg-ink-800',
                    active ? 'text-gold-300' : 'text-mute active:text-cream',
                  )}
                >
                  <span className={cx('absolute left-1/2 top-0 h-0.5 w-8 -translate-x-1/2 rounded-full transition lg:top-auto lg:bottom-0', active ? 'bg-gold-400' : 'bg-transparent')} />
                  <Icon size={22} strokeWidth={active ? 2.3 : 1.9} />
                  {label}
                </button>
              );
            })}
          </nav>
        </aside>
      </div>

      {toast && (
        <div
          key={toast.id}
          role="status"
          className={cx(
            'toast-in fixed left-1/2 top-16 z-50 flex w-max max-w-[92vw] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-2xl',
            toast.kind === 'error' ? 'bg-red-600 text-white' : 'bg-cream text-ink-950',
          )}
        >
          {toast.kind === 'error' ? <CircleAlert size={18} /> : <CircleCheck size={18} className="text-emerald-600" />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
