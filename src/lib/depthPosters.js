// "Structural & Depth" poster templates - the layout itself has dimension: stacked paper layers,
// faceted crystal, a stepped shadow box, extruded 3D lettering, a bento grid of tiles.
// Same engine as posters.js (see draw/poster.js); extra pieces used here:
//   layout().panels   solid cards { x,y,w,h, style, fill, fill2, radius, under, tex }   (draw/panels.js)
//   tag / date style  'panel' | 'panelpill' (solid card behind the text; override with spec.panel)
//   poster.fx.extrude 3D lettering on the headline

import { rng, mix, lighten, darken, glow } from './draw/util.js';
import { vfill } from './posters.js';
import { centered, cardsLayout, isoCube } from './styleKit.js';

const noop = () => {};

/* ------------------------------------------------------------------ layouts */

/** Bento grid: header, verse, picture, preacher, details and date - each its own rounded tile. */
function bentoLayout(g) {
  const { box, circ } = g;
  const T = { navy: '#1d3557', navy2: '#14294a', sun: '#e9c46a', coral: '#e76f51', teal: '#2a9d8f', amber: '#f4a261' };
  if (g.tall) {
    return {
      panels: [
        { ...box(0.05, 0.04, 0.9, 0.09), fill: T.sun },
        { ...box(0.05, 0.15, 0.9, 0.46), fill: T.navy, fill2: T.navy2 },
        { ...box(0.05, 0.75, 0.66, 0.19), fill: T.teal },
        { ...box(0.73, 0.75, 0.22, 0.19), fill: T.coral },
      ],
      tag: { ...box(0.09, 0.052, 0.62, 0.066), style: 'plain', color: 'tagText', align: 'left' },
      logo: circ(0.875, 0.085, 0.075),
      art: { shape: 'rounded', ...box(0.05, 0.63, 0.9, 0.1) },
      verse: { ...box(0.09, 0.17, 0.82, 0.42), align: 'center' },
      person: { shape: 'circle', ...circ(0.16, 0.845, 0.15) },
      name: { ...box(0.26, 0.775, 0.44, 0.045), align: 'left' },
      church: { ...box(0.26, 0.823, 0.44, 0.04), align: 'left', maxLines: 1 },
      contact: { ...box(0.26, 0.868, 0.44, 0.03), align: 'left', icons: true },
      date: { ...box(0.73, 0.8, 0.22, 0.09), style: 'text', align: 'center', color: 'badgeText' },
    };
  }
  if (g.wide) {
    return {
      panels: [
        { ...box(0.03, 0.06, 0.6, 0.88), fill: T.navy, fill2: T.navy2 },
        { ...box(0.65, 0.54, 0.32, 0.4), fill: T.teal },
      ],
      tag: { ...box(0.06, 0.1, 0.46, 0.1), style: 'plain', color: 'emph', align: 'left' },
      logo: circ(0.585, 0.12, 0.09),
      art: { shape: 'rounded', ...box(0.65, 0.06, 0.32, 0.46) },
      verse: { ...box(0.06, 0.22, 0.54, 0.52), align: 'center' },
      date: { ...box(0.06, 0.8, 0.3, 0.08), style: 'text', align: 'left', color: 'emph' },
      person: { shape: 'circle', ...circ(0.7, 0.665, 0.17) },
      name: { ...box(0.755, 0.585, 0.2, 0.07), align: 'left' },
      church: { ...box(0.755, 0.66, 0.2, 0.07), align: 'left', maxLines: 2 },
      contact: { ...box(0.67, 0.82, 0.28, 0.06), align: 'center', icons: true },
    };
  }
  return {
    panels: [
      { ...box(0.05, 0.04, 0.9, 0.1), fill: T.sun },
      { ...box(0.05, 0.16, 0.9, 0.38), fill: T.navy, fill2: T.navy2 },
      { ...box(0.27, 0.56, 0.24, 0.39), fill: T.amber },
      { ...box(0.53, 0.56, 0.42, 0.26), fill: T.teal },
      { ...box(0.53, 0.84, 0.42, 0.11), fill: T.coral },
    ],
    tag: { ...box(0.09, 0.05, 0.62, 0.08), style: 'plain', color: 'tagText', align: 'left' },
    logo: circ(0.875, 0.09, 0.08),
    art: { shape: 'rounded', ...box(0.05, 0.56, 0.2, 0.39) },
    verse: { ...box(0.09, 0.18, 0.82, 0.34), align: 'center' },
    person: { shape: 'circle', ...circ(0.39, 0.755, 0.21) },
    name: { ...box(0.55, 0.575, 0.38, 0.07), align: 'center' },
    church: { ...box(0.55, 0.645, 0.38, 0.07), align: 'center', maxLines: 2 },
    contact: { ...box(0.55, 0.74, 0.38, 0.055), align: 'center', icons: true },
    date: { ...box(0.54, 0.86, 0.4, 0.07), style: 'text', align: 'center', color: 'badgeText' },
  };
}

/** Low-poly crystal: a jittered grid split into triangles, each lit a little differently. */
function facets(ctx, W, H, stops, seed = 7) {
  const u = Math.min(W, H);
  const cell = u * 0.17;
  const cols = Math.ceil(W / cell) + 2;
  const rows = Math.ceil(H / cell) + 2;
  const r = rng(seed);
  const P = [];
  for (let j = 0; j <= rows; j++) {
    P[j] = [];
    for (let i = 0; i <= cols; i++) P[j][i] = [(i - 1) * cell + (r() - 0.5) * cell * 0.72, (j - 1) * cell + (r() - 0.5) * cell * 0.72];
  }
  const at = (t) => {
    const f = Math.min(0.999, Math.max(0, t)) * (stops.length - 1);
    const i = Math.floor(f);
    return mix(stops[i], stops[i + 1], f - i);
  };
  const tri = (a, b, c) => {
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    const t = (cx / W) * 0.45 + (cy / H) * 0.75;
    const v = (r() - 0.5) * 0.3;
    const col = v > 0 ? lighten(at(t / 1.2), v) : darken(at(t / 1.2), -v);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = P[j][i];
      const b = P[j][i + 1];
      const c = P[j + 1][i + 1];
      const e = P[j + 1][i];
      if ((i + j) % 2) {
        tri(a, b, c);
        tri(a, c, e);
      } else {
        tri(a, b, e);
        tri(b, c, e);
      }
    }
  }
}

/** Stepped shadow box: three recessed frames and a light plane at the bottom of the well. */
function boxLayout(g) {
  const { box, circ } = g;
  const dark = 'rgba(0,8,18,0.72)';
  const lite = 'rgba(255,255,255,0.13)';
  const ring = (rect, fill, radius) => ({ ...rect, style: 'neuIn', fill, radius, dark, light: lite, under: true });
  const plane = (rect) => ({ ...rect, style: 'neuIn', fill: '#f4efe3', radius: 0.035, dark: 'rgba(60,44,18,0.5)', light: '#ffffff', under: true });
  if (g.tall) {
    return {
      panels: [
        ring(box(0.035, 0.022, 0.93, 0.956), '#0e5a6e', 0.07),
        ring(box(0.075, 0.075, 0.85, 0.85), '#14788e', 0.055),
        ring(box(0.115, 0.14, 0.77, 0.75), '#1d98b0', 0.045),
        plane(box(0.15, 0.335, 0.7, 0.345)),
      ],
      art: { shape: 'circle', ...circ(0.5, 0.235, 0.26) },
      tag: { ...box(0.13, 0.087, 0.5, 0.04), style: 'plain', align: 'left', italic: true, color: 'head' },
      date: { ...circ(0.8, 0.103, 0.12), style: 'circle' },
      logo: circ(0.84, 0.235, 0.09),
      verse: { ...box(0.17, 0.35, 0.66, 0.315), align: 'center' },
      person: { shape: 'circle', ...circ(0.25, 0.785, 0.15) },
      name: { ...box(0.38, 0.745, 0.47, 0.04), align: 'left' },
      church: { ...box(0.38, 0.79, 0.47, 0.035), align: 'left', maxLines: 1 },
      contact: { ...box(0.38, 0.833, 0.47, 0.028), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      panels: [
        ring(box(0.02, 0.035, 0.96, 0.93), '#0e5a6e', 0.07),
        ring(box(0.045, 0.09, 0.91, 0.82), '#14788e', 0.055),
        ring(box(0.07, 0.165, 0.86, 0.68), '#1d98b0', 0.045),
        plane(box(0.37, 0.215, 0.52, 0.37)),
      ],
      art: { shape: 'circle', ...circ(0.2, 0.5, 0.42) },
      tag: { ...box(0.08, 0.1, 0.4, 0.055), style: 'plain', align: 'left', italic: true, color: 'head' },
      date: { ...circ(0.9, 0.125, 0.09), style: 'circle' },
      logo: circ(0.88, 0.8, 0.08),
      verse: { ...box(0.39, 0.23, 0.48, 0.34), align: 'center' },
      person: { shape: 'circle', ...circ(0.42, 0.725, 0.15) },
      name: { ...box(0.5, 0.64, 0.38, 0.06), align: 'left' },
      church: { ...box(0.5, 0.7, 0.38, 0.05), align: 'left', maxLines: 1 },
      contact: { ...box(0.5, 0.755, 0.38, 0.04), align: 'left', icons: true },
    };
  }
  return {
    panels: [
      ring(box(0.035, 0.035, 0.93, 0.93), '#0e5a6e', 0.07),
      ring(box(0.07, 0.085, 0.86, 0.83), '#14788e', 0.055),
      ring(box(0.105, 0.145, 0.79, 0.74), '#1d98b0', 0.045),
      plane(box(0.14, 0.385, 0.72, 0.285)),
    ],
    art: { shape: 'circle', ...circ(0.5, 0.26, 0.2) },
    tag: { ...box(0.12, 0.092, 0.5, 0.045), style: 'plain', align: 'left', italic: true, color: 'head' },
    date: { ...circ(0.8, 0.113, 0.09), style: 'circle' },
    logo: circ(0.83, 0.26, 0.08),
    verse: { ...box(0.165, 0.395, 0.67, 0.265), align: 'center' },
    person: { shape: 'circle', ...circ(0.23, 0.785, 0.14) },
    name: { ...box(0.34, 0.725, 0.5, 0.045), align: 'left' },
    church: { ...box(0.34, 0.775, 0.5, 0.04), align: 'left', maxLines: 1 },
    contact: { ...box(0.34, 0.825, 0.5, 0.032), align: 'left', icons: true },
  };
}

/* ------------------------------------------------------------------ the templates */

export const DEPTH_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Paper Cut (layered ridges, cast shadows) */
  {
    id: 'depth-papercut',
    greeting: "Today's Promise",
    name: 'Paper Cut',
    sub: 'Layered Paper',
    group: 'depth',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#2a1450', bg2: '#8d2f7a', bg3: '#ff8a78', accent: '#ffb48c', accent2: '#fff1dc',
      text: '#3a1744', sub: '#5a2d62', emph: '#d6402f', ref: '#8d2f7a', head: '#fff1dc',
      tag: '#fff1dc', tagText: '#4a1d52', badge: '#fff1dc', badgeText: '#4a1d52',
      barText: '#fff0dd', nameColor: '#fff0dd', roleColor: '#ffbf8a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Poppins' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'papercut',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      panel: { style: 'paper', fill: '#fff6e8', fill2: '#fdeacb', radius: 0.035 },
      person: { border: '#fff1dc', borderW: 0.008, gold: false },
      layout: (g) => cardsLayout(g, {
        tag: 'panel',
        date: 'panel',
        pill: 'panelpill',
        verse: { tex: { kind: 'paper', a: '#fff6e8', age: 0.08, fiber: 0.05, seed: 4 } },
        foot: { fill: '#3b1b5a', fill2: '#2a1450', tex: null },
        ink: { tag: { color: 'tagText' }, date: { color: 'tagText' } },
      }),
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.5, p.bg2], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 3 ───────────────────────────────────────────── 3D Block (extruded lettering + floating cubes) */
  {
    id: 'depth-extrude',
    greeting: 'Walk in His Word',
    name: '3D Block',
    sub: 'Extruded Type',
    group: 'depth',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#4a3cff', bg2: '#2f22c4', bg3: '#170f78', accent: '#ffd166', accent2: '#ff6b9d',
      text: '#ffffff', sub: '#e1e5ff', emph: '#ffd166', ref: '#ffd166', head: '#ffd166',
      tag: '#ffd166', tagText: '#1a1260', badge: '#ffd166', badgeText: '#1a1260', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd166',
    },
    fonts: { en: 'Righteous', te: 'Noto Sans Telugu', hi: 'Noto Sans Devanagari', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      cap: 0.112,
      ranks: [1, 0.54, 0.5],
      emphGradient: false,
      fx: {
        extrude: { color: '#ff7aa8', far: '#7a0f4c', depth: 0.16, dx: 0.5, dy: 0.86, steps: 22 },
        shadow: true,
        shadowColor: 'rgba(5,0,50,0.55)',
      },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => centered(g, { art: null, tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor' }),
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.55, p.bg2], [1, p.bg3]]);
      const r = ctx.createRadialGradient(W * 0.5, H * 0.2, 0, W * 0.5, H * 0.2, Math.max(W, H) * 0.6);
      r.addColorStop(0, 'rgba(140,130,255,0.5)');
      r.addColorStop(1, 'rgba(140,130,255,0)');
      ctx.fillStyle = r;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      const u = Math.min(W, H);
      const set = plan.cls === 'tall'
        ? [[0.36, 0.2, 0.085, 'a'], [0.6, 0.165, 0.11, 'b'], [0.5, 0.295, 0.05, 'c']]
        : plan.cls === 'wide'
          ? [[0.11, 0.4, 0.1, 'a'], [0.22, 0.56, 0.14, 'b'], [0.14, 0.74, 0.07, 'c']]
          : [[0.33, 0.215, 0.09, 'a'], [0.58, 0.2, 0.12, 'b'], [0.46, 0.335, 0.05, 'c']];
      const C = {
        a: ['#ffe08a', '#ffb627', '#d98200'],
        b: ['#9ff3ff', '#31b6e6', '#1b79b8'],
        c: ['#ffc2dd', '#ff6b9d', '#c2386f'],
      };
      set.forEach(([fx, fy, s, k]) => isoCube(ctx, fx * W, fy * H, s * u, ...C[k]));
    },
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Bento Grid (rounded tiles of different sizes) */
  {
    id: 'depth-bento',
    greeting: 'Verse of the Day',
    name: 'Bento Grid',
    sub: 'Modular Tiles',
    group: 'depth',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#f2ede4', bg2: '#ece5d8', bg3: '#e7dfd0', accent: '#e76f51', accent2: '#2a9d8f',
      text: '#ffffff', sub: '#d6e0f5', emph: '#f4d35e', ref: '#f4d35e', head: '#1d3557',
      tag: '#e9c46a', tagText: '#1d3557', badge: '#e76f51', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffeab0',
    },
    fonts: { en: 'Poppins', te: 'Anek Telugu', hi: 'Hind', heading: 'Poppins' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'bauhaus',
      cap: 0.1,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      panel: { style: 'tile', radius: 0.04 },
      art: { shadow: true },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: bentoLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Crystal Facets (low-poly gemstone) */
  {
    id: 'depth-facets',
    greeting: 'Shine Like Stars',
    name: 'Crystal Facets',
    sub: 'Low-poly Gem',
    group: 'depth',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#071a3a', bg2: '#124a8a', bg3: '#8e2f8a', accent: '#ffd166', accent2: '#9fe8ff',
      text: '#ffffff', sub: '#dbe8ff', emph: '#ffd166', ref: '#9fe8ff', head: '#9fe8ff',
      tag: '#9fe8ff', tagText: '#9fe8ff', badge: '#ffd166', badgeText: '#1a1240', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd166',
    },
    fonts: { en: 'Montserrat', te: 'Noto Sans Telugu', hi: 'Noto Sans Devanagari', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbRose',
      cap: 0.108,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      fx: { shadow: true, shadowColor: 'rgba(0,0,40,0.55)' },
      art: { shadow: true, ring: [{ color: '#ffffff', w: 0.01, e: 0 }] },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => centered(g, { art: 'circle', tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor' }),
    },
    base(ctx, W, H, p) {
      facets(ctx, W, H, ['#071a3a', '#124a8a', '#4b2a9a', '#8e2f8a'], 7);
      glow(ctx, W * 0.5, H * 0.2, Math.max(W, H) * 0.5, '#9fe8ff', 0.28);
      const v = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.25, W / 2, H * 0.55, Math.hypot(W, H) * 0.6);
      v.addColorStop(0, 'rgba(4,8,40,0.38)');
      v.addColorStop(1, 'rgba(4,8,40,0)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    },
    motif: noop,
    border: noop,
  },

  /* 5 ───────────────────────────────────────────── Shadow Box (stepped recessed frames) */
  {
    id: 'depth-shadowbox',
    greeting: 'Treasure in the Word',
    name: 'Shadow Box',
    sub: 'Stepped Recess',
    group: 'depth',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0a4a5c', bg2: '#127a90', bg3: '#1ea0b8', accent: '#ffc94a', accent2: '#9ff0f0',
      text: '#10303a', sub: '#2c5260', emph: '#c1403c', ref: '#2c5260', head: '#bfe9ee',
      tag: '#bfe9ee', tagText: '#bfe9ee', badge: '#e9b44c', badgeText: '#10303a', badgeRing: '#fff3d1',
      barText: '#f2fbfb', nameColor: '#ffffff', roleColor: '#f3c971',
    },
    fonts: { en: 'Playfair Display', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Playfair Display' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'sea',
      cap: 0.102,
      ranks: [1, 0.58, 0.52],
      emphGradient: false,
      art: { ring: [{ color: '#f4efe3', w: 0.008, e: 0 }] },
      person: { border: '#f4efe3', borderW: 0.008, gold: false },
      layout: boxLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, '#0a4a5c'], [1, '#0c5f74']]);
    },
    motif: noop,
    border: noop,
  },
];
