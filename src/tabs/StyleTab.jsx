import { FONT_OPTIONS, FONT_LABELS, BG_STYLES, LAYOUTS } from '../lib/constants.js';
import { SYSTEM_FONTS } from '../lib/draw/text.js';
import { TEMPLATE_MAP, TEMPLATES } from '../lib/templates.js';
import { resolvePalette, resolveFonts } from '../lib/draw/render.js';
import { Section, Switch, Segmented, Slider, ColorField, Btn, cx } from '../components/ui.jsx';
import PicturePicker from '../components/PicturePicker.jsx';
import { RotateCcw, Move } from 'lucide-react';

const SAMPLE = { en: 'Grace & Truth', te: 'కృప సత్యము', hi: 'कृपा सत्य', heading: 'Ps. Samuel Raj' };
const GROUPS = [
  { key: 'en', label: 'English text', note: 'Used for English words, numbers and punctuation everywhere on the poster, including inside Telugu and Hindi lines.' },
  { key: 'te', label: 'Telugu text (తెలుగు)', note: 'Draws Telugu letters only. Device fonts (Gautami, Nirmala UI, Potti Sreeramulu) show only where installed; otherwise Noto Sans Telugu is used.' },
  { key: 'hi', label: 'Hindi text (हिन्दी)', note: 'Draws Devanagari letters only.' },
  { key: 'heading', label: 'Headings, name & church' },
];

export default function StyleTab({ cfg, update, art, onPickArt, onRemoveArt, movedCount = 0, onResetLayout, onStartEdit }) {
  const tpl = TEMPLATE_MAP[cfg.templateId] || TEMPLATES[0];
  const pal = resolvePalette(tpl, cfg.colors);
  const fonts = resolveFonts(tpl, cfg.fonts);
  const setColor = (k, v) => update((c) => ({ colors: { ...c.colors, [k]: v } }));
  const anyColor = Object.values(cfg.colors).some(Boolean);
  const anyFont = Object.values(cfg.fonts).some(Boolean);
  const isPoster = !!tpl.poster;
  const setArt = (patch) => update((c) => ({ artAdj: { ...c.artAdj, ...patch } }));

  return (
    <div className="space-y-6 p-4">
      <Section title="Move & resize" hint="Drag the photo, verse, name or any item right on the poster, and make it bigger or smaller.">
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="primary" icon={Move} onClick={onStartEdit}>
            Arrange on poster
          </Btn>
          <Btn variant="subtle" icon={RotateCcw} onClick={onResetLayout} disabled={!movedCount}>
            {movedCount ? `Reset layout (${movedCount})` : 'Reset layout'}
          </Btn>
        </div>
      </Section>

      {isPoster && (
        <Section title="Artwork picture" hint="The big picture on this poster. Use any photo or devotional artwork from your gallery - or keep the built-in scene.">
          <Switch checked={cfg.showArt} onChange={(v) => update({ showArt: v })} label="Show artwork" />
          {cfg.showArt && (
            <>
              <PicturePicker image={art} onPick={onPickArt} onRemove={onRemoveArt} chooseLabel="Choose picture" removeLabel="Use built-in scene" ariaLabel="Choose an artwork picture from your gallery" />
              {art && (
                <>
                  <Slider label="Zoom" value={cfg.artAdj.zoom} min={1} max={3} step={0.01} onChange={(v) => setArt({ zoom: v })} format={(v) => `${v.toFixed(2)}×`} />
                  <Slider label="Move left / right" value={cfg.artAdj.x} min={-100} max={100} onChange={(v) => setArt({ x: v })} format={(v) => (v > 0 ? `→ ${v}` : v < 0 ? `← ${-v}` : 'centre')} />
                  <Slider label="Move up / down" value={cfg.artAdj.y} min={-100} max={100} onChange={(v) => setArt({ y: v })} format={(v) => (v > 0 ? `↓ ${v}` : v < 0 ? `↑ ${-v}` : 'centre')} />
                </>
              )}
              <Slider label="Darken picture" value={cfg.artDim} min={0} max={0.8} step={0.01} onChange={(v) => update({ artDim: v })} format={(v) => `${Math.round(v * 100)}%`} hint="Helps white text stand out on bright pictures." />
            </>
          )}
        </Section>
      )}

      <Section title="Background">
        {!isPoster && <Segmented value={cfg.bgStyle} onChange={(v) => update({ bgStyle: v })} options={BG_STYLES} />}
        <Switch checked={cfg.motifs} onChange={(v) => update({ motifs: v })} label="Background motifs" sub={isPoster ? 'Swooshes, panels, sparkles…' : 'Lotus, rays, mandala, wheat, feathers…'} />
        <Switch checked={cfg.ornaments} onChange={(v) => update({ ornaments: v })} label="Border & corner flourishes" sub={isPoster ? 'Frames and wavy edges' : 'Kolam, zari and filigree ornaments'} />
      </Section>

      <Section
        title="Colours"
        right={
          anyColor && (
            <button type="button" className="flex min-h-11 items-center gap-1 px-1 text-xs font-medium text-gold-300" onClick={() => update({ colors: { bg1: null, bg2: null, accent: null, text: null } })}>
              <RotateCcw size={14} /> Reset all
            </button>
          )
        }
      >
        <div className="grid gap-2">
          <ColorField label="Background (edges)" value={pal.bg1} custom={!!cfg.colors.bg1} onChange={(v) => setColor('bg1', v)} onReset={() => setColor('bg1', null)} />
          <ColorField label="Background (middle)" value={pal.bg2} custom={!!cfg.colors.bg2} onChange={(v) => setColor('bg2', v)} onReset={() => setColor('bg2', null)} />
          <ColorField label="Gold / accent" value={pal.accent} custom={!!cfg.colors.accent} onChange={(v) => setColor('accent', v)} onReset={() => setColor('accent', null)} />
          <ColorField label="Text" value={pal.text} custom={!!cfg.colors.text} onChange={(v) => setColor('text', v)} onReset={() => setColor('text', null)} />
        </div>
      </Section>

      <Section title="Shine & colour">
        <Slider label="Shine & sparkle" value={cfg.shine ?? 0} min={0} max={1} step={0.05} onChange={(v) => update({ shine: v })} format={(v) => `${Math.round(v * 100)}%`} hint="Glints, light blooms and a glossy sweep, a soft glow on the verse text, and a gleam on badges, tags and cards." />
        <Slider label="Colour boost" value={cfg.vivid ?? 0} min={0} max={1} step={0.05} onChange={(v) => update({ vivid: v })} format={(v) => `${Math.round(v * 100)}%`} hint="Makes the style's own colours richer and brighter (poster styles also get a saturation lift). Colours you pick yourself stay exactly as chosen." />
      </Section>

      <Section
        title="Fonts"
        right={
          anyFont && (
            <button type="button" className="flex min-h-11 items-center gap-1 px-1 text-xs font-medium text-gold-300" onClick={() => update({ fonts: { en: null, te: null, hi: null, heading: null } })}>
              <RotateCcw size={14} /> Reset
            </button>
          )
        }
      >
        <div className="space-y-3.5">
          {GROUPS.map((g) => (
            <div key={g.key}>
              <div className="mb-1.5 text-xs font-medium text-mute">{g.label}</div>
              {g.note && <p className="mb-1.5 text-[11px] leading-snug text-mute/80">{g.note}</p>}
              <div className={cx('grid grid-cols-2 gap-2', FONT_OPTIONS[g.key].length > 8 && 'panel-scroll max-h-[21rem] overflow-y-auto rounded-xl pr-1')}>
                {FONT_OPTIONS[g.key].map((f) => {
                  const active = fonts[g.key] === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={active}
                      title={FONT_LABELS[f] || f}
                      onClick={() => update((c) => ({ fonts: { ...c.fonts, [g.key]: f } }))}
                      className={cx(
                        'flex min-h-[4.25rem] flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2 text-left outline-none ring-gold-400/60 transition focus-visible:ring-2',
                        active ? 'border-gold-400 bg-gold-400/15 text-gold-100' : 'border-ink-700 bg-ink-850 text-cream active:bg-ink-800',
                      )}
                    >
                      <span className="w-full truncate text-xl leading-snug" style={{ fontFamily: SYSTEM_FONTS[f] ? `"${f}", "${SYSTEM_FONTS[f]}", serif` : `"${f}", serif` }}>
                        {SAMPLE[g.key]}
                      </span>
                      <span className={cx('text-[11px] font-medium leading-none', active ? 'text-gold-300' : 'text-mute')}>
                        {FONT_LABELS[f] || f}
                        {SYSTEM_FONTS[f] && <span className="ml-1 opacity-70">· device font</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Layout">
        <Slider label="Verse text size" value={cfg.verseScale} min={0.6} max={1.1} step={0.01} onChange={(v) => update({ verseScale: v })} format={(v) => `${Math.round(v * 100)}%`} hint="100% = the largest size that fits neatly." />
        {!isPoster && (
          <>
            <Segmented value={cfg.layoutMode} onChange={(v) => update({ layoutMode: v })} options={LAYOUTS.map((l) => (l.id === 'side' ? { ...l, label: 'Photo left' } : l))} />
            <p className="text-xs text-mute">The verse always takes the middle of the poster. The photo, name, church and date sit together in the footer: beside each other (Auto / Photo left) or centred one under another (Centred).</p>
          </>
        )}
      </Section>

      <Btn
        variant="ghost"
        icon={RotateCcw}
        className="w-full"
        onClick={() =>
          update({ colors: { bg1: null, bg2: null, accent: null, text: null }, fonts: { en: null, te: null, hi: null, heading: null }, bgStyle: 'template', verseScale: 1, layoutMode: 'auto', ornaments: true, motifs: true })
        }
      >
        Reset style to template
      </Btn>
    </div>
  );
}
