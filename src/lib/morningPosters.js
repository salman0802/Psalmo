// "Morning & Daily" poster templates - bright, scenic greeting posters for every day of the week.
// No ornamental frames or corner pieces: a full-bleed picture, a big greeting, the verse in the middle,
// and a small round photo with the name, church and contacts as the footer. Same engine as posters.js (draw/poster.js).

import { flyerLayout, footScrim, skyScrim, noop } from './styleKit.js';

const TEXT_FONTS = { en: 'Poppins', te: 'Anek Telugu', hi: 'Hind', heading: 'Poppins' };

export const MORNING_TEMPLATES = [
  /* 1 ───────────────────────────────────────────── Paddy Sunrise (turquoise sky, gold sun, green paddy, palms) */
  {
    id: 'mn-paddy',
    greeting: 'Good Morning',
    name: 'Paddy Sunrise',
    sub: 'Teal & Gold',
    group: 'morning',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0c6fa0', bg2: '#1fb0b4', bg3: '#ffe08a', accent: '#ffc83d', accent2: '#fff0a8',
      text: '#ffffff', sub: '#fff6d8', emph: '#ffe066', ref: '#ffe066', head: '#ffffff',
      tag: '#ff8a1c', tagText: '#ffffff', badge: '#ff8a1c', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe066',
    },
    fonts: TEXT_FONTS,
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'paddy',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(0,45,70,0.6)', tagShadow: true },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'center', tagColor: 'head' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg1;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      footScrim(ctx, W, H, plan, '6,64,44', 0.62);
    },
    border: noop,
  },

  /* 2 ───────────────────────────────────────────── Banana Leaf (cream and lime, big glossy leaves) */
  {
    id: 'mn-banana',
    greeting: 'Good Morning',
    name: 'Banana Leaf',
    sub: 'Fresh Green',
    group: 'morning',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#fffbe0', bg2: '#e6f9c9', bg3: '#bdecb4', accent: '#ff8a1c', accent2: '#ffd166',
      text: '#0f4d2a', sub: '#1d6b3c', emph: '#e8590c', ref: '#e8590c', head: '#0f7a3d',
      tag: '#ff8a1c', tagText: '#ffffff', badge: '#ff8a1c', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe6a0',
    },
    fonts: TEXT_FONTS,
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'tropical',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(255,255,255,0.75)' },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'center', tagColor: 'head' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg2;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      footScrim(ctx, W, H, plan, '12,96,50', 0.88);
    },
    border: noop,
  },

  /* 3 ───────────────────────────────────────────── Blue Sky Praise (deep blue sky, sun, cloud bank) */
  {
    id: 'mn-sky',
    greeting: 'Praise the Lord',
    name: 'Blue Sky Praise',
    sub: 'Sky & Clouds',
    group: 'morning',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#0757e8', bg2: '#1f8bff', bg3: '#bfeaff', accent: '#ffd23f', accent2: '#fff3a8',
      text: '#ffffff', sub: '#eaf6ff', emph: '#ffe14d', ref: '#ffe14d', head: '#ffffff',
      tag: '#ff6b35', tagText: '#ffffff', badge: '#ff6b35', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe14d',
    },
    fonts: TEXT_FONTS,
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'skyClouds',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(0,40,140,0.6)' },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'left', tag: 'pill', date: 'circle' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg1;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      footScrim(ctx, W, H, plan, '6,62,176', 0.72);
    },
    border: noop,
  },

  /* 4 ───────────────────────────────────────────── Wildflower Morning (pale sky, green hills, bright flowers) */
  {
    id: 'mn-bloom',
    greeting: 'Good Morning',
    name: 'Wildflower Morning',
    sub: 'Blush & Meadow',
    group: 'morning',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#8fd4ff', bg2: '#d6f0ff', bg3: '#ffd6c4', accent: '#ff4f9a', accent2: '#ffd23f',
      text: '#4a1566', sub: '#6b2a86', emph: '#e0176f', ref: '#c2145f', head: '#c2145f',
      tag: '#ff4f9a', tagText: '#ffffff', badge: '#e0176f', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe27a',
    },
    fonts: { ...TEXT_FONTS, heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'wildflowers',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(255,255,255,0.8)' },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'center', tagColor: 'head' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg2;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      footScrim(ctx, W, H, plan, '22,96,44', 0.8);
    },
    border: noop,
  },

  /* 5 ───────────────────────────────────────────── Golden Harvest (amber hills, wheat and crosses) */
  {
    id: 'mn-harvest',
    greeting: 'Blessed Sunday',
    name: 'Golden Harvest',
    sub: 'Amber Hills',
    group: 'morning',
    dark: false,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#ffeab4', bg2: '#ffc765', bg3: '#f2902c', accent: '#e8590c', accent2: '#ffd36a',
      text: '#4a1f06', sub: '#6b2f0b', emph: '#c2200a', ref: '#c2200a', head: '#8a2a06',
      tag: '#c2410c', tagText: '#ffffff', badge: '#c2410c', badgeText: '#ffffff', badgeRing: '#ffe2a0',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe08a',
    },
    fonts: { ...TEXT_FONTS, en: 'Montserrat', heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'golden',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(255,248,220,0.8)' },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'left', tag: 'pill', date: 'circle' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg2;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      footScrim(ctx, W, H, plan, '110,40,6', 0.78);
    },
    border: noop,
  },

  /* 6 ───────────────────────────────────────────── Lotus Dawn (rose-pink lake and lotus flowers) */
  {
    id: 'mn-lotus',
    greeting: 'Good Morning',
    name: 'Lotus Dawn',
    sub: 'Pink Lake',
    group: 'morning',
    dark: true,
    frame: 'circle',
    divider: 'diamond',
    pal: {
      bg1: '#7a1f8f', bg2: '#d6409f', bg3: '#ffd1a8', accent: '#ffd23f', accent2: '#ffe9a8',
      text: '#ffffff', sub: '#ffeaf6', emph: '#ffe14d', ref: '#ffe14d', head: '#ffffff',
      tag: '#ff8a1c', tagText: '#ffffff', badge: '#ff8a1c', badgeText: '#ffffff', badgeRing: '#ffffff',
      barText: '#ffffff', nameColor: '#ffffff', roleColor: '#ffe14d',
    },
    fonts: { ...TEXT_FONTS, heading: 'Montserrat' },
    poster: {
      hero: ['te', 'hi', 'en'],
      scene: 'lotus',
      cap: 0.11,
      ranks: [1, 0.6, 0.54],
      fx: { shadow: true, shadowColor: 'rgba(70,0,70,0.6)' },
      person: { border: '#ffffff', borderW: 0.008, gold: false },
      layout: (g) => flyerLayout(g, { variant: 'center', tagColor: 'head' }),
    },
    base(ctx, W, H, p) {
      ctx.fillStyle = p.bg1;
      ctx.fillRect(0, 0, W, H);
    },
    motif(ctx, W, H, p, plan) {
      skyScrim(ctx, W, H, '86,10,110', 0.42, 0.1, 0.72);
      footScrim(ctx, W, H, plan, '84,10,90', 0.6);
    },
    border: noop,
  },
];
