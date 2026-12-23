// Dev-only: ?sheet=1&size=story&w=300&only=id1,id2&langs=en,te,hi&nophoto=1
// Draws every template side by side so design regressions are easy to spot.
import { useEffect, useRef, useState } from 'react';
import { TEMPLATES } from '../lib/templates.js';
import { SIZE_MAP, makeDefaultConfig } from '../lib/constants.js';
import { renderFlyer } from '../lib/draw/render.js';
import { ensureFonts } from '../lib/exporter.js';
import { VERSES } from '../lib/verses.data.js';
import { labelsFor } from '../lib/bible.js';

export default function ContactSheet() {
  const q = new URLSearchParams(location.search);
  const size = SIZE_MAP[q.get('size') || 'story'];
  const w = Number(q.get('w') || 300);
  const only = q.get('only')?.split(',');
  const langs = (q.get('langs') || 'en,te').split(',');
  const [ready, setReady] = useState(false);
  const base = makeDefaultConfig();
  base.langs = { en: langs.includes('en'), te: langs.includes('te'), hi: langs.includes('hi') };
  if (q.get('nophoto')) base.showPhoto = false;
  if (q.get('frame')) base.frame = q.get('frame');
  base.sizeId = size.id;
  const v = VERSES.find((x) => x.id === q.get('v'));
  if (v) {
    base.reference = v.id;
    base.texts = { en: v.en, te: v.te, hi: v.hi };
    base.labels = labelsFor(v);
  }
  if (q.get('church')) base.church = q.get('church');
  if (q.get('name')) base.name = q.get('name');
  useEffect(() => {
    Promise.all(TEMPLATES.map((t) => ensureFonts({ ...base, templateId: t.id }))).then(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: 14, background: '#111', minHeight: '100vh' }}>
      {TEMPLATES.filter((t) => !only || only.includes(t.id)).map((t) => (
        <Sheet key={t.id} t={t} cfg={{ ...base, templateId: t.id, greeting: t.greeting || base.greeting }} size={size} w={w} ready={ready} />
      ))}
    </div>
  );
}

function Sheet({ t, cfg, size, w, ready }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ready) return;
    const c = ref.current;
    const pv = w / size.w;
    c.width = w * 2;
    c.height = Math.round(size.h * pv) * 2;
    const ctx = c.getContext('2d');
    ctx.setTransform(pv * 2, 0, 0, pv * 2, 0, 0);
    renderFlyer(ctx, cfg, {}, size.w, size.h);
  }, [ready, cfg, size, w]);
  return (
    <div style={{ color: '#ccc', font: '12px sans-serif' }}>
      <canvas ref={ref} style={{ width: w, display: 'block' }} />
      {t.name}
    </div>
  );
}
