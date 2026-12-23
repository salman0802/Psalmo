// "Poster style" renderer - the layouts seen on real South Indian church social-media posters:
// a huge headline with one highlighted word, an artwork picture, a date badge, a tag line
// ("Today's Promise"), the preacher's photo and a footer with church name, phone and handles.
//
// A poster template supplies   tpl.poster = { layout(g), scene, hero, art, person, fx, ... }
// and the usual base()/motif()/border(). layout(g) returns pixel rectangles for every element,
// so each template can arrange itself differently for story / square / portrait / wide.

import { clamp, rgba, mix, lighten, darken, rrPath, luminance, hex2rgb, TAU } from './util.js';
import { stack, wrapBalanced, setLetterSpacing, isIndic, measure } from './text.js';
import { drawCover, shapePath, drawPhotoFrame } from './frame.js';
import { LANG_STYLE, formatDateParts } from './lang.js';
import { SCENES } from './scenes.js';
import { drawGlass } from './glass.js';
import { drawPanel } from './panels.js';
import { gleam, glint, popColors } from './shine.js';

/** Gleam on a badge / tag / card, scaled by the "Shine & sparkle" amount. */
const gl = (ctx, plan, x, y, w, h, r, k = 1) => gleam(ctx, x, y, w, h, r, plan.cfg?.shine ?? 0, k);

/* ------------------------------------------------------------------ fonts */

const HERO_WEIGHT = {
  'Anek Telugu': 800,
  'Noto Sans Telugu': 700,
  'Noto Serif Telugu': 700,
  Mandali: 400,
  Ramabhadra: 400,
  Montserrat: 800,
  Oswald: 700,
  'Playfair Display': 800,
  Poppins: 700,
  Cinzel: 700,
  Hind: 700,
  'Rozha One': 400,
  'Noto Sans Devanagari': 700,
  'Noto Serif Devanagari': 700,
  'Dancing Script': 700,
  'Hind Guntur': 700,
  'Cormorant Garamond': 700,
  Caveat: 700,
  'Abril Fatface': 400,
  'Bebas Neue': 400,
  'Permanent Marker': 400,
  Righteous: 400,
  // single-weight Telugu faces: ask for 400 so the browser never fakes a smeared bold
  ...Object.fromEntries(
    ['Dhurjati', 'Gidugu', 'Gurajada', 'Lakki Reddy', 'Mallanna', 'NTR', 'Peddana', 'Ponnala', 'Ramaraja', 'Ravi Prakash', 'Sree Krushnadevaraya', 'Suranna', 'Suravaram', 'Tenali Ramakrishna', 'Timmana', 'Tiro Telugu', 'Sirivennela', 'Potti Sreeramulu', 'DM Serif Display', 'Great Vibes', 'Pacifico', 'Satisfy', 'Lobster', 'Anton', 'Archivo Black'].map((f) => [f, 400]),
  ),
};
const heroWeight = (f) => HERO_WEIGHT[f] ?? 700;
const bodyWeight = (f) => (heroWeight(f) <= 400 ? 400 : Math.min(heroWeight(f), 700));

/* ------------------------------------------------------------------ emphasis ( *word* ) */

/** Split text into words, remembering which were wrapped in *stars*. */
export function parseEmphasis(text) {
  const words = [];
  let cur = '';
  let curEm = false;
  let on = false;
  let marks = false;
  const flush = () => {
    if (cur) words.push({ t: cur, em: curEm });
    cur = '';
    curEm = false;
  };
  for (const ch of String(text || '')) {
    if (ch === '*') {
      on = !on;
      marks = true;
    } else if (/\s/.test(ch)) {
      if (ch === '\n') {
        flush();
        words.push({ t: '\n', em: false });
      } else flush();
    } else {
      cur += ch;
      if (on) curEm = true;
    }
  }
  flush();
  return { words, marks };
}

function autoEmphasis(words) {
  let best = -1;
  let len = 3;
  words.forEach((w, i) => {
    const n = [...w.t.replace(/[.,;:!?'"“”‘’।-]/g, '')].length;
    if (w.t !== '\n' && n > len) {
      len = n;
      best = i;
    }
  });
  if (best >= 0) words[best].em = true;
}

/** Re-attach emphasis flags to wrapped lines (a word broken across lines keeps its flag). */
function tokenise(lines, words) {
  const real = words.filter((w) => w.t !== '\n');
  let wi = 0;
  let used = 0;
  return lines.map((line) =>
    line
      .split(' ')
      .filter(Boolean)
      .map((t) => {
        const w = real[wi];
        if (w) {
          used += [...t].length;
          if (used >= [...w.t].length) {
            wi += 1;
            used = 0;
          }
        }
        return { t, em: !!w?.em };
      }),
  );
}

/* ------------------------------------------------------------------ small helpers */

function fitText(ctx, text, family, weight, w, h, { maxLines = 1, lh = 1.2, max = Infinity, ls = 0 } = {}) {
  let size = Math.min(max, h / (lh * (maxLines > 1 ? 1.15 : 1)));
  let lines = [text];
  for (let i = 0; i < 48; i++) {
    ctx.font = `${weight} ${size}px ${family}`;
    setLetterSpacing(ctx, ls * size);
    if (maxLines === 1) {
      lines = [text];
      if (measure(ctx, text) <= w && size * lh <= h + 0.5) break;
    } else {
      lines = wrapBalanced(ctx, text, w);
      if (lines.length <= maxLines && lines.length * size * lh <= h + 0.5) break;
    }
    size *= 0.94;
    if (size < 5) break;
  }
  return { size, lines };
}

function drawLines(ctx, lines, size, lh, rect, align, vAlign = 'middle') {
  const total = lines.length * size * lh;
  const y0 = vAlign === 'top' ? rect.y : rect.y + (rect.h - total) / 2;
  const x = align === 'left' ? rect.x : align === 'right' ? rect.x + rect.w : rect.x + rect.w / 2;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => ctx.fillText(ln, x, y0 + (i + 0.5) * size * lh));
}

const squareOf = (r) => {
  const d = Math.min(r.w, r.h);
  return { x: r.x + (r.w - d) / 2, y: r.y + (r.h - d) / 2, w: d, h: d };
};

const colorOf = (pal, key, fallback) => (key && pal[key]) || fallback;

/** Tight box around lines of text laid out inside `rect` (ctx.font must already be set). */
function textBox(ctx, lines, size, lh, rect, align) {
  const w = Math.min(rect.w, Math.max(size, ...lines.map((l) => measure(ctx, l))));
  const h = lines.length * size * lh;
  const x = align === 'left' ? rect.x : align === 'right' ? rect.x + rect.w - w : rect.x + (rect.w - w) / 2;
  return { x, y: rect.y + (rect.h - h) / 2, w, h };
}

/* ------------------------------------------------------------------ glass */

/** Glass options for this template; extra.radius is in px, extra.alphaScale thickens small chips. */
function glassOf(plan, extra = {}) {
  const G = plan.tpl.poster.glass || {};
  const { alphaScale = 1, ...rest } = extra;
  const dark = (rest.tone || G.tone) === 'dark';
  return {
    u: plan.u,
    tone: G.tone,
    tint: G.tint,
    blur: G.blur,
    radius: (G.radius ?? 0.045) * plan.u,
    ...rest,
    alpha: Math.min(0.85, (rest.alpha ?? G.alpha ?? (dark ? 0.36 : 0.3)) * alphaScale),
  };
}

/** Big frosted panels listed in layout().glass - cards, bottom sheets, rings behind the portrait. */
function drawGlassPanels(ctx, plan) {
  const list = plan.lay.glass;
  if (!list) return;
  (Array.isArray(list) ? list : [list]).forEach((r, i) => {
    const { radius, ...rect } = r;
    const done = plan.adj.begin(ctx, `glass${i}`, 'Glass card', r.shape === 'circle' ? squareOf(rect) : rect);
    const go = glassOf(plan, { shape: r.shape, ...(radius != null ? { radius: radius * plan.u } : {}) });
    drawGlass(ctx, rect, go);
    if (r.shape !== 'circle') gl(ctx, plan, rect.x, rect.y, rect.w, rect.h, go.radius, 0.8);
    done();
  });
}

/** Options for a solid card in this template. radiusPx overrides the template radius. */
function panelOf(plan, extra = {}, radiusPx) {
  const P = plan.tpl.poster.panel || {};
  const { radius, ...rest } = extra;
  const r = radiusPx ?? (radius ?? P.radius ?? 0.04) * plan.u;
  return { u: plan.u, W: plan.W, H: plan.H, res: plan.res || 1, ...P, ...rest, radius: r };
}

/** Cards listed in layout().panels - paper sheets, plaques, neumorphic plates, bento tiles. */
function drawPanels(ctx, plan, under = false) {
  const list = plan.lay.panels;
  if (!list) return;
  list.forEach((r, i) => {
    if (!!r.under !== under) return;
    const { x, y, w, h, under: _u, ...opt } = r;
    const rect = { x, y, w, h };
    const done = plan.adj.begin(ctx, `panel${i}`, 'Card', rect);
    const po = panelOf(plan, opt);
    drawPanel(ctx, rect, po);
    if (!po.rot && !under && po.gleam !== false) gl(ctx, plan, x, y, w, h, po.radius, 0.8);
    done();
  });
}

/* ------------------------------------------------------------------ headline effects */

function foilFill(ctx, colors, y, fs) {
  const g = ctx.createLinearGradient(0, y - fs * 0.55, 0, y + fs * 0.55);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

/**
 * One word of the headline with the template's effects: drop shadow, 3D extrude, outline, engraving,
 * neon glow, chalk dust - then the face.
 */
function paintWord(ctx, text, x, y, fs, fill, fx, em) {
  const k = ctx.getTransform().a || 1;
  if (em && fx.hl) {
    // highlighter-pen swipe behind a marked word
    const w = ctx.measureText(text).width;
    ctx.save();
    ctx.fillStyle = fx.hl;
    rrPath(ctx, x - fs * 0.08, y - fs * 0.47, w + fs * 0.16, fs * 0.94, fs * 0.12);
    ctx.fill();
    ctx.restore();
  }
  const L = fx.lit;
  if (L) {
    // soft halo of light behind the lettering
    const rgb = (em ? L.emphRGB : L.haloRGB).join(',');
    ctx.save();
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = `rgba(${rgb},1)`;
    ctx.shadowColor = `rgba(${rgb},${Math.min(1, 0.8 * L.a)})`;
    ctx.shadowBlur = fs * 0.95 * k; // wide bloom
    ctx.fillText(text, x, y);
    ctx.shadowColor = `rgba(${rgb},${Math.min(1, 1.1 * L.a)})`;
    ctx.shadowBlur = fs * 0.46 * k; // body of the glow
    ctx.fillText(text, x, y);
    ctx.fillText(text, x, y);
    ctx.shadowColor = `rgba(${rgb},${Math.min(1, 0.95 * L.a)})`;
    ctx.shadowBlur = fs * 0.14 * k; // tight rim
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  if (fx.shadow) {
    ctx.shadowColor = fx.shadowColor || 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = fs * 0.12;
    ctx.shadowOffsetY = fs * 0.045;
  }
  if (fx.extrude) {
    const e = fx.extrude;
    const n = e.steps || 16;
    const d = (e.depth ?? 0.075) * fs;
    const dx = e.dx ?? 0.6;
    const dy = e.dy ?? 0.8;
    const sc = ctx.shadowColor;
    for (let i = n; i >= 1; i--) {
      const t = i / n;
      ctx.shadowColor = i === n ? sc : 'transparent';
      ctx.fillStyle = mix(e.color, e.far || darken(e.color, 0.4), t);
      ctx.fillText(text, x + dx * d * t, y + dy * d * t);
    }
    ctx.shadowColor = 'transparent';
  }
  if (fx.stroke) {
    ctx.strokeStyle = fx.stroke;
    ctx.lineWidth = fs * (fx.strokeW || 0.07);
    ctx.strokeText(text, x, y);
  }
  if (fx.emboss) {
    const e = fx.emboss;
    const d = (e.d ?? 0.024) * fs;
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = e.dark;
    ctx.fillText(text, x - d * 0.55, y - d * 0.8);
    ctx.fillStyle = e.light;
    ctx.fillText(text, x + d * 0.6, y + d);
  }
  if (fx.chalk) {
    ctx.shadowColor = 'transparent';
    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = fill;
    [[-0.014, -0.01], [0.013, 0.012], [0.004, -0.017]].forEach(([jx, jy]) => ctx.fillText(text, x + jx * fs, y + jy * fs));
    ctx.restore();
  }
  if (fx.glow) {
    const col = em && fx.glow.emph ? fx.glow.emph : fx.glow.color;
    const blur = fs * (fx.glow.blur ?? 0.32) * k;
    ctx.shadowColor = col;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = blur;
    ctx.fillStyle = col;
    ctx.fillText(text, x, y);
    ctx.fillText(text, x, y);
    ctx.shadowBlur = blur * 0.3;
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  } else {
    let face = fill;
    if (L && L.lightText && typeof fill === 'string' && fill[0] === '#') {
      // light lettering: bright top edge, warm gold toward the baseline
      const g = ctx.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
      g.addColorStop(0, mix(fill, '#ffffff', 0.95 * L.a));
      g.addColorStop(0.45, fill);
      g.addColorStop(1, mix(fill, L.warm, 0.55 * L.a));
      face = g;
    }
    ctx.fillStyle = face;
    ctx.fillText(text, x, y);
  }
  ctx.shadowColor = 'transparent';
  if (L && em) {
    const w = ctx.measureText(text).width;
    ctx.save();
    glint(ctx, x + w - fs * 0.02, y - fs * 0.42, fs * 0.55, '255,255,255', Math.min(1, 1.1 * L.a), 0);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ social icons */

function iconYouTube(ctx, cx, cy, s) {
  rrPath(ctx, cx - s * 0.78, cy - s * 0.54, s * 1.56, s * 1.08, s * 0.3);
  ctx.fillStyle = '#ff1a1a';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.2, cy - s * 0.26);
  ctx.lineTo(cx + s * 0.34, cy);
  ctx.lineTo(cx - s * 0.2, cy + s * 0.26);
  ctx.closePath();
  ctx.fill();
}
function iconFacebook(ctx, cx, cy, s) {
  ctx.fillStyle = '#1877f2';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.58, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${s * 1.05}px Poppins, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('f', cx + s * 0.04, cy + s * 0.1);
}
function iconInstagram(ctx, cx, cy, s) {
  const g = ctx.createLinearGradient(cx - s * 0.55, cy + s * 0.6, cx + s * 0.55, cy - s * 0.6);
  g.addColorStop(0, '#feda75');
  g.addColorStop(0.35, '#fa7e1e');
  g.addColorStop(0.6, '#d62976');
  g.addColorStop(1, '#4f5bd5');
  rrPath(ctx, cx - s * 0.56, cy - s * 0.56, s * 1.12, s * 1.12, s * 0.3);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.11;
  rrPath(ctx, cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6, s * 0.17);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.14, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + s * 0.2, cy - s * 0.2, s * 0.045, 0, TAU);
  ctx.fill();
}
function iconWhatsApp(ctx, cx, cy, s) {
  ctx.fillStyle = '#25d366';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.58, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.1;
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.02, s * 0.31, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.36, cy + s * 0.38);
  ctx.lineTo(cx - s * 0.3, cy + s * 0.12);
  ctx.lineTo(cx - s * 0.1, cy + s * 0.3);
  ctx.closePath();
  ctx.fill();
}
const ICONS = { youtube: iconYouTube, facebook: iconFacebook, instagram: iconInstagram, whatsapp: iconWhatsApp };

/* ------------------------------------------------------------------ plan */

export function planPoster(ctx, cfg, c, tpl, pal, fonts, W, H) {
  const u = Math.min(W, H);
  const ratio = H / W;
  const cls = ratio >= 1.45 ? 'tall' : ratio <= 0.8 ? 'wide' : 'square';
  const g = {
    W,
    H,
    u,
    cls,
    tall: cls === 'tall',
    wide: cls === 'wide',
    square: cls === 'square',
    box: (x, y, w, h) => ({ x: x * W, y: y * H, w: w * W, h: h * H }),
    circ: (cx, cy, d) => ({ x: cx * W - (d * u) / 2, y: cy * H - (d * u) / 2, w: d * u, h: d * u }),
  };
  const P = tpl.poster;
  const lay = P.layout(g);

  // verse entries in this template's reading order (hero language first)
  const order = P.hero || ['te', 'hi', 'en'];
  const entries = [];
  order.forEach((l) => {
    const text = (cfg.texts?.[l] || '').trim();
    if (!cfg.langs?.[l] || !text) return;
    const upper = P.upper && l === 'en';
    const parsed = parseEmphasis(upper ? text.toUpperCase() : text);
    if (!parsed.marks && cfg.emphasis !== false && P.autoEmph !== false && entries.length === 0) autoEmphasis(parsed.words);
    entries.push({
      lang: l,
      font: fonts[l],
      family: stack(fonts[l], fonts),
      words: parsed.words,
      plain: parsed.words.map((w) => w.t).join(' ').replace(/ ?\n ?/g, '\n'),
      label: cfg.showRef ? (cfg.labels?.[l] || '').trim() : '',
    });
  });
  const mainLang = entries[0]?.lang || 'en';
  return { poster: true, tpl, pal, fonts, c, u, W, H, cls, g, lay, entries, mainLang, verseRect: lay.verse, cfg };
}

/* ------------------------------------------------------------------ verse */

function layoutBlocks(ctx, plan, rect, size) {
  const { entries, tpl, u } = plan;
  const P = tpl.poster;
  const lhHero = { en: 1.14, te: 1.36, hi: 1.3, ...(P.heroLh || {}) };
  const blocks = [];
  let h = 0;
  entries.forEach((e, i) => {
    const rank = (P.ranks || [1, 0.56, 0.5])[i] ?? 0.5;
    const fs = size * rank * LANG_STYLE[e.lang].scale;
    const weight = i === 0 ? heroWeight(e.font) : bodyWeight(e.font);
    ctx.font = `${weight} ${fs}px ${e.family}`;
    setLetterSpacing(ctx, 0);
    const lines = wrapBalanced(ctx, e.plain, rect.w);
    const lh = i === 0 ? lhHero[e.lang] : Math.min(LANG_STYLE[e.lang].lh, lhHero[e.lang] + 0.1);
    const refSize = e.label ? clamp(fs * 0.4, u * 0.022, u * 0.05) : 0;
    const blockH = lines.length * fs * lh + (refSize ? refSize * 1.75 : 0);
    blocks.push({ e, i, fs, weight, lines, lh, refSize, y: h, h: blockH, tokens: tokenise(lines, e.words) });
    h += blockH + (i < entries.length - 1 ? size * 0.2 : 0);
  });
  return { h, blocks, size };
}

function fitBlocks(ctx, plan, rect) {
  const { u, tpl, cfg } = plan;
  const cap = u * (tpl.poster.cap || 0.12);
  const lo0 = u * 0.022;
  let best = layoutBlocks(ctx, plan, rect, cap);
  if (best.h > rect.h) {
    let lo = lo0;
    let hi = cap;
    best = layoutBlocks(ctx, plan, rect, lo);
    for (let i = 0; i < 10 && hi - lo > u * 0.0015; i++) {
      const mid = (lo + hi) / 2;
      const l = layoutBlocks(ctx, plan, rect, mid);
      if (l.h <= rect.h) {
        lo = mid;
        best = l;
      } else hi = mid;
    }
  }
  const sc = clamp(cfg.verseScale || 1, 0.5, 1.2);
  return Math.abs(sc - 1) > 0.001 ? layoutBlocks(ctx, plan, rect, clamp(best.size * sc, lo0, cap * 1.2)) : best;
}

function drawVerse(ctx, plan) {
  const spec = plan.lay.verse;
  if (!spec || !plan.entries.length) return;
  const { pal, tpl } = plan;
  const P = tpl.poster;
  const L = fitBlocks(ctx, plan, spec);
  const align = spec.align || 'center';
  const top = spec.vAlign === 'top' ? spec.y : Math.max(spec.y - spec.h * 0.04, spec.y + (spec.h - L.h) / 2);
  const emph = pal.emph || pal.accent;
  const x0 = align === 'left' ? spec.x : align === 'right' ? spec.x + spec.w : spec.x + spec.w / 2;
  const fx0 = P.fx || {};
  const amt = clamp(plan.cfg?.shine ?? 0, 0, 1);
  const lightText = luminance(pal.text || '#ffffff') > 0.55;
  const fx =
    amt > 0 && !fx0.glow && !fx0.chalk && !fx0.emboss
      ? {
          ...fx0,
          lit: {
            a: amt,
            lightText,
            haloRGB: lightText ? hex2rgb(lighten(pal.accent2 || pal.accent || '#ffe9a8', 0.25)) : [255, 255, 255],
            emphRGB: hex2rgb(lighten(emph, lightText ? 0.18 : 0.35)),
            warm: pal.accent2 || pal.accent || '#ffd27a',
          },
        }
      : fx0;
  const fxSub = fx.extrude ? { ...fx, extrude: null } : fx; // 3D lettering is for the headline only
  const done = plan.adj.begin(ctx, 'verse', 'Verse', { x: spec.x, y: top, w: spec.w, h: L.h });
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  let headEnd = null;
  L.blocks.forEach((b) => {
    const color = b.i === 0 ? pal.text : pal.sub;
    ctx.font = `${b.weight} ${b.fs}px ${b.e.family}`;
    setLetterSpacing(ctx, 0);
    const sp = measure(ctx, ' ');
    b.tokens.forEach((toks, li) => {
      const widths = toks.map((t) => measure(ctx, t.t));
      const lw = widths.reduce((a, v) => a + v, 0) + sp * Math.max(0, toks.length - 1);
      let x = align === 'left' ? x0 : align === 'right' ? x0 - lw : x0 - lw / 2;
      const y = top + b.y + (li + 0.5) * b.fs * b.lh;
      if (b.i === 0 && li === 0) headEnd = { x: align === 'left' ? x0 + lw : align === 'right' ? x0 : x0 + lw / 2, y: y - b.fs * 0.46, fs: b.fs };
      toks.forEach((t, ti) => {
        let fill = color;
        if (t.em) {
          if (P.emphGradient === false) fill = emph;
          else {
            const gr = ctx.createLinearGradient(0, y - b.fs * 0.55, 0, y + b.fs * 0.55);
            gr.addColorStop(0, lighten(emph, 0.38));
            gr.addColorStop(0.6, emph);
            gr.addColorStop(1, darken(emph, 0.12));
            fill = gr;
          }
        }
        ctx.textAlign = 'left';
        if (fx.foil && !t.em) fill = foilFill(ctx, fx.foil, y, b.fs);
        paintWord(ctx, t.t, x, y, b.fs, fill, b.i === 0 ? fx : fxSub, t.em);
        x += widths[ti] + sp;
      });
    });
    if (b.refSize && b.e.label) {
      const family = b.e.family;
      ctx.font = `700 ${b.refSize}px ${family}`;
      const label = align === 'left' ? `– ${b.e.label}` : b.e.label;
      ctx.fillStyle = pal.ref || emph;
      ctx.textAlign = align;
      if (fx.shadow) {
        ctx.shadowColor = fx.shadowColor || 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = b.refSize * 0.3;
      }
      ctx.fillText(label, x0, top + b.y + b.lines.length * b.fs * b.lh + b.refSize * 0.95);
      ctx.shadowColor = 'transparent';
    }
  });
  if (fx.lit && headEnd) glint(ctx, headEnd.x + headEnd.fs * 0.1, headEnd.y, headEnd.fs * 0.5, '255,255,255', Math.min(1, fx.lit.a), -0.2);
  ctx.restore();
  done();
}

/* ------------------------------------------------------------------ art */

function trianglePoints(r, e, rot) {
  const x = r.x - e;
  const y = r.y - e;
  const w = r.w + 2 * e;
  const h = r.h + 2 * e;
  const cx = x + w / 2;
  const cy = y + h * 0.58;
  const pts = [[cx, y], [x + w, y + h], [x, y + h]];
  return pts.map(([px, py]) => {
    const dx = px - cx;
    const dy = py - cy;
    return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)];
  });
}

function artPath(ctx, shape, r, e = 0, rot = 0) {
  const x = r.x - e;
  const y = r.y - e;
  const w = r.w + 2 * e;
  const h = r.h + 2 * e;
  if (shape === 'circle') {
    const d = Math.min(w, h);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, d / 2, 0, TAU);
  } else if (shape === 'rounded') {
    rrPath(ctx, x, y, w, h, Math.min(w, h) * 0.07);
  } else if (shape === 'arch') {
    shapePath(ctx, 'arch', x, y, w, h);
  } else if (shape === 'triangle') {
    const p = trianglePoints(r, e, rot);
    ctx.beginPath();
    p.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
}

export function drawArt(ctx, plan, assets) {
  const spec = plan.lay.art;
  const { cfg, tpl, pal, u, W, H } = plan;
  if (!spec || cfg.showArt === false) return;
  const P = tpl.poster;
  const style = P.art || {};
  const shape = spec.shape || 'rect';
  const r = shape === 'full' ? { x: 0, y: 0, w: W, h: H } : spec;
  const box = shape === 'circle' ? squareOf(r) : r;
  const rot = spec.rot || 0;
  const done = shape === 'full' ? () => {} : plan.adj.begin(ctx, 'art', 'Picture', box);

  if (style.shadow && shape !== 'full') {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = u * 0.04;
    ctx.shadowOffsetY = u * 0.014;
    artPath(ctx, shape, box, 0, rot);
    ctx.fillStyle = pal.bg1;
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  artPath(ctx, shape, box, 0, rot);
  ctx.clip();
  if (assets?.art) {
    const a = cfg.artAdj || {};
    drawCover(ctx, assets.art, box.x, box.y, box.w, box.h, a.zoom ?? 1, a.x ?? 0, a.y ?? 0);
  } else {
    (SCENES[P.scene] || SCENES.meadow)(ctx, box.x, box.y, box.w, box.h);
  }
  const sh = spec.shade || (shape === 'full' ? style.shade : null);
  if (sh) {
    const gr = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
    gr.addColorStop(0, `rgba(0,0,0,${sh[0]})`);
    gr.addColorStop(0.5, `rgba(0,0,0,${sh[1]})`);
    gr.addColorStop(1, `rgba(0,0,0,${sh[2]})`);
    ctx.fillStyle = gr;
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }
  if (cfg.artDim > 0) {
    ctx.fillStyle = `rgba(0,0,0,${cfg.artDim})`;
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }
  ctx.restore();

  if (shape !== 'full') {
    (style.ring || []).forEach((rg) => {
      ctx.save();
      ctx.lineJoin = 'round';
      artPath(ctx, shape, box, u * (rg.e || 0), rot);
      ctx.strokeStyle = rg.color === 'accent' ? pal.accent : rg.color === 'accent2' ? pal.accent2 : rg.color;
      ctx.lineWidth = u * rg.w;
      if (rg.dash) ctx.setLineDash(rg.dash.map((d) => d * u));
      ctx.stroke();
      ctx.restore();
    });
  }
  done();
}

/* ------------------------------------------------------------------ date + tag */

function drawDate(ctx, plan) {
  const spec = plan.lay.date;
  const { cfg, c, pal, fonts, u } = plan;
  if (!spec || !c.dateStr) return;
  const parts = formatDateParts(cfg, plan.mainLang);
  if (!parts) return;
  const fam = stack(fonts.heading, fonts);
  const ink = pal.badgeText || '#ffffff';
  const style = spec.style || 'circle';
  const pw = Math.min(spec.w, spec.h * 0.72);
  const box = style === 'circle' || style === 'glass' || style === 'panel' ? squareOf(spec) : style === 'pennant' ? { x: spec.x + (spec.w - pw) / 2, y: spec.y, w: pw, h: spec.h } : spec;
  const done = plan.adj.begin(ctx, 'date', 'Date', box);
  ctx.save();

  if (style === 'circle' || style === 'glass' || style === 'panel') {
    const r = squareOf(spec);
    const d = r.w;
    const cx = r.x + d / 2;
    const cy = r.y + d / 2;
    if (style === 'glass') {
      // a frosted calendar tile
      drawGlass(ctx, r, glassOf(plan, { radius: d * 0.26, alphaScale: 1.25, shadow: 0.8 }));
    } else if (style === 'panel') {
      drawPanel(ctx, r, panelOf(plan, { shadow: 0.85, ...spec.panel }, d * 0.2));
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = d * 0.12;
      ctx.shadowOffsetY = d * 0.04;
      ctx.fillStyle = pal.badge || '#141414';
      ctx.beginPath();
      ctx.arc(cx, cy, d / 2, 0, TAU);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.badgeRing ? rgba(pal.badgeRing, 0.95) : 'rgba(255,255,255,0.8)';
      ctx.lineWidth = d * 0.022;
      ctx.beginPath();
      ctx.arc(cx, cy, d / 2 - d * 0.045, 0, TAU);
      ctx.stroke();
    }
    gl(ctx, plan, r.x, r.y, d, d, style === 'circle' ? d / 2 : d * 0.22);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (parts.custom) {
      const f = fitText(ctx, parts.text, fam, 700, d * 0.72, d * 0.5, { maxLines: 3, lh: 1.15 });
      ctx.font = `700 ${f.size}px ${fam}`;
      drawLines(ctx, f.lines, f.size, 1.15, { x: cx - d * 0.36, y: cy - d * 0.25, w: d * 0.72, h: d * 0.5 }, 'center');
    } else {
      ctx.font = `800 ${d * 0.4}px ${fam}`;
      ctx.fillText(parts.day, cx, cy - d * 0.15);
      const m = fitText(ctx, parts.mon, fam, 700, d * 0.7, d * 0.22, { lh: 1, max: d * 0.2 });
      ctx.font = `700 ${m.size}px ${fam}`;
      ctx.fillText(parts.mon, cx, cy + d * 0.13);
      ctx.font = `600 ${d * 0.14}px ${fam}`;
      ctx.fillText(parts.year, cx, cy + d * 0.29);
    }
  } else if (style === 'pennant') {
    const w = Math.min(spec.w, spec.h * 0.72);
    const x = spec.x + (spec.w - w) / 2;
    const y = spec.y;
    const h = spec.h;
    const rod = w * 0.07;
    const gr = ctx.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, lighten(pal.badge, 0.12));
    gr.addColorStop(1, darken(pal.badge, 0.18));
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = w * 0.08;
    ctx.shadowOffsetY = w * 0.03;
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(x, y + rod);
    ctx.lineTo(x + w, y + rod);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w / 2, y + h - w * 0.2);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = rgba('#ffffff', 0.75);
    ctx.lineWidth = w * 0.014;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, y + rod + w * 0.06);
    ctx.lineTo(x + w * 0.94, y + rod + w * 0.06);
    ctx.lineTo(x + w * 0.94, y + h - w * 0.07);
    ctx.lineTo(x + w / 2, y + h - w * 0.27);
    ctx.lineTo(x + w * 0.06, y + h - w * 0.07);
    ctx.closePath();
    ctx.stroke();
    rrPath(ctx, x - w * 0.07, y, w * 1.14, rod, rod / 2);
    ctx.fillStyle = pal.badgeRing || '#e6b13a';
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = x + w / 2;
    if (parts.custom) {
      const f = fitText(ctx, parts.text, fam, 700, w * 0.76, h * 0.5, { maxLines: 4, lh: 1.15 });
      ctx.font = `700 ${f.size}px ${fam}`;
      drawLines(ctx, f.lines, f.size, 1.15, { x: cx - w * 0.38, y: y + rod + h * 0.1, w: w * 0.76, h: h * 0.55 }, 'center');
    } else {
      ctx.font = `600 ${w * 0.17}px ${fam}`;
      ctx.fillText(parts.year, cx, y + rod + h * 0.16);
      const m = fitText(ctx, parts.mon, fam, 700, w * 0.8, w * 0.24, { lh: 1, max: w * 0.22 });
      ctx.font = `700 ${m.size}px ${fam}`;
      ctx.fillText(parts.mon, cx, y + rod + h * 0.3);
      ctx.font = `800 ${w * 0.56}px ${fam}`;
      ctx.fillText(parts.day, cx, y + rod + h * 0.56);
    }
  } else if (style === 'stamp') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(spec.x, spec.y, spec.w, spec.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = u * 0.0032;
    ctx.strokeRect(spec.x + u * 0.003, spec.y + u * 0.003, spec.w - u * 0.006, spec.h - u * 0.006);
    gl(ctx, plan, spec.x, spec.y, spec.w, spec.h, 0, 0.7);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (parts.custom) {
      const f = fitText(ctx, parts.text, fam, 700, spec.w * 0.86, spec.h * 0.8, { maxLines: 2, lh: 1.12 });
      ctx.font = `700 ${f.size}px ${fam}`;
      drawLines(ctx, f.lines, f.size, 1.12, spec, 'center');
    } else {
      const top = `${parts.day} ${parts.mon}`;
      const a = fitText(ctx, top, fam, 600, spec.w * 0.86, spec.h * 0.3, { lh: 1, max: spec.h * 0.28 });
      ctx.font = `600 ${a.size}px ${fam}`;
      ctx.fillText(top, spec.x + spec.w / 2, spec.y + spec.h * 0.27);
      const b = fitText(ctx, parts.year, fam, 800, spec.w * 0.86, spec.h * 0.52, { lh: 1, max: spec.h * 0.5 });
      ctx.font = `800 ${b.size}px ${fam}`;
      ctx.fillText(parts.year, spec.x + spec.w / 2, spec.y + spec.h * 0.68);
    }
  } else {
    // 'pill', 'glasspill' and 'text'
    const pillish = style === 'pill' || style === 'glasspill' || style === 'panelpill';
    const f = fitText(ctx, parts.text, fam, 700, spec.w * (pillish ? 0.84 : 1), spec.h * 0.72, { lh: 1.05 });
    if (style === 'glasspill') {
      drawGlass(ctx, spec, glassOf(plan, { radius: spec.h / 2, alphaScale: 1.25, shadow: 0.7 }));
    } else if (style === 'panelpill') {
      drawPanel(ctx, spec, panelOf(plan, { shadow: 0.75, ...spec.panel }, spec.h / 2));
    } else if (style === 'pill') {
      rrPath(ctx, spec.x, spec.y, spec.w, spec.h, spec.h / 2);
      ctx.fillStyle = pal.badge || '#141414';
      ctx.fill();
    }
    if (pillish) gl(ctx, plan, spec.x, spec.y, spec.w, spec.h, spec.h / 2);
    ctx.fillStyle = pillish ? ink : colorOf(pal, spec.color, pal.tagText || '#fff');
    ctx.font = `700 ${f.size}px ${fam}`;
    drawLines(ctx, [parts.text], f.size, 1.05, spec, pillish ? 'center' : spec.align || 'left');
  }
  ctx.restore();
  done();
}

function drawTag(ctx, plan) {
  const spec = plan.lay.tag;
  const { c, pal, fonts, u, tpl } = plan;
  if (!spec || !c.greeting) return;
  const fam = stack(fonts.heading, fonts);
  const style = spec.style === 'panelpill' ? 'panel' : spec.style || 'plain';
  const ink = colorOf(pal, spec.color, pal.tagText || '#ffffff');
  const indic = isIndic(c.greeting);
  const upper = style === 'box' && !indic;
  const text = upper ? c.greeting.toUpperCase() : c.greeting;
  const italic = spec.italic ? 'italic ' : '';
  let tagBox = spec;
  if (style === 'plain') {
    const f0 = fitText(ctx, text, fam, 700, spec.w, spec.h, { maxLines: 2, lh: 1.18 });
    ctx.font = `${italic}700 ${f0.size}px ${fam}`;
    tagBox = textBox(ctx, f0.lines, f0.size, 1.18, spec, spec.align || 'left');
  }
  const done = plan.adj.begin(ctx, 'tag', 'Tag line', tagBox);
  ctx.save();
  if (style === 'pill' || style === 'glass' || style === 'panel') {
    if (style === 'glass') {
      drawGlass(ctx, spec, glassOf(plan, { radius: spec.h / 2, alphaScale: 1.25, shadow: 0.7 }));
    } else if (style === 'panel') {
      drawPanel(ctx, spec, panelOf(plan, { shadow: 0.75, ...spec.panel }, spec.h / 2));
    } else {
      rrPath(ctx, spec.x, spec.y, spec.w, spec.h, spec.h * 0.5);
      const gr = ctx.createLinearGradient(0, spec.y, 0, spec.y + spec.h);
      gr.addColorStop(0, lighten(pal.tag || pal.accent, 0.12));
      gr.addColorStop(1, darken(pal.tag || pal.accent, 0.12));
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = u * 0.012;
      ctx.shadowOffsetY = u * 0.004;
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = u * 0.0025;
      rrPath(ctx, spec.x + u * 0.007, spec.y + u * 0.007, spec.w - u * 0.014, spec.h - u * 0.014, (spec.h - u * 0.014) / 2);
      ctx.stroke();
    }
    gl(ctx, plan, spec.x, spec.y, spec.w, spec.h, spec.h / 2);
    const inner = { x: spec.x + spec.h * 0.4, y: spec.y, w: spec.w - spec.h * 0.8, h: spec.h };
    const f = fitText(ctx, text, fam, 700, inner.w, inner.h * 0.62, { lh: 1.05 });
    ctx.font = `${italic}700 ${f.size}px ${fam}`;
    ctx.fillStyle = ink;
    drawLines(ctx, [text], f.size, 1.05, inner, 'center');
  } else if (style === 'box') {
    ctx.fillStyle = pal.tag || darken(pal.accent, 0.4);
    ctx.fillRect(spec.x, spec.y, spec.w, spec.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = u * 0.0028;
    ctx.strokeRect(spec.x + u * 0.008, spec.y + u * 0.008, spec.w - u * 0.016, spec.h - u * 0.016);
    gl(ctx, plan, spec.x, spec.y, spec.w, spec.h, 0, 0.7);
    const inner = { x: spec.x + spec.w * 0.06, y: spec.y + spec.h * 0.08, w: spec.w * 0.88, h: spec.h * 0.84 };
    const words = text.split(/\s+/);
    const lines = words.length > 1 && !indic ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [text];
    let size = inner.h / (lines.length * 1.1);
    ctx.font = `800 ${size}px ${fam}`;
    while (size > 6 && Math.max(...lines.map((l) => measure(ctx, l))) > inner.w) {
      size *= 0.94;
      ctx.font = `800 ${size}px ${fam}`;
    }
    ctx.fillStyle = ink;
    drawLines(ctx, lines, size, 1.1, inner, 'center');
  } else {
    const f = fitText(ctx, text, fam, 700, spec.w, spec.h, { maxLines: 2, lh: 1.18 });
    ctx.font = `${italic}700 ${f.size}px ${fam}`;
    ctx.fillStyle = ink;
    if (tpl.poster.fx?.tagShadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = f.size * 0.2;
    }
    drawLines(ctx, f.lines, f.size, 1.18, spec, spec.align || 'left');
  }
  ctx.restore();
  done();
}

/* ------------------------------------------------------------------ people, church, contact, logo */

function drawPerson(ctx, plan, assets) {
  const spec = plan.lay.person;
  const { cfg, pal, tpl, u } = plan;
  if (!spec || !cfg.showPhoto) return;
  const shape = cfg.frame || spec.shape || 'circle';
  const r = shape === 'circle' ? squareOf(spec) : spec;
  const pf = tpl.poster.person || {};
  const done = plan.adj.begin(ctx, 'person', 'Photo', r);
  drawPhotoFrame(ctx, {
    shape,
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    photo: assets?.photo || null,
    adj: { zoom: cfg.photoAdj?.zoom ?? 1, x: cfg.photoAdj?.x ?? 0, y: cfg.photoAdj?.y ?? 0 },
    border: cfg.goldBorder === false ? null : { color: pf.border || '#ffffff', width: u * (pf.borderW || 0.008) },
    pal,
    u,
  });
  done();
}

function drawName(ctx, plan) {
  const spec = plan.lay.name;
  const { c, pal, fonts } = plan;
  if (!spec || (!c.name && !c.role)) return;
  const align = spec.align || 'left';
  const nameFam = spec.script ? stack('Dancing Script', fonts) : stack(fonts.heading, fonts);
  const roleFam = stack(fonts.heading, fonts);
  const nameColor = colorOf(pal, spec.color, pal.nameColor || pal.text);
  const roleColor = colorOf(pal, spec.roleColor, pal.roleColor || pal.head || pal.accent);
  const nameH = c.role ? spec.h * 0.6 : spec.h;
  const nf = c.name ? fitText(ctx, c.name, nameFam, 700, spec.w, nameH * 0.92, { lh: 1.1 }) : null;
  let nw = 0;
  if (nf) {
    ctx.font = `700 ${nf.size}px ${nameFam}`;
    nw = measure(ctx, c.name);
  }
  const rf = c.role ? fitText(ctx, c.role, roleFam, 600, spec.w, spec.h * 0.36, { lh: 1.1, max: spec.h * 0.3 }) : null;
  let rw = 0;
  if (rf) {
    ctx.font = `600 ${rf.size}px ${roleFam}`;
    rw = measure(ctx, c.role);
  }
  const bw = Math.min(spec.w, Math.max(nw, rw, spec.h * 0.4));
  const bx = align === 'left' ? spec.x : align === 'right' ? spec.x + spec.w - bw : spec.x + (spec.w - bw) / 2;
  const done = plan.adj.begin(ctx, 'name', 'Name', { x: bx, y: spec.y, w: bw, h: spec.h });
  ctx.save();
  if (nf) {
    ctx.font = `700 ${nf.size}px ${nameFam}`;
    ctx.fillStyle = nameColor;
    drawLines(ctx, [c.name], nf.size, 1.1, { x: spec.x, y: spec.y, w: spec.w, h: nameH }, align);
  }
  if (rf) {
    ctx.font = `600 ${rf.size}px ${roleFam}`;
    ctx.fillStyle = roleColor;
    drawLines(ctx, [c.role], rf.size, 1.1, { x: spec.x, y: spec.y + nameH, w: spec.w, h: spec.h - nameH }, align);
  }
  ctx.restore();
  done();
}

function drawChurch(ctx, plan) {
  const spec = plan.lay.church;
  const { c, pal, fonts } = plan;
  if (!spec || !c.church) return;
  const fam = stack(spec.font || fonts.heading, fonts);
  const f = fitText(ctx, c.church, fam, spec.weight || 700, spec.w, spec.h, { maxLines: spec.maxLines || 2, lh: 1.15, max: spec.max });
  const font = `${spec.italic ? 'italic ' : ''}${spec.weight || 700} ${f.size}px ${fam}`;
  ctx.font = font;
  const done = plan.adj.begin(ctx, 'church', 'Church name', textBox(ctx, f.lines, f.size, 1.15, spec, spec.align || 'left'));
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = colorOf(pal, spec.color, pal.barText || pal.text);
  drawLines(ctx, f.lines, f.size, 1.15, spec, spec.align || 'left');
  ctx.restore();
  done();
}

function drawContact(ctx, plan) {
  const spec = plan.lay.contact;
  const { c, cfg, pal, fonts } = plan;
  if (!spec || !c.contact) return;
  const fam = stack(fonts.heading, fonts);
  const icons = spec.icons && cfg.showSocial !== false ? plan.tpl.poster.icons || ['youtube', 'facebook', 'instagram'] : [];
  const is = spec.h * 0.78; // icon size
  const gap = is * 0.28;
  const iconsW = icons.length ? icons.length * is * 1.35 + gap * (icons.length - 1) * 0 + gap : 0;
  const textMaxW = Math.max(20, spec.w - iconsW);
  const f = fitText(ctx, c.contact, fam, spec.weight || 600, textMaxW, spec.h * 0.86, { lh: 1.1, max: spec.max });
  ctx.save();
  ctx.font = `${spec.weight || 600} ${f.size}px ${fam}`;
  const tw = measure(ctx, c.contact);
  const total = iconsW + tw;
  const align = spec.align || 'left';
  let x = align === 'left' ? spec.x : align === 'right' ? spec.x + spec.w - total : spec.x + (spec.w - total) / 2;
  const done = plan.adj.begin(ctx, 'contact', 'Contact & social', { x, y: spec.y, w: Math.max(total, spec.h), h: spec.h });
  const cy = spec.y + spec.h / 2;
  icons.forEach((k) => {
    ICONS[k]?.(ctx, x + is * 0.68, cy, is);
    x += is * 1.35;
  });
  x += icons.length ? gap : 0;
  ctx.font = `${spec.weight || 600} ${f.size}px ${fam}`;
  ctx.fillStyle = colorOf(pal, spec.color, pal.barText || pal.text);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(c.contact, x, cy + f.size * 0.02);
  ctx.restore();
  done();
}

function drawLogo(ctx, plan, assets) {
  const spec = plan.lay.logo;
  const { cfg, pal, u } = plan;
  if (!spec || !assets?.logo || cfg.showLogo === false) return;
  const r = squareOf(spec);
  const done = plan.adj.begin(ctx, 'logo', 'Logo', r);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = u * 0.012;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - u * 0.004, 0, TAU);
  ctx.clip();
  drawCover(ctx, assets.logo, r.x, r.y, r.w, r.h, 1, 0, 0);
  ctx.restore();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = u * 0.004;
  ctx.beginPath();
  ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, TAU);
  ctx.stroke();
  done();
}

/* ------------------------------------------------------------------ the whole poster */

/**
 * hooks: { base(), motif(), border() } supplied by render.js so the three style toggles keep working.
 * Order: base → full-bleed art → motifs → framed art → border → glass + solid panels → photo → text.
 */
const tpl0 = (plan) => plan.tpl.poster || {};

export function drawPoster(ctx, plan, assets, hooks) {
  const full = plan.lay.art?.shape === 'full';
  hooks.base();
  if (full) drawArt(ctx, plan, assets);
  hooks.motif();
  drawPanels(ctx, plan, true); // wells that sit behind the framed picture
  if (!full) drawArt(ctx, plan, assets);
  hooks.border();
  if (tpl0(plan).pop !== false) popColors(ctx, plan.cfg?.vivid ?? 0);
  drawGlassPanels(ctx, plan); // frosted panels blur everything painted so far
  drawPanels(ctx, plan); // solid cards: paper, plaques, bento tiles
  drawPerson(ctx, plan, assets);
  drawLogo(ctx, plan, assets);
  drawTag(ctx, plan);
  drawDate(ctx, plan);
  drawVerse(ctx, plan);
  drawName(ctx, plan);
  drawChurch(ctx, plan);
  drawContact(ctx, plan);
}
