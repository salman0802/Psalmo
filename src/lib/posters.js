// "Poster style" templates - modelled on the headline-led designs real churches post on WhatsApp
// and Instagram: one big highlighted verse, an artwork picture, a date badge and a footer with the
// preacher, church and contact details. Pure vector code - no external images.
//
// Every template supplies tpl.poster.layout(g) which places the elements for story / square /
// portrait / wide. See draw/poster.js for the element reference.

import { TAU, rgba, glow, rng } from './draw/util.js';
import { rays, sparkles, bokeh } from './draw/ornaments.js';

/* ------------------------------------------------------------------ drawing helpers */

export const vfill = (ctx, W, H, stops, y0 = 0, y1 = H) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return g;
};

/** Fill a polygon given as [x, y] fractions of the canvas. */
const poly = (ctx, W, H, pts, fill) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
};

/** A soft wave across the canvas; returns nothing, leaves a filled path. */
const wavePath = (ctx, W, y, amp, phase, closeTo) => {
  ctx.beginPath();
  ctx.moveTo(0, closeTo);
  for (let x = 0; x <= W; x += W / 60) ctx.lineTo(x, y + Math.sin((x / W) * TAU * 0.9 + phase) * amp);
  ctx.lineTo(W, closeTo);
  ctx.closePath();
};

const noop = () => {};

/** Shared by the two full-picture "scenic" posters. */
function scenicLayout(g, o = {}) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      art: { shape: 'full' },
      date: { ...box(0.05, 0.035, 0.2, 0.045), style: 'stamp' },
      tag: { ...box(0.05, 0.082, 0.2, 0.085), style: 'box' },
      logo: circ(0.86, 0.085, 0.17),
      verse: { ...box(0.07, o.vy ?? 0.27, 0.86, o.vh ?? 0.36), align: 'center' },
      person: { shape: 'circle', ...circ(0.17, 0.885, 0.17) },
      name: { ...box(0.31, 0.845, 0.64, 0.045), align: 'left', script: true, color: 'text', roleColor: 'accent2' },
      church: { ...box(0.31, 0.895, 0.64, 0.04), align: 'left', maxLines: 1, color: 'text' },
      contact: { ...box(0.31, 0.94, 0.64, 0.03), align: 'left', icons: true, color: 'text' },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'full' },
      date: { ...box(0.03, 0.06, 0.1, 0.1), style: 'stamp' },
      tag: { ...box(0.03, 0.17, 0.1, 0.22), style: 'box' },
      logo: circ(0.94, 0.14, 0.17),
      verse: { ...box(0.14, o.wy ?? 0.2, 0.72, o.wh ?? 0.46), align: 'center' },
      person: { shape: 'circle', ...circ(0.09, 0.82, 0.22) },
      name: { ...box(0.18, 0.72, 0.5, 0.07), align: 'left', script: true, color: 'text', roleColor: 'accent2' },
      church: { ...box(0.18, 0.8, 0.5, 0.06), align: 'left', maxLines: 1, color: 'text' },
      contact: { ...box(0.18, 0.88, 0.5, 0.05), align: 'left', icons: true, color: 'text' },
    };
  }
  return {
    art: { shape: 'full' },
    date: { ...box(0.04, 0.04, 0.17, 0.085), style: 'stamp' },
    tag: { ...box(0.04, 0.125, 0.17, 0.17), style: 'box' },
    logo: circ(0.89, 0.12, 0.17),
    verse: { ...box(0.1, o.sy ?? 0.3, 0.8, o.sh ?? 0.36), align: 'center' },
    person: { shape: 'circle', ...circ(0.13, 0.855, 0.2) },
    name: { ...box(0.26, 0.77, 0.68, 0.065), align: 'left', script: true, color: 'text', roleColor: 'accent2' },
    church: { ...box(0.26, 0.84, 0.68, 0.055), align: 'left', maxLines: 1, color: 'text' },
    contact: { ...box(0.26, 0.9, 0.68, 0.045), align: 'left', icons: true, color: 'text' },
  };
}

const vignette = (ctx, W, H, a = 0.5) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
};

/* ------------------------------------------------------------------ the templates */

export const POSTER_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Heritage Word (brown & amber, circle art) */
  {
    id: 'heritage-word',
    greeting: "ఈరోజు దేవుని వాగ్దానం",
    name: 'Heritage Word',
    sub: 'Brown & Amber',
    group: 'poster',
    dark: false,
    frame: 'rect',
    divider: 'diamond',
    pal: {
      bg1: '#fbf6ee', bg2: '#f3eadb', bg3: '#ffffff', accent: '#f2a900', accent2: '#ffd25e',
      text: '#1d1b1a', sub: '#4a2a16', emph: '#c2410c', ref: '#c2410c', head: '#c2410c',
      tag: '#d2561a', tagText: '#ffffff', badge: '#141414', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffc928',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'golden',
      cap: 0.115,
      emphGradient: false,
      art: { shadow: true, ring: [{ color: '#f2a900', w: 0.026, e: 0.012 }, { color: '#ffffff', w: 0.008, e: 0.03 }] },
      person: { border: '#ffffff', borderW: 0.007, gold: false },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            tag: { ...box(0.05, 0.016, 0.44, 0.055), style: 'plain', align: 'left' },
            logo: circ(0.87, 0.07, 0.17),
            art: { shape: 'circle', ...circ(0.5, 0.35, 0.8) },
            date: { ...circ(0.2, 0.2, 0.2), style: 'circle' },
            verse: { ...box(0.07, 0.56, 0.86, 0.27), align: 'center' },
            person: { shape: 'rect', ...box(0.05, 0.852, 0.17, 0.094) },
            name: { ...box(0.25, 0.888, 0.34, 0.056), align: 'left' },
            church: { ...box(0.62, 0.888, 0.36, 0.056), align: 'left', maxLines: 2 },
            contact: { ...box(0.05, 0.955, 0.9, 0.032), align: 'center', icons: true },
          };
        }
        if (g.wide) {
          return {
            tag: { ...box(0.03, 0.03, 0.2, 0.13), style: 'plain', align: 'left' },
            logo: circ(0.945, 0.9, 0.11),
            art: { shape: 'circle', ...circ(0.77, 0.42, 0.74) },
            date: { ...circ(0.565, 0.17, 0.2), style: 'circle' },
            verse: { ...box(0.04, 0.2, 0.46, 0.52), align: 'left' },
            person: { shape: 'rect', ...box(0.04, 0.82, 0.075, 0.17) },
            name: { ...box(0.13, 0.875, 0.2, 0.09), align: 'left' },
            contact: { ...box(0.35, 0.87, 0.3, 0.045), align: 'left', icons: true },
            church: { ...box(0.35, 0.92, 0.3, 0.06), align: 'left', maxLines: 2 },
          };
        }
        return {
          tag: { ...box(0.04, 0.025, 0.3, 0.1), style: 'plain', align: 'left' },
          logo: circ(0.865, 0.105, 0.19),
          art: { shape: 'circle', ...circ(0.745, 0.5, 0.5) },
          date: { ...circ(0.62, 0.25, 0.17), style: 'circle' },
          verse: { ...box(0.055, 0.22, 0.44, 0.5), align: 'left' },
          person: { shape: 'rect', ...box(0.045, 0.835, 0.135, 0.15) },
          name: { ...box(0.205, 0.88, 0.34, 0.09), align: 'left' },
          contact: { ...box(0.585, 0.875, 0.4, 0.04), align: 'left', icons: true },
          church: { ...box(0.585, 0.92, 0.4, 0.065), align: 'left', maxLines: 2 },
        };
      },
    },
    base(ctx, W, H, p, plan) {
      vfill(ctx, W, H, [[0, p.bg3], [1, p.bg2]]);
      rays(ctx, -W * 0.05, -H * 0.05, Math.max(W, H) * 1.7, 18, '#cdbfa8', 0.22, 0.05, 0.4);
      const barTop = plan.g.tall ? 0.875 : plan.g.wide ? 0.8 : 0.865;
      ctx.fillStyle = '#7a1428';
      ctx.fillRect(0, barTop * H, W, H - barTop * H);
      ctx.fillStyle = p.accent;
      ctx.fillRect(0, barTop * H, W, Math.max(3, H * 0.005));
    },
    motif(ctx, W, H, p, plan) {
      const g = plan.g;
      const barTop = g.tall ? 0.875 : g.wide ? 0.8 : 0.865;
      const k = g.wide ? 0.72 : 1;
      // top-left corner bands
      const s = g.tall ? 1 / 1.6 : 1;
      poly(ctx, W, H, [[0, 0], [0.5 * k, 0], [0, 0.2 * s]], '#d2561a');
      poly(ctx, W, H, [[0.5 * k, 0], [0.7 * k, 0], [0, 0.275 * s], [0, 0.2 * s]], p.accent);
      poly(ctx, W, H, [[0.7 * k, 0], [0.78 * k, 0], [0, 0.3 * s], [0, 0.275 * s]], 'rgba(200,70,20,0.4)');
      // bottom-right swoosh rising out of the footer bar
      const t = g.tall ? 0.1 : g.wide ? 0.16 : 0.1;
      poly(ctx, W, H, [[1, barTop - t], [1, barTop], [0.42, barTop], [0.62, barTop - t * 0.35]], p.accent);
      poly(ctx, W, H, [[1, barTop - t * 0.55], [1, barTop], [0.52, barTop], [0.7, barTop - t * 0.2]], '#d2561a');
      poly(ctx, W, H, [[0, barTop - t * 0.5], [0, barTop], [0.3, barTop], [0.12, barTop - t * 0.18]], 'rgba(228,98,28,0.95)');
    },
    border(ctx, W, H, p, u) {
      ctx.strokeStyle = rgba(p.accent, 0.55);
      ctx.lineWidth = u * 0.003;
      ctx.strokeRect(u * 0.016, u * 0.016, W - u * 0.032, H - u * 0.032);
    },
  },

  /* 2 ───────────────────────────────────────────── Hidden Riches (cave of light, full picture) */
  {
    id: 'hidden-riches',
    greeting: "Today's Promise",
    name: 'Hidden Riches',
    sub: 'Cave of Gold',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#5c1f05', bg2: '#c8590f', bg3: '#ffb347', accent: '#ffcc4d', accent2: '#ffe9a8',
      text: '#ffffff', sub: '#f6e7c4', emph: '#ffd23c', ref: '#ffffff', head: '#ffcc4d',
      tag: '#8a4a22', tagText: '#ffffff', badge: '#8a4a22', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe9a8',
    },
    fonts: { en: 'Oswald', te: 'Anek Telugu', hi: 'Hind', heading: 'Montserrat' },
    poster: {
      hero: ['en', 'te', 'hi'],
      upper: true,
      scene: 'cave',
      cap: 0.105,
      ranks: [1, 0.6, 0.52],
      heroLh: { en: 1.08 },
      fx: { shadow: true, stroke: 'rgba(25,10,0,0.55)', strokeW: 0.06 },
      art: { shade: [0.25, 0.06, 0.6] },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => scenicLayout(g, { sy: 0.3, sh: 0.34, vy: 0.26, vh: 0.3 }),
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg2], [1, p.bg1]]);
    },
    motif(ctx, W, H) {
      vignette(ctx, W, H, 0.32);
    },
    border: noop,
  },

  /* 3 ───────────────────────────────────────────── Shepherd's Meadow (sunset pasture) */
  {
    id: 'shepherd-meadow',
    greeting: "Today's Promise",
    name: "Shepherd's Meadow",
    sub: 'Sunset Pasture',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#2a7a30', bg2: '#74bd4c', bg3: '#ffb35a', accent: '#ffd23c', accent2: '#fff0b0',
      text: '#ffffff', sub: '#fff3dc', emph: '#ffc928', ref: '#fff3dc', head: '#ffd23c',
      tag: '#8a4a22', tagText: '#ffffff', badge: '#8a4a22', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#fff0b0',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'meadow',
      cap: 0.105,
      ranks: [1, 0.55, 0.5],
      fx: { shadow: true, stroke: 'rgba(40,15,0,0.45)', strokeW: 0.05 },
      art: { shade: [0.14, 0.14, 0.45] },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => scenicLayout(g, { sy: 0.34, sh: 0.3, vy: 0.3, vh: 0.28 }),
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg2], [1, p.bg1]]);
    },
    motif(ctx, W, H) {
      vignette(ctx, W, H, 0.2);
    },
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Ocean Promise (sea sunset over deep blue) */
  {
    id: 'ocean-promise',
    greeting: "Daily Promise",
    name: 'Ocean Promise',
    sub: 'Deep Blue & Gold',
    group: 'poster',
    dark: true,
    frame: 'rect',
    divider: 'diamond',
    pal: {
      bg1: '#050f2e', bg2: '#0a2a7a', bg3: '#1d5bd6', accent: '#ffd21a', accent2: '#ffe67a',
      text: '#ffffff', sub: '#d4e3ff', emph: '#ffd21a', ref: '#ffd21a', head: '#ffd21a',
      tag: '#f28c1e', tagText: '#ffffff', badge: '#f28c1e', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd21a',
    },
    fonts: { en: 'Dancing Script', te: 'Anek Telugu', hi: 'Hind', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'sea',
      cap: 0.115,
      ranks: [1, 0.6, 0.52],
      fx: { shadow: true, shadowColor: 'rgba(0,10,40,0.6)' },
      art: {},
      person: { border: '#ffffff', borderW: 0.009, gold: false },
      layout(g) {
        const { box } = g;
        if (g.tall) {
          return {
            art: { shape: 'rect', ...box(0, 0, 1, 0.4) },
            tag: { ...box(0.05, 0.03, 0.46, 0.04), style: 'pill', italic: true },
            date: { ...box(0.62, 0.03, 0.33, 0.035), style: 'pill' },
            verse: { ...box(0.07, 0.43, 0.86, 0.28), align: 'center' },
            person: { shape: 'rect', ...box(0.72, 0.75, 0.23, 0.11) },
            name: { ...box(0.07, 0.76, 0.6, 0.075), align: 'left' },
            contact: { ...box(0.06, 0.925, 0.9, 0.03), align: 'left', icons: true },
            church: { ...box(0.06, 0.96, 0.9, 0.03), align: 'left', maxLines: 1 },
          };
        }
        if (g.wide) {
          return {
            art: { shape: 'rect', ...box(0, 0, 0.4, 1) },
            tag: { ...box(0.45, 0.06, 0.2, 0.1), style: 'pill', italic: true },
            date: { ...box(0.72, 0.065, 0.2, 0.08), style: 'pill' },
            verse: { ...box(0.45, 0.2, 0.5, 0.44), align: 'left' },
            person: { shape: 'rect', ...box(0.82, 0.62, 0.14, 0.24) },
            name: { ...box(0.45, 0.68, 0.34, 0.12), align: 'left' },
            contact: { ...box(0.45, 0.87, 0.5, 0.05), align: 'left', icons: true },
            church: { ...box(0.45, 0.93, 0.5, 0.05), align: 'left', maxLines: 1 },
          };
        }
        return {
          art: { shape: 'rect', ...box(0, 0, 1, 0.47) },
          tag: { ...box(0.04, 0.035, 0.36, 0.075), style: 'pill', italic: true },
          date: { ...box(0.62, 0.04, 0.34, 0.06), style: 'pill' },
          verse: { ...box(0.06, 0.5, 0.88, 0.26), align: 'center' },
          person: { shape: 'rect', ...box(0.76, 0.735, 0.2, 0.2) },
          name: { ...box(0.06, 0.79, 0.64, 0.09), align: 'left' },
          contact: { ...box(0.05, 0.9, 0.68, 0.045), align: 'left', icons: true },
          church: { ...box(0.05, 0.95, 0.9, 0.04), align: 'left', maxLines: 1 },
        };
      },
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg3], [0.5, p.bg2], [1, p.bg1]]);
      glow(ctx, W * 0.5, H * 0.5, Math.max(W, H) * 0.6, '#4aa3ff', 0.25);
      bokeh(ctx, W, H, 18, 4, '#7fc4ff', Math.min(W, H) * 0.01, Math.min(W, H) * 0.04, 0.2);
    },
    motif(ctx, W, H, p, plan) {
      sparkles(ctx, W, H, 26, 8, '#bfe0ff', Math.min(W, H) * 0.01, 0.5, 1);
    },
    border(ctx, W, H, p, u, plan) {
      // wavy edge where the picture meets the blue (drawn over the picture)
      const a = plan?.lay?.art;
      if (!a) return;
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, p.bg3);
      grad.addColorStop(0.5, p.bg2);
      grad.addColorStop(1, p.bg1);
      const amp = u * 0.022;
      const f = (t) => Math.sin(t * TAU * 1.1 + 0.8) * amp;
      ctx.save();
      ctx.beginPath();
      if (plan.g.wide) {
        const edge = a.x + a.w;
        ctx.moveTo(W, 0);
        for (let y = 0; y <= H; y += H / 60) ctx.lineTo(edge + f(y / H), y);
        ctx.lineTo(W, H);
      } else {
        const edge = a.y + a.h;
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += W / 60) ctx.lineTo(x, edge + f(x / W));
        ctx.lineTo(W, H);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.shadowColor = rgba(p.accent2, 0.9);
      ctx.shadowBlur = u * 0.02;
      ctx.strokeStyle = rgba(p.accent2, 0.75);
      ctx.lineWidth = u * 0.0035;
      ctx.beginPath();
      if (plan.g.wide) {
        const edge = a.x + a.w;
        for (let y = 0; y <= H; y += H / 60) ctx.lineTo(edge + f(y / H), y);
      } else {
        const edge = a.y + a.h;
        for (let x = 0; x <= W; x += W / 60) ctx.lineTo(x, edge + f(x / W));
      }
      ctx.stroke();
      ctx.restore();
    },
  },

  /* 5 ───────────────────────────────────────────── Crimson Prism (triangle frame on burgundy facets) */
  {
    id: 'crimson-prism',
    greeting: "Today's God's Word",
    name: 'Crimson Prism',
    sub: 'Burgundy & Gold',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#2a080d', bg2: '#4d1218', bg3: '#7a2a22', accent: '#f0b73c', accent2: '#ffd97a',
      text: '#ffffff', sub: '#f3d9c3', emph: '#ffcf3d', ref: '#ffcf3d', head: '#f0b73c',
      tag: '#f0b73c', tagText: '#f7d27a', badge: '#f0b73c', badgeText: '#3a0d12', badgeRing: '#ffd97a',
      barText: '#3a0d12', nameColor: '#3a0d12', roleColor: '#8a1c28',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbGold',
      cap: 0.105,
      ranks: [1, 0.58, 0.5],
      emphGradient: true,
      fx: { shadow: true, tagShadow: true },
      art: { ring: [{ color: '#ffffff', w: 0.013, e: 0 }, { color: '#f0b73c', w: 0.004, e: 0.016 }] },
      person: { border: '#f0b73c', borderW: 0.007 },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            tag: { ...box(0.07, 0.03, 0.62, 0.04), style: 'plain', align: 'left', italic: true },
            date: { ...box(0.62, 0.03, 0.31, 0.03), style: 'text', align: 'right' },
            art: { shape: 'triangle', rot: -0.1, ...box(0.08, 0.08, 0.84, 0.36) },
            verse: { ...box(0.07, 0.47, 0.86, 0.3), align: 'center' },
            person: { shape: 'circle', ...circ(0.14, 0.915, 0.19) },
            name: { ...box(0.28, 0.9, 0.34, 0.05), align: 'left' },
            church: { ...box(0.28, 0.95, 0.68, 0.03), align: 'left', maxLines: 1, weight: 600 },
          };
        }
        if (g.wide) {
          return {
            tag: { ...box(0.04, 0.04, 0.4, 0.09), style: 'plain', align: 'left', italic: true },
            date: { ...box(0.04, 0.14, 0.3, 0.06), style: 'text', align: 'left', color: 'accent2' },
            art: { shape: 'triangle', rot: -0.08, ...box(0.04, 0.22, 0.34, 0.62) },
            verse: { ...box(0.42, 0.12, 0.53, 0.56), align: 'left' },
            person: { shape: 'circle', ...circ(0.075, 0.895, 0.15) },
            name: { ...box(0.15, 0.9, 0.24, 0.08), align: 'left' },
            church: { ...box(0.42, 0.9, 0.53, 0.07), align: 'left', maxLines: 1, weight: 600 },
          };
        }
        return {
          tag: { ...box(0.06, 0.035, 0.6, 0.055), style: 'plain', align: 'left', italic: true },
          date: { ...box(0.64, 0.04, 0.3, 0.04), style: 'text', align: 'right' },
          art: { shape: 'triangle', rot: -0.1, ...box(0.12, 0.1, 0.76, 0.5) },
          verse: { ...box(0.06, 0.63, 0.88, 0.22), align: 'center' },
          person: { shape: 'circle', ...circ(0.12, 0.905, 0.16) },
          name: { ...box(0.25, 0.915, 0.31, 0.065), align: 'left' },
          church: { ...box(0.58, 0.93, 0.39, 0.05), align: 'right', maxLines: 2, weight: 600 },
        };
      },
    },
    base(ctx, W, H, p, plan) {
      vfill(ctx, W, H, [[0, p.bg2], [1, p.bg1]]);
      const u = Math.min(W, H);
      poly(ctx, W, H, [[0, 0], [0.6, 0], [0.28, 0.4]], 'rgba(255,255,255,0.035)');
      poly(ctx, W, H, [[0.6, 0], [1, 0], [1, 0.55]], 'rgba(0,0,0,0.18)');
      poly(ctx, W, H, [[0, 0.25], [0.28, 0.4], [0, 0.78]], 'rgba(0,0,0,0.16)');
      poly(ctx, W, H, [[1, 0.55], [0.35, 0.95], [1, 1]], 'rgba(255,255,255,0.05)');
      poly(ctx, W, H, [[0.28, 0.4], [0.6, 0], [1, 0.55], [0.5, 0.7]], 'rgba(255,170,90,0.05)');
      ctx.strokeStyle = rgba(p.accent, 0.3);
      ctx.lineWidth = u * 0.0025;
      ctx.beginPath();
      ctx.moveTo(0.28 * W, 0.4 * H);
      ctx.lineTo(0.6 * W, 0);
      ctx.moveTo(0.28 * W, 0.4 * H);
      ctx.lineTo(0, 0.78 * H);
      ctx.moveTo(1 * W, 0.55 * H);
      ctx.lineTo(0.35 * W, 0.95 * H);
      ctx.stroke();
      const g = plan.g;
      const top = g.tall ? 0.885 : g.wide ? 0.87 : 0.895;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, top * H, W, H - top * H);
      ctx.fillStyle = p.accent;
      ctx.fillRect(0, top * H, W, Math.max(3, H * 0.006));
    },
    motif(ctx, W, H, p) {
      sparkles(ctx, W, H, 34, 12, p.accent2, Math.min(W, H) * 0.012, 0.02, 0.85);
    },
    border: noop,
  },

  /* 6 ───────────────────────────────────────────── Rose Ribbon (blush pink, date pennant, wine band) */
  {
    id: 'rose-ribbon',
    greeting: "Daily Promise",
    name: 'Rose Ribbon',
    sub: 'Blush & Wine',
    group: 'poster',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#ffd9d6', bg2: '#ffe6e1', bg3: '#fff6f3', accent: '#e0a537', accent2: '#ffd27a',
      text: '#7a1038', sub: '#2f2a5a', emph: '#ef6a1a', ref: '#b4531e', head: '#7a1038',
      tag: '#f07a1a', tagText: '#ffffff', badge: '#f07a1a', badgeText: '#ffffff', badgeRing: '#b8561a',
      barText: '#ffffff', nameColor: '#ffe9c2', roleColor: '#ffd27a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Playfair Display' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'blossoms',
      cap: 0.11,
      ranks: [1, 0.55, 0.5],
      emphGradient: true,
      art: { shadow: true, ring: [{ color: '#ffffff', w: 0.01, e: 0 }] },
      person: { border: '#ffe2a8', borderW: 0.009, gold: false },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            date: { ...box(0.05, 0, 0.2, 0.12), style: 'pennant' },
            art: { shape: 'rounded', ...box(0.1, 0.13, 0.8, 0.31) },
            verse: { ...box(0.07, 0.46, 0.86, 0.26), align: 'center' },
            tag: { ...box(0.3, 0.035, 0.4, 0.035), style: 'pill', italic: true },
            person: { shape: 'circle', ...circ(0.17, 0.875, 0.17) },
            church: { ...box(0.4, 0.8, 0.57, 0.06), align: 'center', maxLines: 2, italic: true },
            name: { ...box(0.4, 0.868, 0.57, 0.04), align: 'center' },
            contact: { ...box(0.4, 0.925, 0.57, 0.03), align: 'center', icons: true },
          };
        }
        if (g.wide) {
          return {
            date: { ...box(0.03, 0, 0.075, 0.3), style: 'pennant' },
            art: { shape: 'rounded', ...box(0.6, 0.07, 0.36, 0.6) },
            verse: { ...box(0.13, 0.17, 0.44, 0.48), align: 'left' },
            tag: { ...box(0.14, 0.05, 0.2, 0.09), style: 'pill', italic: true },
            person: { shape: 'circle', ...circ(0.1, 0.84, 0.2) },
            church: { ...box(0.22, 0.76, 0.74, 0.08), align: 'center', maxLines: 1, italic: true },
            name: { ...box(0.22, 0.845, 0.74, 0.085), align: 'center' },
            contact: { ...box(0.22, 0.935, 0.74, 0.045), align: 'center', icons: true },
          };
        }
        return {
          date: { ...box(0.045, 0, 0.15, 0.21), style: 'pennant' },
          art: { shape: 'rounded', ...box(0.57, 0.1, 0.4, 0.5) },
          verse: { ...box(0.07, 0.25, 0.5, 0.35), align: 'left' },
          tag: { ...box(0.25, 0.04, 0.3, 0.06), style: 'pill', italic: true },
          person: { shape: 'circle', ...circ(0.13, 0.865, 0.2) },
          church: { ...box(0.35, 0.765, 0.62, 0.085), align: 'center', maxLines: 2, italic: true },
          name: { ...box(0.35, 0.855, 0.62, 0.05), align: 'center' },
          contact: { ...box(0.35, 0.92, 0.62, 0.045), align: 'center', icons: true },
        };
      },
    },
    base(ctx, W, H, p, plan) {
      vfill(ctx, W, H, [[0, p.bg3], [0.5, p.bg2], [1, p.bg1]]);
      bokeh(ctx, W, H, 16, 14, '#ffffff', Math.min(W, H) * 0.03, Math.min(W, H) * 0.1, 0.5);
      // wine-brown band with a gold stripe
      const g = plan.g;
      const y = g.tall ? 0.79 : g.wide ? 0.74 : 0.755;
      const amp = H * (g.wide ? 0.035 : 0.022);
      const band = ctx.createLinearGradient(0, y * H, 0, H);
      band.addColorStop(0, '#d0642a');
      band.addColorStop(1, '#8c2a12');
      wavePath(ctx, W, y * H - H * 0.014, amp, 0.6, H);
      ctx.fillStyle = p.accent;
      ctx.fill();
      wavePath(ctx, W, y * H, amp, 0.6, H);
      ctx.fillStyle = band;
      ctx.fill();
      ctx.strokeStyle = rgba('#ffe2a8', 0.45);
      ctx.lineWidth = Math.max(1.5, H * 0.002);
      wavePath(ctx, W, y * H + H * 0.012, amp, 0.6, H + 5);
      ctx.stroke();
    },
    motif(ctx, W, H, p, plan) {
      // polka dots, bottom-left of the pink area
      const u = Math.min(W, H);
      const r = rng(5);
      ctx.fillStyle = rgba('#ffffff', 0.7);
      for (let i = 0; i < 46; i++) {
        const x = r() * W * 0.3;
        const y = H * (0.55 + r() * 0.2);
        ctx.beginPath();
        ctx.arc(x, y, u * (0.003 + r() * 0.004), 0, TAU);
        ctx.fill();
      }
    },
    border: noop,
  },

  /* 7 ───────────────────────────────────────────── Emerald Panel (cream panel on forest green) */
  {
    id: 'emerald-panel',
    greeting: "Daily Promise",
    name: 'Emerald Panel',
    sub: 'Forest & Cream',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0a241c', bg2: '#143d30', bg3: '#1f5a46', accent: '#f0a63a', accent2: '#ffd28a',
      text: '#143d30', sub: '#3d4a42', emph: '#d9531e', ref: '#b8561a', head: '#f0a63a',
      tag: '#f07a1a', tagText: '#ffffff', badge: '#ffffff', badgeText: '#143d30', badgeRing: '#f0a63a',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd28a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Hind', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'olive',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      art: { shadow: true, ring: [{ color: '#fff4dc', w: 0.01, e: 0 }, { color: '#f0a63a', w: 0.004, e: 0.012 }] },
      person: { border: '#f0a63a', borderW: 0.008 },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            panel: box(0.05, 0.17, 0.9, 0.38),
            tag: { ...box(0.05, 0.04, 0.5, 0.045), style: 'pill', italic: true },
            date: { ...circ(0.85, 0.075, 0.2), style: 'circle' },
            art: { shape: 'rounded', ...box(0.05, 0.57, 0.9, 0.2) },
            verse: { ...box(0.1, 0.2, 0.8, 0.32), align: 'left' },
            person: { shape: 'circle', ...circ(0.16, 0.86, 0.2) },
            name: { ...box(0.3, 0.83, 0.6, 0.04), align: 'left' },
            church: { ...box(0.3, 0.875, 0.62, 0.04), align: 'left', maxLines: 1 },
            contact: { ...box(0.3, 0.925, 0.62, 0.03), align: 'left', icons: true },
            logo: circ(0.88, 0.8, 0.14),
          };
        }
        if (g.wide) {
          return {
            panel: box(0.03, 0.07, 0.56, 0.62),
            tag: { ...box(0.045, 0.02, 0.2, 0.075), style: 'pill', italic: true },
            date: { ...circ(0.9, 0.18, 0.2), style: 'circle' },
            art: { shape: 'rounded', ...box(0.62, 0.3, 0.34, 0.65) },
            verse: { ...box(0.06, 0.13, 0.5, 0.5), align: 'left' },
            person: { shape: 'circle', ...circ(0.085, 0.84, 0.22) },
            name: { ...box(0.15, 0.76, 0.4, 0.07), align: 'left' },
            church: { ...box(0.15, 0.835, 0.43, 0.07), align: 'left', maxLines: 1 },
            contact: { ...box(0.15, 0.915, 0.43, 0.055), align: 'left', icons: true },
            logo: circ(0.94, 0.07, 0.11),
          };
        }
        return {
          panel: box(0.03, 0.15, 0.6, 0.6),
          tag: { ...box(0.04, 0.035, 0.42, 0.075), style: 'pill', italic: true },
          date: { ...circ(0.85, 0.1, 0.18), style: 'circle' },
          art: { shape: 'rounded', ...box(0.65, 0.2, 0.31, 0.5) },
          verse: { ...box(0.07, 0.19, 0.5, 0.5), align: 'left' },
          person: { shape: 'circle', ...circ(0.13, 0.855, 0.2) },
          name: { ...box(0.26, 0.8, 0.5, 0.055), align: 'left' },
          church: { ...box(0.26, 0.865, 0.7, 0.055), align: 'left', maxLines: 1 },
          contact: { ...box(0.26, 0.93, 0.7, 0.045), align: 'left', icons: true },
          logo: circ(0.91, 0.8, 0.13),
        };
      },
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg3], [0.55, p.bg2], [1, p.bg1]]);
      ctx.strokeStyle = rgba('#ffffff', 0.035);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -H; x < W; x += 14) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + H, H);
      }
      ctx.stroke();
      glow(ctx, W * 0.85, H * 0.2, Math.max(W, H) * 0.5, '#5fd1a0', 0.14);
    },
    motif(ctx, W, H, p, plan) {
      const r = plan.lay.panel;
      if (!r) return;
      const u = Math.min(W, H);
      const rad = u * 0.05;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = u * 0.03;
      ctx.shadowOffsetY = u * 0.01;
      ctx.fillStyle = '#fff7e4';
      ctx.beginPath();
      ctx.moveTo(r.x + rad, r.y);
      ctx.lineTo(r.x + r.w - rad, r.y);
      ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + rad, rad);
      ctx.lineTo(r.x + r.w, r.y + r.h - rad * 4);
      ctx.arcTo(r.x + r.w, r.y + r.h, r.x + r.w - rad * 4, r.y + r.h, rad * 4);
      ctx.lineTo(r.x + rad, r.y + r.h);
      ctx.arcTo(r.x, r.y + r.h, r.x, r.y + r.h - rad, rad);
      ctx.lineTo(r.x, r.y + rad);
      ctx.arcTo(r.x, r.y, r.x + rad, r.y, rad);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = rgba(p.accent, 0.8);
      ctx.lineWidth = u * 0.0034;
      const inset = u * 0.012;
      ctx.beginPath();
      ctx.moveTo(r.x + rad + inset, r.y + inset);
      ctx.lineTo(r.x + r.w - rad - inset, r.y + inset);
      ctx.arcTo(r.x + r.w - inset, r.y + inset, r.x + r.w - inset, r.y + rad + inset, rad);
      ctx.lineTo(r.x + r.w - inset, r.y + r.h - rad * 4 - inset);
      ctx.arcTo(r.x + r.w - inset, r.y + r.h - inset, r.x + r.w - rad * 4 - inset, r.y + r.h - inset, rad * 4);
      ctx.lineTo(r.x + rad + inset, r.y + r.h - inset);
      ctx.arcTo(r.x + inset, r.y + r.h - inset, r.x + inset, r.y + r.h - rad - inset, rad);
      ctx.lineTo(r.x + inset, r.y + rad + inset);
      ctx.arcTo(r.x + inset, r.y + inset, r.x + rad + inset, r.y + inset, rad);
      ctx.closePath();
      ctx.stroke();
    },
    border: noop,
  },

  /* 8 ───────────────────────────────────────────── Walnut Facets (brown geometry, big portrait circle) */
  {
    id: 'walnut-facets',
    greeting: "Today's God's Word",
    name: 'Amber Facets',
    sub: 'Amber & Gold',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#b8420c', bg2: '#f08a1e', bg3: '#ffc247', accent: '#ffd05a', accent2: '#fff0a8',
      text: '#ffffff', sub: '#f0d9c4', emph: '#ffcf3d', ref: '#ffcf3d', head: '#e8b04a',
      tag: '#ffffff', tagText: '#ffffff', badge: '#e8b04a', badgeText: '#2c140c',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#e8b04a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Poppins' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbGold',
      cap: 0.11,
      ranks: [1, 0.55, 0.5],
      fx: { shadow: true, tagShadow: true },
      art: { ring: [{ color: '#e8b04a', w: 0.007, e: 0.008 }] },
      person: { border: '#e8b04a', borderW: 0.012 },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            tag: { ...box(0.06, 0.03, 0.5, 0.045), style: 'plain', align: 'left' },
            date: { ...box(0.06, 0.078, 0.5, 0.03), style: 'text', align: 'left', color: 'accent2' },
            logo: circ(0.88, 0.065, 0.15),
            art: { shape: 'circle', ...circ(0.5, 0.245, 0.46) },
            verse: { ...box(0.07, 0.435, 0.86, 0.34), align: 'center' },
            person: { shape: 'circle', ...circ(0.17, 0.895, 0.17) },
            name: { ...box(0.31, 0.84, 0.64, 0.05), align: 'left', script: true },
            church: { ...box(0.31, 0.895, 0.64, 0.04), align: 'left', maxLines: 1, color: 'accent2' },
            contact: { ...box(0.31, 0.945, 0.64, 0.03), align: 'left', icons: true },
          };
        }
        if (g.wide) {
          return {
            tag: { ...box(0.04, 0.04, 0.3, 0.08), style: 'plain', align: 'left' },
            date: { ...box(0.04, 0.13, 0.3, 0.05), style: 'text', align: 'left', color: 'accent2' },
            logo: circ(0.5, 0.1, 0.13),
            art: { shape: 'circle', ...circ(0.79, 0.4, 0.6) },
            verse: { ...box(0.05, 0.22, 0.56, 0.52), align: 'left' },
            person: { shape: 'circle', ...circ(0.09, 0.895, 0.19) },
            name: { ...box(0.17, 0.815, 0.45, 0.065), align: 'left', script: true },
            church: { ...box(0.17, 0.885, 0.45, 0.05), align: 'left', maxLines: 1, color: 'accent2' },
            contact: { ...box(0.17, 0.945, 0.45, 0.04), align: 'left', icons: true },
          };
        }
        return {
          tag: { ...box(0.05, 0.035, 0.4, 0.06), style: 'plain', align: 'left' },
          date: { ...box(0.05, 0.1, 0.4, 0.04), style: 'text', align: 'left', color: 'accent2' },
          art: { shape: 'circle', ...circ(0.74, 0.28, 0.4) },
          verse: { ...box(0.05, 0.2, 0.46, 0.5), align: 'left' },
          person: { shape: 'circle', ...circ(0.12, 0.875, 0.2) },
          name: { ...box(0.25, 0.785, 0.7, 0.06), align: 'left', script: true },
          church: { ...box(0.25, 0.85, 0.7, 0.05), align: 'left', maxLines: 1, color: 'accent2' },
          contact: { ...box(0.25, 0.915, 0.7, 0.045), align: 'left', icons: true },
        };
      },
    },
    base(ctx, W, H, p, plan) {
      vfill(ctx, W, H, [[0, p.bg3], [0.4, p.bg2], [1, p.bg1]]);
      poly(ctx, W, H, [[0, 0], [0.55, 0], [0, 0.5]], 'rgba(255,255,255,0.045)');
      poly(ctx, W, H, [[0.55, 0], [1, 0], [1, 0.4], [0.62, 0.22]], 'rgba(255,255,255,0.07)');
      poly(ctx, W, H, [[0, 0.5], [0.4, 0.62], [0, 1]], 'rgba(0,0,0,0.16)');
      poly(ctx, W, H, [[1, 0.4], [1, 1], [0.35, 1], [0.62, 0.55]], 'rgba(0,0,0,0.18)');
      poly(ctx, W, H, [[0.36, 1], [0.62, 0.55], [0.8, 1]], 'rgba(255,200,120,0.06)');
      const g = plan.g;
      const top = g.tall ? 0.8 : g.wide ? 0.78 : 0.745;
      ctx.fillStyle = '#6a2606';
      ctx.fillRect(0, top * H, W, H - top * H);
      ctx.fillStyle = p.accent;
      ctx.fillRect(0, top * H, W, Math.max(3, H * 0.004));
    },
    motif(ctx, W, H, p) {
      sparkles(ctx, W, H, 24, 3, p.accent2, Math.min(W, H) * 0.011, 0.02, 0.9);
    },
    border: noop,
  },

  /* 9 ───────────────────────────────────────────── Starlit Shepherd (night sky, sheep, star of Bethlehem) */
  {
    id: 'starlit-shepherd',
    greeting: "Today's Promise",
    name: 'Starlit Shepherd',
    sub: 'Midnight Blue',
    group: 'poster',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#050a24', bg2: '#14235c', bg3: '#27337f', accent: '#ffd36a', accent2: '#fff0b0',
      text: '#ffffff', sub: '#c9d4ff', emph: '#ffd36a', ref: '#ffd36a', head: '#ffd36a',
      tag: '#e2b04a', tagText: '#2b1b06', badge: '#ffd36a', badgeText: '#14235c',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd36a',
    },
    fonts: { en: 'Cinzel', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'night',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      fx: { shadow: true, shadowColor: 'rgba(0,0,30,0.7)' },
      art: { shade: [0, 0, 0.3] },
      person: { border: '#ffd36a', borderW: 0.008 },
      layout(g) {
        const { box, circ } = g;
        const base = { art: { shape: 'full' } };
        if (g.tall) {
          return {
            ...base,
            tag: { ...box(0.25, 0.04, 0.5, 0.04), style: 'pill' },
            date: { ...box(0.36, 0.09, 0.28, 0.03), style: 'pill' },
            verse: { ...box(0.08, 0.17, 0.84, 0.46), align: 'center' },
            person: { shape: 'circle', ...circ(0.17, 0.865, 0.18) },
            name: { ...box(0.31, 0.815, 0.64, 0.045), align: 'left' },
            church: { ...box(0.31, 0.865, 0.64, 0.035), align: 'left', maxLines: 1 },
            contact: { ...box(0.31, 0.915, 0.64, 0.03), align: 'left', icons: true },
            logo: circ(0.89, 0.06, 0.12),
          };
        }
        if (g.wide) {
          return {
            ...base,
            tag: { ...box(0.4, 0.05, 0.2, 0.09), style: 'pill' },
            date: { ...box(0.44, 0.16, 0.12, 0.06), style: 'pill' },
            verse: { ...box(0.18, 0.26, 0.64, 0.44), align: 'center' },
            person: { shape: 'circle', ...circ(0.1, 0.8, 0.22) },
            name: { ...box(0.18, 0.74, 0.3, 0.08), align: 'left' },
            church: { ...box(0.6, 0.83, 0.38, 0.07), align: 'right', maxLines: 1 },
            contact: { ...box(0.6, 0.91, 0.38, 0.055), align: 'right', icons: true },
            logo: circ(0.94, 0.12, 0.14),
          };
        }
        return {
          ...base,
          tag: { ...box(0.28, 0.04, 0.44, 0.065), style: 'pill' },
          date: { ...box(0.36, 0.12, 0.28, 0.042), style: 'pill' },
          verse: { ...box(0.08, 0.2, 0.84, 0.44), align: 'center' },
          person: { shape: 'circle', ...circ(0.15, 0.84, 0.2) },
          name: { ...box(0.28, 0.785, 0.5, 0.06), align: 'left' },
          church: { ...box(0.28, 0.855, 0.68, 0.05), align: 'left', maxLines: 1 },
          contact: { ...box(0.28, 0.915, 0.68, 0.045), align: 'left', icons: true },
          logo: circ(0.9, 0.1, 0.13),
        };
      },
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [1, p.bg3]]);
    },
    motif(ctx, W, H, p) {
      vignette(ctx, W, H, 0.3);
    },
    border: noop,
  },
];
