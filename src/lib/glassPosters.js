// "Glass" poster templates - frosted-glass cards floating over rich vector artwork.
// Same engine and element reference as posters.js (see draw/poster.js); the extra pieces are
//   layout().glass   - an array of panels {x,y,w,h, radius?, shape?} that blur what is behind them
//   tag/date style   - 'glass' (pill / calendar tile) and date 'glasspill'
//   poster.glass     - { tone: 'light'|'dark', alpha, tint, radius, blur } defaults for every panel

import { glow } from './draw/util.js';
import { sparkles, bokeh } from './draw/ornaments.js';
import { vfill } from './posters.js';

const noop = () => {};
const PHOTO_RING = { border: 'rgba(255,255,255,0.92)', borderW: 0.007, gold: false };

/* ------------------------------------------------------------------ layouts */

/** A verse card in the middle and a footer card for the preacher (Aurora Glass, Lotus Glass). */
function cardLayout(g) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      art: { shape: 'full' },
      glass: [box(0.06, 0.2, 0.88, 0.42), box(0.06, 0.66, 0.88, 0.2)],
      tag: { ...box(0.07, 0.055, 0.5, 0.04), style: 'glass', italic: true },
      date: { ...box(0.76, 0.04, 0.17, 0.1), style: 'glass' },
      logo: circ(0.665, 0.095, 0.1),
      verse: { ...box(0.1, 0.225, 0.8, 0.37), align: 'center' },
      person: { shape: 'circle', ...circ(0.2, 0.76, 0.23) },
      name: { ...box(0.36, 0.705, 0.56, 0.045), align: 'left' },
      church: { ...box(0.36, 0.757, 0.56, 0.04), align: 'left', maxLines: 1 },
      contact: { ...box(0.36, 0.805, 0.56, 0.03), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'full' },
      glass: [box(0.04, 0.19, 0.92, 0.5), box(0.04, 0.72, 0.92, 0.22)],
      tag: { ...box(0.06, 0.05, 0.22, 0.09), style: 'glass', italic: true },
      date: { ...box(0.31, 0.065, 0.26, 0.07), style: 'glasspill' },
      logo: circ(0.93, 0.1, 0.1),
      verse: { ...box(0.09, 0.22, 0.82, 0.44), align: 'center' },
      person: { shape: 'circle', ...circ(0.3, 0.83, 0.17) },
      name: { ...box(0.38, 0.745, 0.4, 0.07), align: 'left' },
      church: { ...box(0.38, 0.82, 0.4, 0.06), align: 'left', maxLines: 1 },
      contact: { ...box(0.38, 0.89, 0.4, 0.05), align: 'left', icons: true },
    };
  }
  return {
    art: { shape: 'full' },
    glass: [box(0.06, 0.2, 0.88, 0.44), box(0.06, 0.7, 0.88, 0.24)],
    tag: { ...box(0.06, 0.045, 0.46, 0.075), style: 'glass', italic: true },
    date: { ...box(0.76, 0.03, 0.18, 0.15), style: 'glass' },
    logo: circ(0.64, 0.1, 0.11),
    verse: { ...box(0.1, 0.22, 0.8, 0.4), align: 'center' },
    person: { shape: 'circle', ...circ(0.18, 0.82, 0.19) },
    name: { ...box(0.32, 0.735, 0.6, 0.07), align: 'left' },
    church: { ...box(0.32, 0.805, 0.6, 0.06), align: 'left', maxLines: 1 },
    contact: { ...box(0.32, 0.87, 0.6, 0.045), align: 'left', icons: true },
  };
}

/** One big glass sheet: the verse in the middle, the preacher in its footer row (Dawn Glass). */
function sheetLayout(g) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      art: { shape: 'full' },
      glass: [{ ...box(0.04, 0.27, 0.92, 0.69), radius: 0.06 }],
      date: { ...box(0.06, 0.04, 0.17, 0.1), style: 'glass' },
      logo: circ(0.335, 0.09, 0.11),
      tag: { ...box(0.45, 0.055, 0.49, 0.04), style: 'glass', italic: true },
      verse: { ...box(0.09, 0.3, 0.82, 0.44), align: 'center' },
      person: { shape: 'circle', ...circ(0.17, 0.865, 0.17) },
      name: { ...box(0.31, 0.82, 0.62, 0.045), align: 'left' },
      church: { ...box(0.31, 0.87, 0.62, 0.035), align: 'left', maxLines: 1 },
      contact: { ...box(0.31, 0.915, 0.62, 0.03), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'full' },
      glass: [{ ...box(0.47, 0.07, 0.5, 0.86), radius: 0.06 }],
      date: { ...box(0.05, 0.06, 0.11, 0.2), style: 'glass' },
      tag: { ...box(0.05, 0.3, 0.24, 0.09), style: 'glass', italic: true },
      logo: circ(0.925, 0.12, 0.09),
      verse: { ...box(0.5, 0.13, 0.44, 0.48), align: 'center' },
      person: { shape: 'circle', ...circ(0.545, 0.82, 0.2) },
      name: { ...box(0.62, 0.73, 0.32, 0.07), align: 'left' },
      church: { ...box(0.62, 0.8, 0.32, 0.06), align: 'left', maxLines: 1 },
      contact: { ...box(0.62, 0.865, 0.32, 0.05), align: 'left', icons: true },
    };
  }
  return {
    art: { shape: 'full' },
    glass: [{ ...box(0.05, 0.28, 0.9, 0.68), radius: 0.06 }],
    tag: { ...box(0.3, 0.06, 0.4, 0.07), style: 'glass', italic: true },
    date: { ...box(0.78, 0.05, 0.16, 0.16), style: 'glass' },
    logo: circ(0.88, 0.2, 0.1),
    verse: { ...box(0.09, 0.31, 0.82, 0.4), align: 'center' },
    person: { shape: 'circle', ...circ(0.15, 0.845, 0.19) },
    name: { ...box(0.28, 0.77, 0.65, 0.06), align: 'left' },
    church: { ...box(0.28, 0.832, 0.65, 0.045), align: 'left', maxLines: 1 },
    contact: { ...box(0.28, 0.885, 0.65, 0.04), align: 'left', icons: true },
  };
}

/** The dove flies over the top; a verse card below, the preacher in a footer row (Dove Glass). */
function doveLayout(g) {
  const { box, circ } = g;
  if (g.tall) {
    return {
      art: { shape: 'full' },
      glass: [box(0.06, 0.45, 0.88, 0.34)],
      tag: { ...box(0.27, 0.03, 0.46, 0.036), style: 'glass', italic: true },
      date: { ...box(0.3, 0.4, 0.4, 0.032), style: 'glasspill' },
      logo: circ(0.89, 0.1, 0.11),
      verse: { ...box(0.1, 0.47, 0.8, 0.3), align: 'center' },
      person: { shape: 'circle', ...circ(0.16, 0.89, 0.2) },
      name: { ...box(0.33, 0.86, 0.62, 0.045), align: 'left' },
      church: { ...box(0.33, 0.905, 0.62, 0.035), align: 'left', maxLines: 1 },
      contact: { ...box(0.33, 0.945, 0.62, 0.03), align: 'left', icons: true },
    };
  }
  if (g.wide) {
    return {
      art: { shape: 'full' },
      glass: [box(0.5, 0.08, 0.46, 0.6)],
      tag: { ...box(0.52, 0.1, 0.22, 0.085), style: 'glass', italic: true },
      date: { ...box(0.76, 0.1, 0.18, 0.075), style: 'glasspill' },
      logo: circ(0.07, 0.12, 0.1),
      verse: { ...box(0.52, 0.21, 0.42, 0.45), align: 'center' },
      person: { shape: 'circle', ...circ(0.54, 0.84, 0.2) },
      name: { ...box(0.6, 0.77, 0.36, 0.07), align: 'left' },
      church: { ...box(0.6, 0.84, 0.36, 0.06), align: 'left', maxLines: 1 },
      contact: { ...box(0.6, 0.905, 0.36, 0.05), align: 'left', icons: true },
    };
  }
  return {
    art: { shape: 'full' },
    glass: [box(0.06, 0.5, 0.88, 0.3)],
    tag: { ...box(0.28, 0.03, 0.44, 0.07), style: 'glass', italic: true },
    date: { ...box(0.32, 0.43, 0.36, 0.05), style: 'glasspill' },
    logo: circ(0.9, 0.1, 0.11),
    verse: { ...box(0.1, 0.515, 0.8, 0.27), align: 'center' },
    person: { shape: 'circle', ...circ(0.15, 0.9, 0.17) },
    name: { ...box(0.29, 0.835, 0.66, 0.055), align: 'left' },
    church: { ...box(0.29, 0.895, 0.66, 0.045), align: 'left', maxLines: 1 },
    contact: { ...box(0.29, 0.945, 0.66, 0.04), align: 'left', icons: true },
  };
}

/* ------------------------------------------------------------------ the templates */

export const GLASS_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Aurora Glass (northern lights, dark glass) */
  {
    id: 'glass-aurora',
    greeting: "Today's Promise",
    name: 'Aurora Glass',
    sub: 'Teal & Violet',
    group: 'glass',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#050a2c', bg2: '#0b3a63', bg3: '#2b1768', accent: '#5ef2d0', accent2: '#c8b6ff',
      text: '#ffffff', sub: '#dbe7ff', emph: '#7dffd9', ref: '#9ff5e0', head: '#9ff5e0',
      tag: '#5ef2d0', tagText: '#ffffff', badge: '#5ef2d0', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#9ff5e0',
    },
    fonts: { en: 'Montserrat', te: 'Anek Telugu', hi: 'Hind', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'aurora',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      fx: { shadow: true, shadowColor: 'rgba(0,10,40,0.55)' },
      glass: { tone: 'dark', alpha: 0.34, radius: 0.05 },
      person: PHOTO_RING,
      layout: cardLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.5, p.bg2], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 2 ───────────────────────────────────────────── Dawn Glass (sunrise peaks, light glass sheet) */
  {
    id: 'glass-dawn',
    greeting: "Today's God's Word",
    name: 'Dawn Glass',
    sub: 'Peach & Plum',
    group: 'glass',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#35338a', bg2: '#a95fa8', bg3: '#ffe2ac', accent: '#e0702f', accent2: '#ffb07a',
      text: '#2b1043', sub: '#3c2252', emph: '#c2410c', ref: '#8a3a1a', head: '#8a3a1a',
      tag: '#ffffff', tagText: '#34174d', badge: '#ffffff', badgeText: '#34174d',
      barText: '#34174d', nameColor: '#34174d', roleColor: '#9a4b1a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Rozha One', heading: 'Poppins' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'dawn',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      glass: { tone: 'light', alpha: 0.6, radius: 0.06 },
      person: PHOTO_RING,
      layout: sheetLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.5, p.bg2], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 3 ───────────────────────────────────────────── Dove Glass (sky, dove with olive branch) */
  {
    id: 'glass-dove',
    greeting: 'Peace be with you',
    name: 'Dove Glass',
    sub: 'Sky & Pearl',
    group: 'glass',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#3f8fe0', bg2: '#8cc8f5', bg3: '#e9f6ff', accent: '#e07a10', accent2: '#ffb347',
      text: '#0f2f66', sub: '#2a4a85', emph: '#d9600a', ref: '#1d4f9c', head: '#1d4f9c',
      tag: '#ffffff', tagText: '#0f2f66', badge: '#ffffff', badgeText: '#0f2f66',
      barText: '#0f2f66', nameColor: '#0f2f66', roleColor: '#2a62b8',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Hind', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'dove',
      cap: 0.105,
      ranks: [1, 0.58, 0.5],
      emphGradient: false,
      glass: { tone: 'light', alpha: 0.4, radius: 0.05 },
      person: { ...PHOTO_RING, border: '#ffffff' },
      layout: doveLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.5, p.bg2], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Midnight Glass (glowing orbs, one big dark card) */
  {
    id: 'glass-midnight',
    greeting: "Daily Promise",
    name: 'Midnight Glass',
    sub: 'Indigo & Gold',
    group: 'glass',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#070826', bg2: '#17104f', bg3: '#2d0f55', accent: '#ffd66b', accent2: '#ffe9a8',
      text: '#ffffff', sub: '#d9d4ff', emph: '#ffd66b', ref: '#ffd66b', head: '#ffd66b',
      tag: '#ffd66b', tagText: '#ffe9a8', badge: '#ffd66b', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffd66b',
    },
    fonts: { en: 'Cinzel', te: 'Ramabhadra', hi: 'Rozha One', heading: 'Poppins' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'orbs',
      cap: 0.1,
      ranks: [1, 0.56, 0.5],
      fx: { shadow: true, shadowColor: 'rgba(0,0,30,0.5)' },
      glass: { tone: 'dark', tint: '#1a1450', alpha: 0.3, radius: 0.07 },
      person: { border: '#ffd66b', borderW: 0.008, gold: false },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            art: { shape: 'full' },
            glass: [box(0.07, 0.06, 0.86, 0.88)],
            tag: { ...box(0.12, 0.085, 0.76, 0.035), style: 'plain', align: 'center', color: 'head', italic: true },
            date: { ...box(0.3, 0.127, 0.4, 0.03), style: 'text', align: 'center', color: 'accent2' },
            verse: { ...box(0.12, 0.2, 0.76, 0.5), align: 'center' },
            person: { shape: 'circle', ...circ(0.2, 0.825, 0.17) },
            name: { ...box(0.34, 0.775, 0.5, 0.045), align: 'left' },
            church: { ...box(0.34, 0.826, 0.5, 0.035), align: 'left', maxLines: 1, color: 'head' },
            contact: { ...box(0.34, 0.87, 0.5, 0.03), align: 'left', icons: true },
            logo: circ(0.84, 0.88, 0.09),
          };
        }
        if (g.wide) {
          return {
            art: { shape: 'full' },
            glass: [box(0.05, 0.08, 0.9, 0.84)],
            tag: { ...box(0.1, 0.12, 0.4, 0.09), style: 'plain', align: 'left', color: 'head', italic: true },
            date: { ...box(0.1, 0.215, 0.4, 0.06), style: 'text', align: 'left', color: 'accent2' },
            verse: { ...box(0.1, 0.3, 0.8, 0.38), align: 'center' },
            person: { shape: 'circle', ...circ(0.32, 0.81, 0.2) },
            name: { ...box(0.4, 0.72, 0.35, 0.07), align: 'left' },
            church: { ...box(0.4, 0.79, 0.35, 0.06), align: 'left', maxLines: 1, color: 'head' },
            contact: { ...box(0.4, 0.855, 0.35, 0.05), align: 'left', icons: true },
            logo: circ(0.9, 0.84, 0.09),
          };
        }
        return {
          art: { shape: 'full' },
          glass: [box(0.05, 0.05, 0.9, 0.9)],
          logo: circ(0.14, 0.095, 0.09),
          tag: { ...box(0.25, 0.075, 0.5, 0.065), style: 'plain', align: 'center', color: 'head', italic: true },
          date: { ...box(0.3, 0.145, 0.4, 0.05), style: 'text', align: 'center', color: 'accent2' },
          verse: { ...box(0.1, 0.24, 0.8, 0.42), align: 'center' },
          person: { shape: 'circle', ...circ(0.2, 0.81, 0.2) },
          name: { ...box(0.34, 0.735, 0.52, 0.06), align: 'left' },
          church: { ...box(0.34, 0.8, 0.52, 0.045), align: 'left', maxLines: 1, color: 'head' },
          contact: { ...box(0.34, 0.86, 0.52, 0.04), align: 'left', icons: true },
        };
      },
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg1], [0.5, p.bg2], [1, p.bg3]]);
    },
    motif: noop,
    border: noop,
  },

  /* 5 ───────────────────────────────────────────── Stained Glass (rose window + glass card) */
  {
    id: 'glass-stained',
    greeting: "Today's Promise",
    name: 'Stained Glass',
    sub: 'Jewel Tones',
    group: 'glass',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#14072a', bg2: '#2a0f4a', bg3: '#4a1a5e', accent: '#ffcf4a', accent2: '#ffe7a8',
      text: '#ffffff', sub: '#f1e6ff', emph: '#ffcf4a', ref: '#ffcf4a', head: '#ffcf4a',
      tag: '#ffcf4a', tagText: '#ffe7a8', badge: '#ffcf4a', badgeText: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffcf4a',
    },
    fonts: { en: 'Playfair Display', te: 'Noto Serif Telugu', hi: 'Noto Serif Devanagari', heading: 'Cinzel' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'stained',
      cap: 0.1,
      ranks: [1, 0.58, 0.5],
      fx: { shadow: true, shadowColor: 'rgba(10,0,30,0.55)' },
      art: { ring: [{ color: '#ffe7a8', w: 0.006, e: 0.006 }] },
      glass: { tone: 'dark', tint: '#10062a', alpha: 0.42, radius: 0.045 },
      person: { border: '#ffcf4a', borderW: 0.008, gold: false },
      layout(g) {
        const { box, circ } = g;
        if (g.tall) {
          return {
            art: { shape: 'arch', ...box(0.15, 0.075, 0.7, 0.34) },
            glass: [box(0.06, 0.475, 0.88, 0.31)],
            tag: { ...box(0.1, 0.022, 0.8, 0.04), style: 'plain', align: 'center', color: 'head', italic: true },
            date: { ...box(0.3, 0.428, 0.4, 0.032), style: 'glasspill' },
            logo: circ(0.92, 0.1, 0.1),
            verse: { ...box(0.1, 0.49, 0.8, 0.28), align: 'center' },
            person: { shape: 'circle', ...circ(0.17, 0.885, 0.22) },
            name: { ...box(0.34, 0.82, 0.6, 0.05), align: 'left' },
            church: { ...box(0.34, 0.875, 0.6, 0.04), align: 'left', maxLines: 1 },
            contact: { ...box(0.34, 0.925, 0.6, 0.035), align: 'left', icons: true },
          };
        }
        if (g.wide) {
          return {
            art: { shape: 'arch', ...box(0.04, 0.08, 0.24, 0.84) },
            glass: [box(0.32, 0.08, 0.64, 0.62)],
            tag: { ...box(0.34, 0.1, 0.28, 0.1), style: 'glass', italic: true },
            date: { ...box(0.68, 0.11, 0.25, 0.08), style: 'glasspill' },
            logo: circ(0.935, 0.86, 0.11),
            verse: { ...box(0.34, 0.22, 0.6, 0.46), align: 'center' },
            person: { shape: 'circle', ...circ(0.4, 0.84, 0.22) },
            name: { ...box(0.47, 0.76, 0.3, 0.07), align: 'left' },
            church: { ...box(0.47, 0.83, 0.3, 0.06), align: 'left', maxLines: 1 },
            contact: { ...box(0.47, 0.9, 0.3, 0.05), align: 'left', icons: true },
          };
        }
        return {
          art: { shape: 'arch', ...box(0.05, 0.06, 0.34, 0.62) },
          glass: [box(0.43, 0.06, 0.52, 0.64)],
          tag: { ...box(0.46, 0.08, 0.46, 0.07), style: 'glass', italic: true },
          logo: circ(0.12, 0.12, 0.1),
          verse: { ...box(0.46, 0.17, 0.46, 0.5), align: 'center' },
          person: { shape: 'circle', ...circ(0.13, 0.84, 0.2) },
          name: { ...box(0.26, 0.775, 0.46, 0.065), align: 'left' },
          church: { ...box(0.26, 0.845, 0.46, 0.055), align: 'left', maxLines: 1 },
          contact: { ...box(0.26, 0.905, 0.46, 0.045), align: 'left', icons: true },
          date: { ...box(0.76, 0.76, 0.18, 0.18), style: 'glass' },
        };
      },
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg3], [0.5, p.bg2], [1, p.bg1]]);
      const big = Math.max(W, H);
      glow(ctx, W * 0.1, H * 0.2, big * 0.55, '#e0344a', 0.45);
      glow(ctx, W * 0.92, H * 0.45, big * 0.55, '#2c6be0', 0.42);
      glow(ctx, W * 0.5, H * 0.95, big * 0.6, '#f4b92e', 0.4);
      glow(ctx, W * 0.85, H * 0.05, big * 0.4, '#8a35c4', 0.4);
      bokeh(ctx, W, H, 20, 6, '#ffd9a0', Math.min(W, H) * 0.02, Math.min(W, H) * 0.07, 0.16);
    },
    motif(ctx, W, H, p) {
      sparkles(ctx, W, H, 26, 5, p.accent2, Math.min(W, H) * 0.011, 0.02, 1);
    },
    border: noop,
  },

  /* 6 ───────────────────────────────────────────── Lotus Glass (pink dusk pond, light glass) */
  {
    id: 'glass-lotus',
    greeting: 'ఈరోజు దేవుని వాగ్దానం',
    name: 'Lotus Glass',
    sub: 'Pink & Teal',
    group: 'glass',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0d2f4a', bg2: '#8a6fb4', bg3: '#ffb08a', accent: '#c2185b', accent2: '#ff9ccc',
      text: '#0b3042', sub: '#26485a', emph: '#c2185b', ref: '#7a1f4a', head: '#7a1f4a',
      tag: '#ffffff', tagText: '#0b3042', badge: '#ffffff', badgeText: '#0b3042',
      barText: '#0b3042', nameColor: '#0b3042', roleColor: '#8a2a5a',
    },
    fonts: { en: 'Playfair Display', te: 'Anek Telugu', hi: 'Hind', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'lotus',
      cap: 0.105,
      ranks: [1, 0.56, 0.5],
      emphGradient: false,
      glass: { tone: 'light', tint: '#fff5fa', alpha: 0.4, radius: 0.05 },
      person: PHOTO_RING,
      layout: cardLayout,
    },
    base(ctx, W, H, p) {
      vfill(ctx, W, H, [[0, p.bg3], [0.5, p.bg2], [1, p.bg1]]);
    },
    motif: noop,
    border: noop,
  },
];
