// "Vibe & Genre" poster templates - each one borrows the look of a genre: neon synthwave, 70s retro,
// cinematic film, pop-art comic, boho arches and a Bible-journal notebook page. Same engine as posters.js (draw/poster.js);
// the genre-specific bits are headline effects (fx.glow, text strokes), scenes and the base/border hooks.

import { rrPath, rgba, rng, lighten, darken } from './draw/util.js';
import { crossPath } from './draw/ornaments.js';
import { paintTexture } from './draw/textures.js';
import { paintGrain, paintHalftone } from './draw/textures.js';
import { vfill } from './posters.js';
import { centered } from './styleKit.js';

const noop = () => {};
const kOf = (ctx) => ctx.getTransform().a || 1;

function vignette(ctx, W, H, alpha) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/* ------------------------------------------------------------------ layouts */

/* ------------------------------------------------------------------ boho helpers */

/** Arch (semicircle on a straight-sided body) as the current path. */
function archPath(ctx, cx, top, bottom, R) {
  ctx.beginPath();
  ctx.moveTo(cx - R, bottom);
  ctx.lineTo(cx - R, top + R);
  ctx.arc(cx, top + R, R, Math.PI, 0);
  ctx.lineTo(cx + R, bottom);
  ctx.closePath();
}

/** A dried pampas stalk: a curved stem with feathery seed ticks along the top. */
function stalk(ctx, x, y, h, lean, color, r) {
  const px = x + lean * 0.12;
  const py = y - h * 0.55;
  const tx = x + lean;
  const ty = y - h;
  const at = (t) => {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return [a * x + b * px + c * tx, a * y + b * py + c * ty];
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, h * 0.015);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(px, py, tx, ty);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.4, h * 0.0085);
  for (let i = 0; i < 22; i++) {
    const t = 0.5 + (0.5 * i) / 21;
    const [bx, by] = at(t);
    const len = h * (0.085 - 0.05 * (i / 21)) * (0.8 + r() * 0.4);
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + s * len * 0.8, by - len * 0.7);
      ctx.stroke();
    });
  }
  ctx.restore();
}

/** Rainbow arches with a cross in the doorway and pampas grass in front. */
function bohoArches(ctx, W, H, plan) {
  const u = Math.min(W, H);
  const cls = plan.cls;
  const geo = cls === 'tall'
    ? { cx: W * 0.5, top: H * 0.045, bottom: H * 0.405, R: W * 0.44 }
    : cls === 'wide'
      ? { cx: W * 0.2, top: H * 0.07, bottom: H * 0.93, R: W * 0.155 }
      : { cx: W * 0.5, top: H * 0.02, bottom: H * 0.325, R: W * 0.3 };
  const { cx, top, bottom, R } = geo;
  const k = ctx.getTransform().a || 1;
  const cols = ['#c8714a', '#dc9468', '#ecbb92', '#f7dcc0', '#f4c77e'];
  const step = R * 0.17;
  cols.forEach((c, i) => {
    ctx.save();
    ctx.shadowColor = 'rgba(90,40,15,0.28)';
    ctx.shadowBlur = u * 0.02 * k;
    ctx.shadowOffsetY = u * 0.006 * k;
    archPath(ctx, cx, top + i * step, bottom, R - i * step);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.restore();
  });
  const Ri = R - 4 * step;
  // size the cross to the doorway so it never spills below the arches (short square layout)
  const innerTop = top + 4 * step;
  const ch = Math.min(Ri * 1.15, (bottom - innerTop) * 0.5);
  ctx.fillStyle = '#fff5e6';
  crossPath(ctx, cx, Math.min(innerTop + Ri * 0.95, bottom - ch * 0.62), ch);
  ctx.fill();
  const r = rng(12);
  const rootY = bottom;
  const h0 = cls === 'wide' ? H * 0.5 : cls === 'tall' ? H * 0.2 : H * 0.23;
  [-1, 1].forEach((side) => {
    const rx = cx + side * R * 0.82;
    [[0, 1, 0.55, '#f3dfbd'], [0.07, 0.8, 0.9, '#e6c797'], [-0.06, 0.66, 0.35, '#fbeed6']].forEach(([dx, hs, ln, col]) => {
      stalk(ctx, rx + side * dx * R, rootY, h0 * hs, side * R * 0.2 * ln, col, r);
    });
  });
}

/** A ruled notebook page: margin rule, binder holes, faint paper tooth. */
function notebookPage(ctx, W, H, plan) {
  const u = Math.min(W, H);
  paintTexture(ctx, 'paper', W, H, plan.res, { a: '#fbf6e9', age: 0.06, fiber: 0.035, seed: 31 });
  ctx.save();
  ctx.strokeStyle = 'rgba(96,150,206,0.36)';
  ctx.lineWidth = Math.max(1.2, u * 0.0016);
  for (let y = u * 0.12; y < H; y += u * 0.046) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(214,84,84,0.5)';
  ctx.lineWidth = Math.max(1.5, u * 0.0026);
  ctx.beginPath();
  ctx.moveTo(u * 0.1, 0);
  ctx.lineTo(u * 0.1, H);
  ctx.stroke();
  const k = ctx.getTransform().a || 1;
  [0.2, 0.5, 0.8].forEach((fy) => {
    const x = u * 0.04;
    const y = H * fy;
    const rad = u * 0.017;
    ctx.fillStyle = '#7d705a';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = rad * 0.7 * k;
    ctx.shadowOffsetY = rad * 0.35 * k;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.rect(x - rad * 2, y - rad * 2, rad * 4, rad * 4);
    ctx.arc(x, y, rad, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
  });
  ctx.restore();
}

/* ------------------------------------------------------------------ layouts */

/** Boho: arches on top (or at left), centred (or flush-left) text beneath. */
function bohoLayout(g) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      tag: { ...box(0.1, 0.418, 0.8, 0.037), style: 'plain', align: 'center', italic: true, color: 'head' },
      date: { ...box(0.2, 0.458, 0.6, 0.028), style: 'text', align: 'center', color: 'accent' },
      logo: circ(0.9, 0.05, 0.08),
      verse: { ...box(0.08, 0.5, 0.84, 0.255), align: 'center' },
      person: { shape: 'circle', ...circ(0.2, 0.875, 0.17) },
      name: { ...box(0.34, 0.838, 0.58, 0.04), align: 'left' },
      church: { ...box(0.34, 0.88, 0.58, 0.033), align: 'left', maxLines: 1 },
      contact: { ...box(0.34, 0.919, 0.58, 0.027), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      tag: { ...box(0.42, 0.09, 0.5, 0.075), style: 'plain', align: 'left', italic: true, color: 'head' },
      date: { ...box(0.42, 0.17, 0.5, 0.05), style: 'text', align: 'left', color: 'accent' },
      logo: circ(0.94, 0.1, 0.08),
      verse: { ...box(0.42, 0.26, 0.53, 0.4), align: 'left' },
      person: { shape: 'circle', ...circ(0.46, 0.835, 0.17) },
      name: { ...box(0.55, 0.765, 0.4, 0.07), align: 'left' },
      church: { ...box(0.55, 0.835, 0.4, 0.055), align: 'left', maxLines: 1 },
      contact: { ...box(0.55, 0.895, 0.4, 0.045), align: 'left', icons: true },
    };
  }
  return {
    tag: { ...box(0.1, 0.338, 0.8, 0.05), style: 'plain', align: 'center', italic: true, color: 'head' },
    date: { ...box(0.2, 0.393, 0.6, 0.035), style: 'text', align: 'center', color: 'accent' },
    logo: circ(0.9, 0.08, 0.1),
    verse: { ...box(0.08, 0.44, 0.84, 0.3), align: 'center' },
    person: { shape: 'circle', ...circ(0.15, 0.857, 0.17) },
    name: { ...box(0.28, 0.775, 0.64, 0.06), align: 'left' },
    church: { ...box(0.28, 0.838, 0.64, 0.05), align: 'left', maxLines: 1 },
    contact: { ...box(0.28, 0.893, 0.64, 0.04), align: 'left', icons: true },
  };
}

/** Journal page: a taped polaroid, a sticky note for the verse, handwriting below. */
function journalLayout(g) {
  const { box, circ } = g;
  const polaroid = (rect, tape) => ({ ...rect, style: 'paper', fill: '#ffffff', fill2: '#f6f2e8', radius: 0.01, under: true, tape });
  const sticky = (rect) => ({
    ...rect,
    style: 'paper',
    fill: '#fff1a6',
    fill2: '#ffe78a',
    radius: 0.01,
    rot: 0.008,
    tape: [{ ax: 0.16, ay: 0.01, len: 0.2, rot: -0.5, color: '#f29bb8' }, { ax: 0.85, ay: 0.02, len: 0.2, rot: 0.45, color: '#f2c14e' }],
  });
  if (g.tall) {
    return {
      panels: [polaroid(box(0.1, 0.115, 0.8, 0.29), [{ ax: 0.5, ay: 0, len: 0.3, rot: 0.06, color: '#7fd1c7' }]), sticky(box(0.08, 0.44, 0.84, 0.3))],
      art: { shape: 'rect', ...box(0.12, 0.135, 0.76, 0.205) },
      tag: { ...box(0.14, 0.04, 0.7, 0.05), style: 'plain', align: 'left', color: 'head' },
      date: { ...box(0.12, 0.347, 0.76, 0.04), style: 'text', align: 'center', color: 'head' },
      logo: circ(0.88, 0.07, 0.09),
      verse: { ...box(0.11, 0.455, 0.78, 0.27), align: 'center' },
      person: { shape: 'circle', ...circ(0.2, 0.87, 0.17) },
      name: { ...box(0.34, 0.825, 0.58, 0.05), align: 'left' },
      church: { ...box(0.34, 0.876, 0.58, 0.038), align: 'left', maxLines: 1 },
      contact: { ...box(0.34, 0.917, 0.58, 0.03), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      panels: [polaroid(box(0.05, 0.12, 0.25, 0.64), [{ ax: 0.5, ay: 0, len: 0.4, rot: 0.06, color: '#7fd1c7' }]), sticky(box(0.33, 0.12, 0.62, 0.56))],
      art: { shape: 'rect', ...box(0.062, 0.14, 0.226, 0.46) },
      tag: { ...box(0.33, 0.02, 0.5, 0.08), style: 'plain', align: 'left', color: 'head' },
      date: { ...box(0.062, 0.62, 0.226, 0.07), style: 'text', align: 'center', color: 'head' },
      logo: circ(0.95, 0.06, 0.07),
      verse: { ...box(0.36, 0.15, 0.56, 0.5), align: 'center' },
      person: { shape: 'circle', ...circ(0.4, 0.855, 0.18) },
      name: { ...box(0.5, 0.77, 0.44, 0.07), align: 'left' },
      church: { ...box(0.5, 0.84, 0.44, 0.055), align: 'left', maxLines: 1 },
      contact: { ...box(0.5, 0.9, 0.44, 0.045), align: 'left', icons: true },
    };
  }
  return {
    panels: [polaroid(box(0.06, 0.115, 0.38, 0.44), [{ ax: 0.5, ay: 0, len: 0.42, rot: 0.06, color: '#7fd1c7' }]), sticky(box(0.47, 0.115, 0.47, 0.44))],
    art: { shape: 'rect', ...box(0.075, 0.13, 0.35, 0.33) },
    tag: { ...box(0.12, 0.028, 0.7, 0.07), style: 'plain', align: 'left', color: 'head' },
    date: { ...box(0.075, 0.468, 0.35, 0.06), style: 'text', align: 'center', color: 'head' },
    logo: circ(0.9, 0.06, 0.08),
    verse: { ...box(0.5, 0.14, 0.41, 0.4), align: 'center' },
    person: { shape: 'circle', ...circ(0.15, 0.79, 0.17) },
    name: { ...box(0.28, 0.72, 0.64, 0.06), align: 'left' },
    church: { ...box(0.28, 0.782, 0.64, 0.05), align: 'left', maxLines: 1 },
    contact: { ...box(0.28, 0.84, 0.64, 0.04), align: 'left', icons: true },
  };
}

/** Film frame: subtitle-style tag and date on the letterbox bars, the verse in the sky. */
function cinemaLayout(g) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      art: { shape: 'full', shade: [0.3, 0.02, 0.62] },
      tag: { ...box(0.07, 0.014, 0.58, 0.04), style: 'plain', align: 'left', color: 'head' },
      date: { ...box(0.6, 0.014, 0.33, 0.04), style: 'text', align: 'right', color: 'head' },
      logo: circ(0.89, 0.12, 0.09),
      verse: { ...box(0.07, 0.15, 0.86, 0.37), align: 'center' },
      person: { shape: 'circle', ...circ(0.16, 0.85, 0.17) },
      name: { ...box(0.3, 0.805, 0.65, 0.045), align: 'left' },
      church: { ...box(0.3, 0.852, 0.65, 0.035), align: 'left', maxLines: 1 },
      contact: { ...box(0.3, 0.893, 0.65, 0.028), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'full', shade: [0.3, 0.02, 0.6] },
      tag: { ...box(0.05, 0.015, 0.5, 0.055), style: 'plain', align: 'left', color: 'head' },
      date: { ...box(0.6, 0.015, 0.35, 0.055), style: 'text', align: 'right', color: 'head' },
      logo: circ(0.935, 0.2, 0.09),
      verse: { ...box(0.05, 0.16, 0.5, 0.46), align: 'left' },
      person: { shape: 'circle', ...circ(0.09, 0.8, 0.19) },
      name: { ...box(0.17, 0.725, 0.36, 0.07), align: 'left' },
      church: { ...box(0.17, 0.795, 0.36, 0.055), align: 'left', maxLines: 1 },
      contact: { ...box(0.17, 0.856, 0.36, 0.045), align: 'left', icons: true },
    };
  }
  return {
    art: { shape: 'full', shade: [0.3, 0.02, 0.6] },
    tag: { ...box(0.06, 0.012, 0.58, 0.05), style: 'plain', align: 'left', color: 'head' },
    date: { ...box(0.6, 0.012, 0.34, 0.05), style: 'text', align: 'right', color: 'head' },
    logo: circ(0.9, 0.15, 0.1),
    verse: { ...box(0.07, 0.13, 0.86, 0.34), align: 'center' },
    person: { shape: 'circle', ...circ(0.14, 0.84, 0.19) },
    name: { ...box(0.27, 0.765, 0.68, 0.06), align: 'left' },
    church: { ...box(0.27, 0.826, 0.68, 0.045), align: 'left', maxLines: 1 },
    contact: { ...box(0.27, 0.876, 0.68, 0.038), align: 'left', icons: true },
  };
}

/** Comic page: picture panel, a white speech panel for the verse, the preacher on the yellow. */
function popLayout(g) {
  const { box, circ } = g;
  const chipTag = { panel: { style: 'comic', fill: '#ffffff' } };
  const chipDate = { panel: { style: 'comic', fill: '#ef2b2d' } };
  if (g.tall) {
    return {
      art: { shape: 'rect', ...box(0.06, 0.125, 0.88, 0.26) },
      panels: [{ ...box(0.05, 0.42, 0.9, 0.32) }, { ...box(0.05, 0.775, 0.9, 0.17), fill: '#fff6c9' }],
      tag: { ...box(0.06, 0.04, 0.58, 0.05), style: 'panelpill', color: 'tagText', ...chipTag },
      date: { ...box(0.74, 0.03, 0.2, 0.075), style: 'panel', ...chipDate },
      logo: circ(0.9, 0.42, 0.09),
      verse: { ...box(0.09, 0.435, 0.82, 0.29), align: 'center' },
      person: { shape: 'circle', ...circ(0.2, 0.86, 0.2) },
      name: { ...box(0.36, 0.8, 0.57, 0.05), align: 'left' },
      church: { ...box(0.36, 0.852, 0.57, 0.04), align: 'left', maxLines: 1 },
      contact: { ...box(0.36, 0.896, 0.57, 0.032), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'rect', ...box(0.04, 0.08, 0.32, 0.84) },
      panels: [{ ...box(0.4, 0.28, 0.56, 0.4) }, { ...box(0.4, 0.72, 0.56, 0.22), fill: '#fff6c9' }],
      tag: { ...box(0.4, 0.07, 0.34, 0.1), style: 'panelpill', color: 'tagText', ...chipTag },
      date: { ...box(0.82, 0.05, 0.14, 0.2), style: 'panel', ...chipDate },
      logo: circ(0.94, 0.9, 0.09),
      verse: { ...box(0.43, 0.3, 0.5, 0.36), align: 'center' },
      person: { shape: 'circle', ...circ(0.47, 0.83, 0.17) },
      name: { ...box(0.54, 0.75, 0.4, 0.065), align: 'left' },
      church: { ...box(0.54, 0.815, 0.4, 0.055), align: 'left', maxLines: 1 },
      contact: { ...box(0.54, 0.875, 0.4, 0.045), align: 'left', icons: true },
    };
  }
  return {
    art: { shape: 'rect', ...box(0.06, 0.17, 0.88, 0.26) },
    panels: [{ ...box(0.05, 0.46, 0.9, 0.26) }, { ...box(0.05, 0.75, 0.9, 0.21), fill: '#fff6c9' }],
    tag: { ...box(0.06, 0.035, 0.56, 0.075), style: 'panelpill', color: 'tagText', ...chipTag },
    date: { ...box(0.76, 0.02, 0.18, 0.115), style: 'panel', ...chipDate },
    logo: circ(0.9, 0.46, 0.1),
    verse: { ...box(0.09, 0.47, 0.82, 0.24), align: 'center' },
    person: { shape: 'circle', ...circ(0.16, 0.855, 0.17) },
    name: { ...box(0.28, 0.775, 0.64, 0.06), align: 'left' },
    church: { ...box(0.28, 0.835, 0.64, 0.05), align: 'left', maxLines: 1 },
    contact: { ...box(0.28, 0.89, 0.64, 0.04), align: 'left', icons: true },
  };
}

/* ------------------------------------------------------------------ the templates */

export const VIBE_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Neon Worship (synthwave, glowing lettering) */
  {
    id: 'vibe-neon',
    greeting: 'Worship Night',
    name: 'Neon Worship',
    sub: 'Synthwave Glow',
    group: 'vibe',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#07031a', bg2: '#1b0a47', bg3: '#2a0f64', accent: '#27e6ff', accent2: '#ff4fa3',
      text: '#ffffff', sub: '#d3dcff', emph: '#ff8cc6', ref: '#27e6ff', head: '#27e6ff',
      tag: '#27e6ff', tagText: '#27e6ff', badge: '#150a3a', badgeText: '#ffffff', badgeRing: '#27e6ff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#27e6ff',
    },
    fonts: { en: 'Righteous', te: 'Noto Sans Telugu', hi: 'Noto Sans Devanagari', heading: 'Righteous' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'neon',
      cap: 0.108,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      fx: { glow: { color: '#27e6ff', emph: '#ff4fa3', blur: 0.3 } },
      art: { ring: [{ color: '#27e6ff', w: 0.006, e: 0 }] },
      person: { border: '#27e6ff', borderW: 0.007, gold: false },
      layout: (g) => centered(g, {
        art: 'rounded',
        tag: 'plain',
        date: 'text',
        tagColor: 'head',
        dateColor: 'accent2',
        nameColor: 'nameColor',
        artRect: { tall: [0.1, 0.09, 0.8, 0.21], square: [0.2, 0.1, 0.6, 0.24], wide: [0.04, 0.1, 0.32, 0.8] },
      }),
    },
    base(ctx, W, H) {
      vfill(ctx, W, H, [[0, '#06021a'], [0.55, '#150838'], [1, '#07031a']]);
      const g = ctx.createRadialGradient(W / 2, H * 0.78, 0, W / 2, H * 0.78, Math.max(W, H) * 0.55);
      g.addColorStop(0, 'rgba(255,79,163,0.28)');
      g.addColorStop(1, 'rgba(255,79,163,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      const k = kOf(ctx);
      ctx.save();
      ctx.lineJoin = 'round';
      const a = u * 0.026;
      ctx.shadowColor = '#27e6ff';
      ctx.shadowBlur = u * 0.018 * k;
      ctx.strokeStyle = '#27e6ff';
      ctx.lineWidth = u * 0.005;
      rrPath(ctx, a, a, W - a * 2, H - a * 2, u * 0.03);
      ctx.stroke();
      ctx.shadowColor = '#ff4fa3';
      ctx.strokeStyle = '#ff4fa3';
      ctx.lineWidth = u * 0.0026;
      const b = u * 0.04;
      rrPath(ctx, b, b, W - b * 2, H - b * 2, u * 0.022);
      ctx.stroke();
      ctx.restore();
    },
  },

  /* 2 ───────────────────────────────────────────── Retro 70s (sunburst arch, chunky type, stripes) */
  {
    id: 'vibe-retro',
    greeting: 'Good Vibes',
    name: 'Retro 70s',
    sub: 'Sunburst & Stripes',
    group: 'vibe',
    dark: false,
    frame: 'arch',
    divider: 'diamond',
    pal: {
      bg1: '#f6e7c8', bg2: '#f9edd3', bg3: '#fff6e0', accent: '#d2481f', accent2: '#f2a33a',
      text: '#4a1e0c', sub: '#6a2f14', emph: '#d2481f', ref: '#b8421d', head: '#b8421d',
      tag: '#b8421d', tagText: '#b8421d', badge: '#d2481f', badgeText: '#fff3d6', badgeRing: '#f5b43a',
      barText: '#4a1e0c', nameColor: '#4a1e0c', roleColor: '#b8421d',
    },
    fonts: { en: 'Abril Fatface', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Righteous' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'retro',
      cap: 0.108,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      art: { ring: [{ color: '#4a1e0c', w: 0.007, e: 0 }] },
      person: { border: '#4a1e0c', borderW: 0.008, gold: false },
      layout: (g) => {
        const L = centered(g, {
          art: 'arch',
          tag: 'plain',
          date: 'circle',
          tagColor: 'head',
          nameColor: 'nameColor',
          artRect: { tall: [0.27, 0.095, 0.46, 0.215], square: [0.36, 0.1, 0.28, 0.28], wide: [0.06, 0.1, 0.3, 0.8] },
        });
        if (g.wide) L.verse = { ...L.verse, w: L.verse.w * 0.94 }; // clear the striped frame
        return L;
      },
    },
    base(ctx, W, H) {
      vfill(ctx, W, H, [[0, '#f9edd3'], [1, '#f1dcb2']]);
      paintGrain(ctx, W, H, 0.08, 'multiply');
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      ctx.save();
      const bands = ['#d2481f', '#f2a33a', '#4a1e0c'];
      const w = u * 0.011;
      bands.forEach((c, i) => {
        const inset = u * 0.03 + i * (w + u * 0.004);
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        rrPath(ctx, inset, inset, W - inset * 2, H - inset * 2, u * 0.04);
        ctx.stroke();
      });
      ctx.restore();
    },
  },

  /* 4 ───────────────────────────────────────────── Cinematic (letterbox, teal & orange, film grain) */
  {
    id: 'vibe-cinema',
    greeting: 'A Story of Grace',
    name: 'Cinematic',
    sub: 'Letterbox Film',
    group: 'vibe',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#050505', bg2: '#0d3a4a', bg3: '#5a2410', accent: '#ffc15e', accent2: '#6fe0f0',
      text: '#f6f1e8', sub: '#d2dade', emph: '#f3b25c', ref: '#58d0e0', head: '#f3b25c',
      tag: '#f3b25c', tagText: '#f3b25c', badge: '#000000', badgeText: '#f3b25c', badgeRing: '#f3b25c',
      barText: '#f6f1e8', nameColor: '#ffffff', roleColor: '#f3b25c',
    },
    fonts: { en: 'Bebas Neue', te: 'Noto Sans Telugu', hi: 'Noto Sans Devanagari', heading: 'Bebas Neue' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'cinema',
      upper: true,
      cap: 0.108,
      ranks: [1, 0.56, 0.52],
      emphGradient: false,
      fx: { shadow: true, shadowColor: 'rgba(0,0,0,0.7)' },
      person: { border: '#f3b25c', borderW: 0.006, gold: false },
      layout: cinemaLayout,
    },
    base(ctx, W, H) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H) {
      vignette(ctx, W, H, 0.3);
      paintGrain(ctx, W, H, 0.12, 'overlay');
    },
    border(ctx, W, H, p, u, plan) {
      const bar = plan.cls === 'wide' ? H * 0.085 : plan.cls === 'tall' ? H * 0.058 : H * 0.07;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, bar);
      ctx.fillRect(0, H - bar, W, bar);
    },
  },

  /* 6 ───────────────────────────────────────────── Pop Art Comic (halftone dots, hard shadows, black ink) */
  {
    id: 'vibe-popart',
    greeting: 'WOW! Good News',
    name: 'Pop Art Comic',
    sub: 'Halftone & Ink',
    group: 'vibe',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#ffd60a', bg2: '#ffd60a', bg3: '#ffe55c', accent: '#ef2b2d', accent2: '#1f55e6',
      text: '#111111', sub: '#1d1d1d', emph: '#ef2b2d', ref: '#1f55e6', head: '#111111',
      tag: '#ffffff', tagText: '#111111', badge: '#ef2b2d', badgeText: '#ffffff', badgeRing: '#111111',
      barText: '#111111', nameColor: '#111111', roleColor: '#c71f22',
    },
    fonts: { en: 'Permanent Marker', te: 'Noto Sans Telugu', hi: 'Rozha One', heading: 'Bebas Neue' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'pop',
      cap: 0.104,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      panel: { style: 'comic', fill: '#ffffff', radius: 0.02 },
      art: { ring: [{ color: '#111111', w: 0.011, e: 0 }] },
      person: { border: '#111111', borderW: 0.011, gold: false },
      layout: popLayout,
    },
    base(ctx, W, H, p, plan) {
      const u = Math.min(W, H);
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(0, 0, W, H);
      paintHalftone(ctx, W, H, plan.res, { color: '#ef2b2d', step: Math.round(u * 0.03), max: 0.82, from: [0, 1], reach: 1.05 });
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      ctx.save();
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = u * 0.016;
      ctx.strokeRect(u * 0.008, u * 0.008, W - u * 0.016, H - u * 0.016);
      ctx.restore();
    },
  },

  /* 5 ───────────────────────────────────────────── Boho Arches (terracotta rainbow arches, pampas grass) */
  {
    id: 'vibe-boho',
    greeting: 'Grace Upon Grace',
    name: 'Boho Arches',
    sub: 'Terracotta & Pampas',
    group: 'vibe',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#f3e6d3', bg2: '#efdcc3', bg3: '#f8eedf', accent: '#b5532f', accent2: '#c8714a',
      text: '#4a2f22', sub: '#6a4a38', emph: '#b5532f', ref: '#b5532f', head: '#a4482a',
      tag: '#a4482a', tagText: '#a4482a', badge: '#c8714a', badgeText: '#fff3e2', badgeRing: '#f7dcc0',
      barText: '#4a2f22', nameColor: '#4a2f22', roleColor: '#b5532f',
    },
    fonts: { en: 'Cormorant Garamond', te: 'Tiro Telugu', hi: 'Noto Serif Devanagari', heading: 'Caveat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      cap: 0.105,
      ranks: [1, 0.6, 0.54],
      emphGradient: false,
      person: { border: '#c8714a', borderW: 0.008, gold: false },
      layout: bohoLayout,
    },
    base(ctx, W, H) {
      vfill(ctx, W, H, [[0, '#f6eadb'], [1, '#eedbc1']]);
      paintGrain(ctx, W, H, 0.07, 'multiply');
    },
    motif(ctx, W, H, p, plan) {
      bohoArches(ctx, W, H, plan);
    },
    border: noop,
  },

  /* 6 ───────────────────────────────────────────── Bible Journal (ruled page, taped photo, sticky note) */
  {
    id: 'vibe-journal',
    greeting: "Today's Verse",
    name: 'Bible Journal',
    sub: 'Notes & Washi Tape',
    group: 'vibe',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#fbf6e9', bg2: '#f4ecd8', bg3: '#fffaf0', accent: '#ef6f6c', accent2: '#7fd1c7',
      text: '#233a5e', sub: '#3b5278', emph: '#233a5e', ref: '#b04a3c', head: '#2b4a8b',
      tag: '#2b4a8b', tagText: '#2b4a8b', badge: '#ef6f6c', badgeText: '#ffffff',
      barText: '#233a5e', nameColor: '#233a5e', roleColor: '#b04a3c',
    },
    fonts: { en: 'Caveat', te: 'Mandali', hi: 'Hind', heading: 'Caveat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'meadow',
      cap: 0.1,
      ranks: [1, 0.62, 0.55],
      emphGradient: false,
      fx: { hl: 'rgba(255,105,170,0.5)' },
      art: {},
      person: { border: '#ffffff', borderW: 0.012, gold: false },
      layout: journalLayout,
    },
    base(ctx, W, H, p, plan) {
      notebookPage(ctx, W, H, plan);
    },
    motif: noop,
    border: noop,
  },
];
