import { useEffect, useRef } from 'react';
import { ImagePlus, Camera, Trash2, RotateCcw } from 'lucide-react';
import { FRAMES } from '../lib/constants.js';
import { TEMPLATE_MAP } from '../lib/templates.js';
import { drawCover, normShape } from '../lib/draw/frame.js';
import { Section, Switch, Btn, Slider, Field, TextInput, cx } from '../components/ui.jsx';

function FrameIcon({ id }) {
  const common = { fill: 'currentColor', fillOpacity: 0.2, stroke: 'currentColor', strokeWidth: 2.2 };
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden>
      {id === 'circle' && <circle cx="20" cy="20" r="14" {...common} />}
      {id === 'arch' && <path d="M9 34V19a11 11 0 0 1 22 0v15z" {...common} />}
      {id === 'rounded' && <rect x="8" y="6" width="24" height="28" rx="6" {...common} />}
      {id === 'rect' && <rect x="8" y="7" width="24" height="26" rx="1.5" {...common} />}
    </svg>
  );
}

function PhotoThumb({ photo }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    if (photo) drawCover(ctx, photo, 0, 0, c.width, c.height, 1, 0, 20);
  }, [photo]);
  return (
    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-ink-600 bg-ink-800">
      {photo ? <canvas ref={ref} width="128" height="128" className="h-full w-full" /> : <ImagePlus size={22} className="text-ink-500" />}
    </div>
  );
}

export default function PersonTab({ cfg, update, photo, onPickFile, onRemovePhoto }) {
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const activeFrame = normShape(cfg.frame || TEMPLATE_MAP[cfg.templateId]?.frame || 'circle');
  const adj = cfg.photoAdj;
  const setAdj = (patch) => update((c) => ({ photoAdj: { ...c.photoAdj, ...patch } }));
  const pick = (e) => {
    onPickFile(e.target.files?.[0]);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 p-4">
      <Switch checked={cfg.showPhoto} onChange={(v) => update({ showPhoto: v })} label="Show person photo" sub="A stylish placeholder is used until you add one" />

      {cfg.showPhoto && (
        <>
          <Section title="Photo">
            <div className="flex items-center gap-3 rounded-xl bg-ink-850 p-3">
              <PhotoThumb photo={photo} />
              <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
                <Btn variant="primary" icon={ImagePlus} onClick={() => galleryRef.current?.click()}>
                  Gallery
                </Btn>
                <Btn variant="subtle" icon={Camera} onClick={() => cameraRef.current?.click()}>
                  Camera
                </Btn>
                {photo && (
                  <Btn variant="ghost" icon={Trash2} className="col-span-2 !min-h-10 text-red-300" onClick={onRemovePhoto}>
                    Remove photo
                  </Btn>
                )}
              </div>
            </div>
            <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={pick} aria-label="Choose a photo from your gallery" />
            <input ref={cameraRef} type="file" accept="image/*" capture="user" className="hidden" onChange={pick} aria-label="Take a photo with the camera" />
          </Section>

          <Section title="Frame">
            <div className="grid grid-cols-4 gap-2">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={activeFrame === f.id}
                  onClick={() => update({ frame: f.id })}
                  className={cx(
                    'flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl border text-xs font-medium outline-none ring-gold-400/60 transition focus-visible:ring-2',
                    activeFrame === f.id ? 'border-gold-400 bg-gold-400/15 text-gold-200' : 'border-ink-700 bg-ink-850 text-mute',
                  )}
                >
                  <FrameIcon id={f.id} />
                  {f.label}
                </button>
              ))}
            </div>
            <Switch checked={cfg.goldBorder} onChange={(v) => update({ goldBorder: v })} label="Photo border" sub="One clean solid line around the photo" />
          </Section>

          <Section
            title="Position your face"
            right={
              <button type="button" className="flex min-h-11 items-center gap-1 px-1 text-xs font-medium text-gold-300" onClick={() => setAdj({ zoom: 1, x: 0, y: 0 })}>
                <RotateCcw size={14} /> Reset
              </button>
            }
          >
            <Slider label="Zoom" value={adj.zoom} min={1} max={3} step={0.01} onChange={(v) => setAdj({ zoom: v })} format={(v) => `${v.toFixed(2)}×`} />
            <Slider label="Move left / right" value={adj.x} min={-100} max={100} onChange={(v) => setAdj({ x: v })} format={(v) => (v > 0 ? `→ ${v}` : v < 0 ? `← ${-v}` : 'centre')} />
            <Slider label="Move up / down" value={adj.y} min={-100} max={100} onChange={(v) => setAdj({ y: v })} format={(v) => (v > 0 ? `↓ ${v}` : v < 0 ? `↑ ${-v}` : 'centre')} />
          </Section>
        </>
      )}

      <Section title="Name & role">
        <Switch checked={cfg.showName} onChange={(v) => update({ showName: v })} label="Show person name" />
        {cfg.showName && (
          <>
            <Field label="Name">
              <TextInput indic value={cfg.name} onChange={(e) => update({ name: e.target.value })} placeholder="Ps. Samuel Raj" maxLength={60} />
            </Field>
            <Switch checked={cfg.showRole} onChange={(v) => update({ showRole: v })} label="Show role / title" />
            {cfg.showRole && (
              <Field label="Role / title">
                <TextInput indic value={cfg.role} onChange={(e) => update({ role: e.target.value })} placeholder="Evangelist" maxLength={60} />
              </Field>
            )}
          </>
        )}
      </Section>
    </div>
  );
}
