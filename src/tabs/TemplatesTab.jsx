import { useState } from 'react';
import { Save, Trash2, Download, RotateCcw, FolderOpen } from 'lucide-react';
import { TEMPLATES } from '../lib/templates.js';
import { SIZE_MAP, mergeConfig } from '../lib/constants.js';
import FlyerThumb from '../components/FlyerThumb.jsx';
import { Section, Btn, TextInput, cx } from '../components/ui.jsx';

const GROUPS = [
  { id: 'glass', title: 'Glass styles', hint: 'Frosted-glass cards floating over glowing artwork - aurora, sunrise, dove, stained glass and more.' },
  { id: 'depth', title: 'Structural & depth', hint: 'Layers with real dimension - cut paper, faceted crystal, a stepped shadow box, 3D block lettering and bento tiles.' },
  { id: 'material', title: 'Material & surface', hint: 'Tactile finishes - parchment, chalkboard, carved wood, gold foil, stamped leather and an engraved stone tablet.' },
  { id: 'vibe', title: 'Vibe & genre', hint: 'Borrow a genre look - neon synthwave, retro 70s, cinematic film, pop-art comic, boho arches and a Bible-journal page.' },
  { id: 'poster', title: 'Poster styles', hint: 'Big headline, picture, date badge and footer - like the posts churches share on WhatsApp.' },
  { id: 'classic', title: 'Classic South Indian', hint: 'Ornamental themes: kolam, temple gold, lotus, peacock. Previews show your own verse, photo and details.' },
];

export default function TemplatesTab({ cfg, assets, size, fontTick, saved, onSelect, onSave, onLoad, onDelete, onReset }) {
  const [name, setName] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6 p-4">
      {GROUPS.map((grp) => (
      <Section key={grp.id} title={grp.title} hint={grp.hint}>
        <div className="grid grid-cols-3 gap-2.5">
          {TEMPLATES.filter((t) => t.group === grp.id).map((t, i) => {
            const active = cfg.templateId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelect(t.id)}
                aria-pressed={active}
                aria-label={`${t.name} template`}
                className={cx(
                  'flex flex-col rounded-xl border p-1.5 text-left outline-none ring-gold-400/60 transition focus-visible:ring-2 active:scale-[0.98]',
                  active ? 'border-gold-400 bg-gold-400/10' : 'border-ink-700 bg-ink-850',
                )}
              >
                <div className="flex h-[136px] items-center justify-center overflow-hidden rounded-lg bg-ink-950/70">
                  <FlyerThumb cfg={{ ...cfg, templateId: t.id, colors: { bg1: null, bg2: null, accent: null, text: null }, fonts: { en: null, te: null, hi: null, heading: null }, bgStyle: 'template', adjust: {} }} assets={assets} size={size} fontTick={fontTick} delay={i * 40} />
                </div>
                <span className="mt-1.5 text-[11px] font-semibold leading-tight text-cream">{t.name}</span>
                <span className="text-[10px] leading-tight text-mute">{t.sub}</span>
              </button>
            );
          })}
        </div>
      </Section>
      ))}

      <Section
        title="Save as Template"
        hint="Saves size, colours, fonts, frame shape, church name, language toggles and background. Your photo, verse and name are not saved."
      >
        <div className="flex gap-2">
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Template name (optional)"
            maxLength={40}
            aria-label="Template name"
          />
          <Btn
            icon={Save}
            className="shrink-0"
            onClick={() => {
              onSave(name.trim());
              setName('');
            }}
          >
            Save
          </Btn>
        </div>
      </Section>

      <Section title={`My Templates${saved.length ? ` (${saved.length})` : ''}`}>
        {saved.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-ink-600 p-4 text-sm text-mute">
            <FolderOpen size={22} className="shrink-0 text-ink-500" />
            Nothing saved yet. Style a poster you like, then tap Save.
          </div>
        ) : (
          <ul className="space-y-2">
            {saved.map((t, i) => {
              const sz = SIZE_MAP[t.design.sizeId] || size;
              const tplName = TEMPLATES.find((x) => x.id === t.design.templateId)?.name || 'Custom';
              return (
                <li key={t.id} className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-850 p-2.5">
                  <div className="flex h-[92px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-950/70">
                    <FlyerThumb cfg={mergeConfig(cfg, t.design)} assets={assets} size={sz} fontTick={fontTick} delay={i * 40} longSide={200} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{t.name}</div>
                    <div className="truncate text-xs text-mute">
                      {tplName} · {sz.short} {sz.ratio}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Btn variant="subtle" icon={Download} className="flex-1 !min-h-11 px-3" onClick={() => onLoad(t)} aria-label={`Load ${t.name}`}>
                        Load
                      </Btn>
                      {confirmId === t.id ? (
                        <Btn
                          variant="danger"
                          className="px-3"
                          onClick={() => {
                            onDelete(t.id);
                            setConfirmId(null);
                          }}
                        >
                          Delete?
                        </Btn>
                      ) : (
                        <Btn variant="outlineDanger" className="w-11 px-0" aria-label={`Delete ${t.name}`} onClick={() => setConfirmId(t.id)}>
                          <Trash2 size={18} />
                        </Btn>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <div className="pb-2">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <Btn
              variant="danger"
              className="flex-1"
              onClick={() => {
                onReset();
                setConfirmReset(false);
              }}
            >
              Yes, reset everything
            </Btn>
            <Btn variant="subtle" onClick={() => setConfirmReset(false)}>
              Cancel
            </Btn>
          </div>
        ) : (
          <Btn variant="ghost" icon={RotateCcw} className="w-full" onClick={() => setConfirmReset(true)}>
            Start over with the default poster
          </Btn>
        )}
      </div>
    </div>
  );
}
