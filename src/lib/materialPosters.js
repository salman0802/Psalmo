// "Material & Surface" poster templates - the poster looks made of something: aged parchment, a
// chalkboard in a wooden frame, carved wood, gold foil on black marble, white marble, stitched linen on kraft.
// Textures are procedural (draw/textures.js), baked once and cached - no images are used.

import { rgba, rng } from './draw/util.js';
import { paintTexture } from './draw/textures.js';
import { rrPath } from './draw/util.js';
import { rrSub } from './draw/panels.js';
import { centered, cardsLayout, lowerTag, narrowFooter } from './styleKit.js';

const noop = () => {};
const kOf = (ctx) => ctx.getTransform().a || 1;

/** A metallic stroke colour that sweeps across the whole poster. */
function metalStroke(ctx, W, H, stops) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

function vignette(ctx, W, H, alpha, color = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Dry-stone wall: staggered courses with mortar joints and per-block tone. */
function masonry(ctx, W, H, u) {
  const r = rng(41);
  const rowH = u * 0.15;
  const blockW = u * 0.34;
  ctx.save();
  for (let row = -1; row * rowH < H; row++) {
    const y = row * rowH;
    let x = -(row % 2 ? blockW * 0.5 : 0) - r() * blockW * 0.3;
    while (x < W) {
      const bw = blockW * (0.8 + r() * 0.5);
      ctx.fillStyle = r() > 0.5 ? `rgba(0,0,0,${r() * 0.14})` : `rgba(255,240,210,${r() * 0.07})`;
      ctx.fillRect(x, y, bw, rowH);
      ctx.strokeStyle = 'rgba(25,17,6,0.55)';
      ctx.lineWidth = u * 0.006;
      ctx.beginPath();
      ctx.moveTo(x + bw, y);
      ctx.lineTo(x + bw, y + rowH);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,205,0.16)';
      ctx.lineWidth = u * 0.0025;
      ctx.beginPath();
      ctx.moveTo(x + bw + u * 0.004, y);
      ctx.lineTo(x + bw + u * 0.004, y + rowH);
      ctx.stroke();
      x += bw;
    }
    ctx.strokeStyle = 'rgba(25,17,6,0.55)';
    ctx.lineWidth = u * 0.006;
    ctx.beginPath();
    ctx.moveTo(0, y + rowH);
    ctx.lineTo(W, y + rowH);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,205,0.16)';
    ctx.lineWidth = u * 0.0025;
    ctx.beginPath();
    ctx.moveTo(0, y + rowH + u * 0.004);
    ctx.lineTo(W, y + rowH + u * 0.004);
    ctx.stroke();
  }
  ctx.restore();
}

export const MATERIAL_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Ancient Scroll (parchment, burnt edges, ink) */
  {
    id: 'mat-parchment',
    greeting: 'The Word of the Lord',
    name: 'Ancient Scroll',
    sub: 'Parchment & Ink',
    group: 'material',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#e8b64e', bg2: '#fbe3a0', bg3: '#fff2c8', accent: '#b3261a', accent2: '#d99a1f',
      text: '#3b2410', sub: '#5a3a1c', emph: '#9c2d1e', ref: '#8c2a1e', head: '#7a4a14',
      tag: '#7a4a14', tagText: '#7a4a14', badge: '#8c2a1e', badgeText: '#fbe9c8', badgeRing: '#d9a441',
      barText: '#3b2410', nameColor: '#3b2410', roleColor: '#8c2a1e',
    },
    fonts: { en: 'Cormorant Garamond', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cormorant Garamond' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'inkwash',
      cap: 0.105,
      ranks: [1, 0.58, 0.52],
      emphGradient: false,
      art: { ring: [{ color: '#5a3a1c', w: 0.006, e: 0 }, { color: '#5a3a1c', w: 0.0022, e: 0.014 }] },
      person: { border: '#7a4a14', borderW: 0.008, gold: false },
      layout: (g) => {
        const L = centered(g, { art: 'circle', tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor', artRect: { square: [0.5, 0.245, 0.2] }, artDWide: 0.54 });
        return lowerTag(L, g); // keep clear of the inked frame
      },
    },
    base(ctx, W, H, p, plan) {
      paintTexture(ctx, 'paper', W, H, plan.res, { a: '#fbe3a0', age: 0.28, edge: 0.55, fiber: 0.05, fleck: 0.7, seed: 7 });
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      ctx.save();
      ctx.strokeStyle = rgba('#5a3a1c', 0.55);
      ctx.lineWidth = u * 0.003;
      const a = u * 0.062;
      const b = u * 0.074;
      ctx.strokeRect(a, a, W - a * 2, H - a * 2);
      ctx.lineWidth = u * 0.0014;
      ctx.strokeRect(b, b, W - b * 2, H - b * 2);
      ctx.fillStyle = rgba('#8c2a1e', 0.8);
      [[a, a], [W - a, a], [a, H - a], [W - a, H - a]].forEach(([x, y]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-u * 0.011, -u * 0.011, u * 0.022, u * 0.022);
        ctx.restore();
      });
      ctx.restore();
    },
  },

  /* 2 ───────────────────────────────────────────── Chalkboard (slate in a wooden frame, chalk doodles) */
  {
    id: 'mat-chalk',
    greeting: 'Verse of the Day',
    name: 'Chalkboard',
    sub: 'Chalk on Slate',
    group: 'material',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0f6b57', bg2: '#1c9a7e', bg3: '#2fc2a0', accent: '#ffe27a', accent2: '#ffb3c6',
      text: '#f4f7ef', sub: '#cfe0d6', emph: '#ffe27a', ref: '#ffe27a', head: '#ffe27a',
      tag: '#f4f7ef', tagText: '#f4f7ef', badge: '#f4f7ef', badgeText: '#0f6b57', badgeRing: '#ffe27a',
      barText: '#f4f7ef', nameColor: '#f4f7ef', roleColor: '#ffe27a',
    },
    fonts: { en: 'Caveat', te: 'Mandali', hi: 'Hind', heading: 'Caveat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'chalk',
      cap: 0.105,
      ranks: [1, 0.6, 0.55],
      emphGradient: false,
      fx: { chalk: true },
      art: { ring: [{ color: '#f4f7ef', w: 0.004, e: 0.016, dash: [0.02, 0.013] }] },
      person: { border: '#f4f7ef', borderW: 0.007, gold: false },
      layout: (g) => lowerTag(centered(g, { art: 'circle', tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor', artRect: { square: [0.5, 0.25, 0.2] } }), g, 0.075),
    },
    base(ctx, W, H, p, plan) {
      const u = Math.min(W, H);
      paintTexture(ctx, 'wood', W, H, plan.res, { a: '#e2a24a', b: '#9a5a1c', plank: 0.55, seed: 4 });
      const m = u * 0.05;
      ctx.save();
      rrPath(ctx, m, m, W - m * 2, H - m * 2, u * 0.012);
      ctx.clip();
      paintTexture(ctx, 'slate', W, H, plan.res, { a: '#0f6b57', b: '#1c9a7e', seed: 13 });
      ctx.restore();
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      // inner shadow of the board + a lit lip on the frame
      const m = u * 0.05;
      const k = kOf(ctx);
      ctx.save();
      rrPath(ctx, m, m, W - m * 2, H - m * 2, u * 0.012);
      ctx.clip();
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = u * 0.03 * k;
      ctx.beginPath();
      ctx.rect(-u, -u, W + u * 2, H + u * 2);
      rrSub(ctx, m, m, W - m * 2, H - m * 2, u * 0.012);
      ctx.fillStyle = '#000';
      ctx.fill('evenodd');
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255,226,170,0.5)';
      ctx.lineWidth = u * 0.003;
      rrPath(ctx, u * 0.004, u * 0.004, W - u * 0.008, H - u * 0.008, u * 0.01);
      ctx.stroke();
      ctx.restore();
    },
  },

  /* 3 ───────────────────────────────────────────── Carved Wood (planks, engraved plaques, brass) */
  {
    id: 'mat-wood',
    greeting: 'Hold Fast to His Word',
    name: 'Carved Wood',
    sub: 'Engraved Plaque',
    group: 'material',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#8a4a14', bg2: '#d98a30', bg3: '#f0b25a', accent: '#ffc94a', accent2: '#ffe08a',
      text: '#f6e3b8', sub: '#e3cb9b', emph: '#ffcf6b', ref: '#ffcf6b', head: '#f6e3b8',
      tag: '#d4a24a', tagText: '#2e1a06', badge: '#d4a24a', badgeText: '#2e1a06', badgeRing: '#6b4510',
      barText: '#f6e3b8', nameColor: '#f9ebc8', roleColor: '#ffcf6b',
    },
    fonts: { en: 'Cinzel', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      cap: 0.105,
      ranks: [1, 0.58, 0.52],
      emphGradient: false,
      fx: { emboss: { dark: 'rgba(16,6,0,0.8)', light: 'rgba(255,226,166,0.3)', d: 0.03 } },
      person: { border: '#d4a24a', borderW: 0.009, gold: false },
      panel: { radius: 0.025 },
      layout: (g) => narrowFooter(cardsLayout(g, {
        art: false,
        tag: 'panel',
        date: 'panel',
        pill: 'panelpill',
        verse: {
          style: 'plank',
          inner: 0.5,
          nails: '#d8b25f',
          tex: { kind: 'wood', a: '#9c5a22', b: '#4a250a', plank: 0.5, seed: 9 },
        },
        foot: {
          style: 'plank',
          inner: 0.4,
          nails: '#d8b25f',
          tex: { kind: 'wood', a: '#b06a2a', b: '#55300e', plank: 0.4, seed: 12 },
        },
        chip: { style: 'solid', fill: '#e2b657', fill2: '#a8741f', stroke: { color: '#5e3c0a', w: 0.004 } },
        ink: { tag: { color: 'tagText' }, date: { color: 'tagText' } },
      })),
    },
    base(ctx, W, H, p, plan) {
      paintTexture(ctx, 'wood', W, H, plan.res, { a: '#e6a24a', b: '#a8601c', plank: 0.2, seed: 3 });
      vignette(ctx, W, H, 0.3, '60,20,0');
    },
    motif: noop,
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Gold Foil (black marble, gold leaf lettering) */
  {
    id: 'mat-gold',
    greeting: 'Faithful Forever',
    name: 'Gold Foil',
    sub: 'Sapphire Marble',
    group: 'material',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0a2a8a', bg2: '#1a4fd0', bg3: '#4f86ff', accent: '#ffd45a', accent2: '#b8860b',
      text: '#f0d98f', sub: '#dcc68c', emph: '#fff2c4', ref: '#e2bf6a', head: '#e9c978',
      tag: '#e9c978', tagText: '#e9c978', badge: '#e2bf6a', badgeText: '#1a1206', badgeRing: '#fff1b8',
      barText: '#f1dc9d', nameColor: '#f8e9ba', roleColor: '#d9b45a',
    },
    fonts: { en: 'Playfair Display', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbGold',
      cap: 0.108,
      ranks: [1, 0.58, 0.52],
      emphGradient: true,
      fx: {
        foil: ['#fff6cf', '#f4d77c', '#b9892f', '#f6df98', '#9a6e1c'],
        shadow: true,
        shadowColor: 'rgba(0,0,0,0.6)',
      },
      art: { ring: [{ color: '#e2bf6a', w: 0.008, e: 0 }, { color: '#8e6418', w: 0.003, e: 0.016 }] },
      person: { border: '#e2bf6a', borderW: 0.009, gold: false },
      layout: (g) => lowerTag(centered(g, { art: 'circle', tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor', artRect: { square: [0.5, 0.245, 0.2] } }), g),
    },
    base(ctx, W, H, p, plan) {
      paintTexture(ctx, 'marble', W, H, plan.res, { a: '#0d2f9c', v: '#6f9cff', v2: '#ffd45a', seed: 5, scale: 1 });
      vignette(ctx, W, H, 0.32, '0,8,50');
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      const stroke = metalStroke(ctx, W, H, ['#fff6c8', '#ffd45a', '#b8860b', '#ffe58a', '#b8860b']);
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = u * 0.005;
      const a = u * 0.04;
      ctx.strokeRect(a, a, W - a * 2, H - a * 2);
      ctx.lineWidth = u * 0.0018;
      const b = u * 0.054;
      ctx.strokeRect(b, b, W - b * 2, H - b * 2);
      ctx.fillStyle = stroke;
      [[a, a], [W - a, a], [a, H - a], [W - a, H - a]].forEach(([x, y]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-u * 0.012, -u * 0.012, u * 0.024, u * 0.024);
        ctx.restore();
      });
      ctx.restore();
    },
  },

  /* 5 ───────────────────────────────────────────── Leather & Gilt (pebbled cover, stitched edge, gold stamping) */
  {
    id: 'mat-leather',
    greeting: 'The Holy Bible',
    name: 'Leather & Gilt',
    sub: 'Gold Stamped',
    group: 'material',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#7a1230', bg2: '#b3203f', bg3: '#d8456a', accent: '#ffd45a', accent2: '#b8860b',
      text: '#f0d98f', sub: '#dcc68c', emph: '#fff2c4', ref: '#e2bf6a', head: '#e9c978',
      tag: '#e9c978', tagText: '#e9c978', badge: '#e2bf6a', badgeText: '#2a0d14', badgeRing: '#fff1b8',
      barText: '#f1dc9d', nameColor: '#f8e9ba', roleColor: '#d9b45a',
    },
    fonts: { en: 'Cormorant Garamond', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbRose',
      cap: 0.108,
      ranks: [1, 0.6, 0.54],
      emphGradient: true,
      fx: {
        foil: ['#fff6cf', '#f4d77c', '#b9892f', '#f6df98', '#9a6e1c'],
        emboss: { dark: 'rgba(0,0,0,0.6)', light: 'rgba(255,170,140,0.14)', d: 0.022 },
      },
      art: { ring: [{ color: '#e2bf6a', w: 0.008, e: 0 }, { color: '#8e6418', w: 0.003, e: 0.016 }] },
      person: { border: '#e2bf6a', borderW: 0.009, gold: false },
      layout: (g) => lowerTag(centered(g, { art: 'circle', tag: 'plain', date: 'circle', tagColor: 'head', nameColor: 'nameColor', artRect: { square: [0.5, 0.245, 0.2] } }), g),
    },
    base(ctx, W, H, p, plan) {
      paintTexture(ctx, 'leather', W, H, plan.res, { a: '#b02344', seed: 17 });
      vignette(ctx, W, H, 0.32, '60,0,20');
    },
    motif: noop,
    border(ctx, W, H, p, u) {
      const k = kOf(ctx);
      const gold = metalStroke(ctx, W, H, ['#fff6c8', '#ffd45a', '#b8860b', '#ffe58a', '#b8860b']);
      ctx.save();
      // blind-stamped rule: pressed into the leather
      const b = u * 0.054;
      ctx.lineWidth = u * 0.004;
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.strokeRect(b, b, W - b * 2, H - b * 2);
      ctx.strokeStyle = 'rgba(255,170,140,0.18)';
      ctx.strokeRect(b + u * 0.003, b + u * 0.003, W - b * 2, H - b * 2);
      // gold thread stitching
      ctx.setLineDash([u * 0.016, u * 0.011]);
      ctx.lineCap = 'round';
      ctx.lineWidth = u * 0.0046;
      ctx.strokeStyle = '#e2c27a';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = u * 0.004 * k;
      ctx.shadowOffsetY = u * 0.0016 * k;
      rrPath(ctx, u * 0.03, u * 0.03, W - u * 0.06, H - u * 0.06, u * 0.02);
      ctx.stroke();
      ctx.restore();
      // gilt corner protectors
      ctx.save();
      const s = u * 0.1;
      [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + sx * s, y);
        ctx.lineTo(x, y + sy * s);
        ctx.closePath();
        ctx.fillStyle = gold;
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = u * 0.012 * k;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(70,40,5,0.7)';
        ctx.lineWidth = u * 0.0022;
        ctx.stroke();
      });
      ctx.restore();
    },
  },

  /* 6 ───────────────────────────────────────────── Stone Tablet (sandstone slabs, engraved lettering) */
  {
    id: 'mat-stone',
    greeting: 'Written in Stone',
    name: 'Stone Tablet',
    sub: 'Engraved Sandstone',
    group: 'material',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#b8873c', bg2: '#e0b574', bg3: '#f3d9a0', accent: '#b3261a', accent2: '#f3e2b8',
      text: '#4a3820', sub: '#5b4628', emph: '#8f2a1a', ref: '#7a3b1e', head: '#f3e6c8',
      tag: '#d9c9a6', tagText: '#3f2f18', badge: '#d9c9a6', badgeText: '#3f2f18', badgeRing: '#8d795a',
      barText: '#3f2f18', nameColor: '#3a2a14', roleColor: '#8f2a1a',
    },
    fonts: { en: 'Cinzel', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      cap: 0.105,
      ranks: [1, 0.58, 0.52],
      emphGradient: false,
      fx: { emboss: { dark: 'rgba(30,18,4,0.7)', light: 'rgba(255,249,232,0.65)', d: 0.026 } },
      person: { border: '#f1e6cc', borderW: 0.009, gold: false },
      panel: { radius: 0.03 },
      layout: (g) => narrowFooter(cardsLayout(g, {
        art: false,
        tag: 'panel',
        date: 'panel',
        pill: 'panelpill',
        verse: { style: 'plank', inner: 0.35, tex: { kind: 'stone', a: '#fff0cc', b: '#d9b56e', seed: 23 } },
        foot: { style: 'plank', inner: 0.3, tex: { kind: 'stone', a: '#f4dca8', b: '#c9a05a', seed: 29 } },
        chip: { style: 'plank', inner: 0.25, tex: { kind: 'stone', a: '#fff0cc', b: '#d9b56e', seed: 23 } },
        ink: { tag: { color: 'tagText' }, date: { color: 'tagText' } },
      })),
    },
    base(ctx, W, H, p, plan) {
      paintTexture(ctx, 'stone', W, H, plan.res, { a: '#f0c98a', b: '#b8873c', seed: 19 });
      masonry(ctx, W, H, Math.min(W, H));
      vignette(ctx, W, H, 0.28, '60,30,0');
    },
    motif: noop,
    border: noop,
  },
];
