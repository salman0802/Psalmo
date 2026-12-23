// The flyer renderer. One function draws everything - used for the live preview, the template
// thumbnails and the final 1080p export - so what you see is exactly what you download.
//
//   renderFlyer(ctx, cfg, assets, W, H)
//
// Layout is computed from the canvas size, so switching aspect ratio re-centres everything.

import { TEMPLATE_MAP, TEMPLATES } from '../templates.js';
import { clamp, rgba, mix, lighten, luminance, rrPath, metal } from './util.js';
import { divider } from './ornaments.js';
import { drawPhotoFrame, frameSize } from './frame.js';
import { stack, wrapBalanced, fitLine, setLetterSpacing, isIndic, measure } from './text.js';
import { LANGS, LANG_STYLE, formatDate } from './lang.js';
import { planPoster, drawPoster } from './poster.js';
import { makeAdjuster } from './adjust.js';
import { boostPalette, shineBack, shineFront } from './shine.js';

export { LANGS, formatDate };

/* ------------------------------------------------------------------ palette & fonts */

export function resolvePalette(tpl, colors = {}) {
  const p = { ...tpl.pal };
  const c = colors || {};
  if (c.bg1) p.bg1 = c.bg1;
  if (c.bg2) p.bg2 = c.bg2;
  if (c.bg1 || c.bg2) p.bg3 = mix(p.bg2, p.accent, 0.22);
  if (c.accent) {
    p.accent = c.accent;
    p.accent2 = lighten(c.accent, 0.45);
  }
  if (c.text) {
    p.text = c.text;
    p.sub = mix(c.text, p.bg1, 0.22);
  } else if ((c.bg1 || c.bg2) && !tpl.poster) {
    // keep text readable when the user recolours the background
    const bgLum = luminance(mix(p.bg1, p.bg2, 0.5));
    const light = bgLum > 0.42;
    p.text = light ? '#2b1a12' : '#fff6e6';
    p.sub = light ? '#5b3b2c' : '#f1dcc0';
  }
  p.hl = tpl.dark ? p.accent2 : p.accent;
  p.head = tpl.pal.head && !c.accent ? tpl.pal.head : p.accent;
  p.emph = tpl.pal.emph && !c.accent ? tpl.pal.emph : p.accent;
  return p;
}

export function resolveFonts(tpl, fonts = {}) {
  const f = fonts || {};
  return {
    en: f.en || tpl.fonts.en,
    te: f.te || tpl.fonts.te,
    hi: f.hi || tpl.fonts.hi,
    heading: f.heading || tpl.fonts.heading,
  };
}

/** Every font the poster needs, with sample text, so the exporter can wait for them. */
export function fontRequests(cfg) {
  const tpl = TEMPLATE_MAP[cfg.templateId] || TEMPLATES[0];
  const fonts = resolveFonts(tpl, cfg.fonts);
  const reqs = [];
  LANGS.forEach((l) => {
    if (cfg.langs?.[l]) {
      const sample = `${cfg.texts?.[l] || ''} ${cfg.labels?.[l] || ''}`;
      [400, 500, 600, 700, 800].forEach((w) => reqs.push({ spec: `${w} 40px "${fonts[l]}"`, sample }));
    }
  });
  if (!cfg.langs?.en) {
    const latin = `${cfg.texts?.te || ''} ${cfg.texts?.hi || ''} ${cfg.labels?.te || ''} ${cfg.labels?.hi || ''} Aa 0123456789 :;.,-`;
    [400, 500, 600, 700, 800].forEach((w) => reqs.push({ spec: `${w} 40px "${fonts.en}"`, sample: latin }));
  }
  const headSample = `${cfg.greeting || ''} ${cfg.name || ''} ${cfg.role || ''} ${cfg.church || ''} ${cfg.contact || ''} ${formatDate(cfg)} Aa 0123`;
  [400, 600, 700, 800].forEach((w) => reqs.push({ spec: `${w} 40px "${fonts.heading}"`, sample: headSample }));
  if (tpl.poster) reqs.push({ spec: '700 40px "Dancing Script"', sample: headSample });
  // script fallbacks used for names / church typed in Telugu or Hindi
  reqs.push({ spec: '600 40px "Noto Serif Telugu"', sample: headSample });
  reqs.push({ spec: '600 40px "Noto Serif Devanagari"', sample: headSample });
  return reqs;
}

/* ------------------------------------------------------------------ content model */

function buildContent(cfg, pal, fonts) {
  const entries = [];
  LANGS.forEach((l) => {
    const text = (cfg.texts?.[l] || '').replace(/\*/g, '').trim(); // *stars* mark highlights on poster styles only
    if (cfg.langs?.[l] && text) {
      entries.push({
        lang: l,
        text,
        family: stack(fonts[l], fonts),
        weight: fonts[l] === 'Poppins' ? 500 : 400,
        scale: LANG_STYLE[l].scale,
        lh: LANG_STYLE[l].lh,
        color: entries.length === 0 ? pal.text : pal.sub,
      });
    }
  });
  const refs = [];
  if (cfg.showRef) {
    LANGS.forEach((l) => {
      const text = (cfg.labels?.[l] || '').trim();
      if (cfg.langs?.[l] && text) refs.push({ lang: l, text, family: stack(fonts[l], fonts) });
    });
  }
  return {
    entries,
    refs,
    greeting: cfg.showGreeting ? (cfg.greeting || '').trim() : '',
    name: cfg.showName ? (cfg.name || '').trim() : '',
    role: cfg.showName && cfg.showRole ? (cfg.role || '').trim() : '',
    church: cfg.showChurch ? (cfg.church || '').trim() : '',
    contact: cfg.showContact ? (cfg.contact || '').trim() : '',
    dateStr: cfg.showDate ? formatDate(cfg) : '',
  };
}

/* ------------------------------------------------------------------ measurable blocks */

function greetingBlock(env, maxW) {
  const { ctx, c, pal, fonts, u } = env;
  if (!c.greeting) return null;
  const fam = stack(fonts.heading, fonts);
  const indic = isIndic(c.greeting);
  const base = u * 0.05;
  const ls = indic ? 0 : base * 0.1;
  setLetterSpacing(ctx, ls);
  const size = fitLine(ctx, c.greeting, 600, base, fam, maxW * 0.8);
  const tw = ctx.measureText(c.greeting).width;
  setLetterSpacing(ctx, 0);
  const h = size * 1.6;
  const gap = size * 0.6;
  const fw = Math.min((maxW - tw) / 2 - gap, u * 0.14);
  const w = tw + 2 * (gap + (fw > u * 0.03 ? fw : 0));
  return {
    h,
    w,
    draw(cx, y) {
      ctx.save();
      ctx.font = `600 ${size}px ${fam}`;
      setLetterSpacing(ctx, ls);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pal.head;
      ctx.fillText(c.greeting, cx + ls / 2, y + h / 2);
      setLetterSpacing(ctx, 0);
      if (fw > u * 0.03) {
        [-1, 1].forEach((s) => {
          const x0 = cx + s * (tw / 2 + gap);
          const g = ctx.createLinearGradient(x0, 0, x0 + s * fw, 0);
          g.addColorStop(0, rgba(pal.accent, 0.9));
          g.addColorStop(1, rgba(pal.accent, 0));
          ctx.strokeStyle = g;
          ctx.lineWidth = Math.max(1.5, u * 0.0022);
          ctx.beginPath();
          ctx.moveTo(x0, y + h / 2);
          ctx.lineTo(x0 + s * fw, y + h / 2);
          ctx.stroke();
          ctx.fillStyle = pal.accent;
          ctx.beginPath();
          ctx.arc(x0, y + h / 2, u * 0.0042, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    },
  };
}

/** Name + role. align: 'center' | 'left' (draw(cx, y) always gets the block's centre x). k scales the type. */
function nameBlock(env, maxW, align = 'center', k = 1) {
  const { ctx, c, pal, fonts, u } = env;
  if (!c.name && !c.role) return null;
  const fam = stack(fonts.heading, fonts);
  let h = 0;
  let nameSize = 0;
  let roleSize = 0;
  let roleText = '';
  let roleLs = 0;
  if (c.name) {
    nameSize = fitLine(ctx, c.name, 700, u * 0.056 * k, fam, maxW);
    h += nameSize * 1.32;
  }
  if (c.role) {
    const indic = isIndic(c.role);
    roleText = indic ? c.role : c.role.toUpperCase();
    roleSize = u * 0.029 * k;
    roleLs = indic ? 0 : roleSize * 0.14;
    setLetterSpacing(ctx, roleLs);
    roleSize = fitLine(ctx, roleText, 600, roleSize, fam, maxW);
    setLetterSpacing(ctx, 0);
    h += roleSize * 1.75;
  }
  let w = 0;
  if (c.name) {
    ctx.font = `700 ${nameSize}px ${fam}`;
    w = measure(ctx, c.name);
  }
  if (c.role) {
    ctx.font = `600 ${roleSize}px ${fam}`;
    setLetterSpacing(ctx, roleLs);
    w = Math.max(w, ctx.measureText(roleText).width);
    setLetterSpacing(ctx, 0);
  }
  w = Math.min(maxW, w);
  const left = align === 'left';
  return {
    h,
    w,
    draw(cx, y) {
      ctx.save();
      ctx.textAlign = left ? 'left' : 'center';
      ctx.textBaseline = 'middle';
      const x = left ? cx - w / 2 : cx;
      let yy = y;
      if (c.name) {
        ctx.font = `700 ${nameSize}px ${fam}`;
        ctx.fillStyle = pal.text;
        ctx.fillText(c.name, x, yy + (nameSize * 1.32) / 2);
        yy += nameSize * 1.32;
      }
      if (c.role) {
        ctx.font = `600 ${roleSize}px ${fam}`;
        setLetterSpacing(ctx, roleLs);
        ctx.fillStyle = pal.head;
        ctx.fillText(roleText, x + (left ? 0 : roleLs / 2), yy + (roleSize * 1.75) / 2);
        setLetterSpacing(ctx, 0);
      }
      ctx.restore();
    },
  };
}

/** Church name (max two lines) + date. Same alignment rules as nameBlock. */
function churchBlock(env, maxW, align = 'center', k = 1) {
  const { ctx, c, pal, fonts, u } = env;
  if (!c.dateStr && !c.church) return null;
  const fam = stack(fonts.heading, fonts);
  let h = 0;
  let dateSize = 0;
  let dateLs = 0;
  let churchSize = 0;
  let churchLines = [];
  if (c.church) {
    churchSize = u * 0.042 * k;
    for (let i = 0; i < 10; i++) {
      ctx.font = `700 ${churchSize}px ${fam}`;
      churchLines = wrapBalanced(ctx, c.church, maxW);
      if (churchLines.length <= 2) break;
      churchSize *= 0.92;
    }
    h += churchLines.length * churchSize * 1.38;
  }
  if (c.dateStr) {
    const indic = isIndic(c.dateStr);
    dateSize = u * 0.034 * k;
    dateLs = indic ? 0 : dateSize * 0.07;
    setLetterSpacing(ctx, dateLs);
    dateSize = fitLine(ctx, c.dateStr, 600, dateSize, fam, maxW);
    setLetterSpacing(ctx, 0);
    h += dateSize * 1.65;
  }
  let w = 0;
  if (c.church) {
    ctx.font = `700 ${churchSize}px ${fam}`;
    churchLines.forEach((ln) => { w = Math.max(w, measure(ctx, ln)); });
  }
  if (c.dateStr) {
    ctx.font = `600 ${dateSize}px ${fam}`;
    setLetterSpacing(ctx, dateLs);
    w = Math.max(w, ctx.measureText(c.dateStr).width);
    setLetterSpacing(ctx, 0);
  }
  w = Math.min(maxW, w);
  const left = align === 'left';
  return {
    h,
    w,
    draw(cx, y) {
      ctx.save();
      ctx.textAlign = left ? 'left' : 'center';
      ctx.textBaseline = 'middle';
      const x = left ? cx - w / 2 : cx;
      let yy = y;
      if (c.church) {
        ctx.font = `700 ${churchSize}px ${fam}`;
        ctx.fillStyle = pal.text;
        churchLines.forEach((ln, i) => ctx.fillText(ln, x, yy + (i + 0.5) * churchSize * 1.38));
        yy += churchLines.length * churchSize * 1.38;
      }
      if (c.dateStr) {
        ctx.font = `600 ${dateSize}px ${fam}`;
        setLetterSpacing(ctx, dateLs);
        ctx.fillStyle = pal.hl;
        ctx.fillText(c.dateStr, x + (left ? 0 : dateLs / 2), yy + (dateSize * 1.65) / 2);
        setLetterSpacing(ctx, 0);
      }
      ctx.restore();
    },
  };
}

/* ------------------------------------------------------------------ verse layout */

function layoutRef(env, size, maxW) {
  const { ctx, c } = env;
  if (!c.refs.length) return null;
  const sep = '   •   ';
  const fontFor = (r) => `600 ${size * (r.lang === 'en' ? 1 : LANG_STYLE[r.lang].scale + 0.08)}px ${r.family}`;
  const segs = c.refs.map((r) => {
    ctx.font = fontFor(r);
    return { text: r.text, font: fontFor(r), w: measure(ctx, r.text) };
  });
  ctx.font = segs[0].font;
  const sepW = measure(ctx, sep);
  const total = segs.reduce((a, s) => a + s.w, 0) + sepW * (segs.length - 1);
  const lh = size * 1.7;
  if (total <= maxW || segs.length === 1) {
    return { lines: [{ segs, sepW, w: total }], sep, lh, h: lh };
  }
  return { lines: segs.map((s) => ({ segs: [s], sepW, w: s.w })), sep, lh, h: lh * segs.length };
}

function layoutVerse(env, size, maxW) {
  const { ctx, c, u } = env;
  const gap = size * 1.05;
  let h = 0;
  const blocks = [];
  c.entries.forEach((e, i) => {
    const fs = size * e.scale;
    ctx.font = `${e.weight} ${fs}px ${e.family}`;
    const lines = wrapBalanced(ctx, e.text, maxW);
    const lh = fs * e.lh;
    blocks.push({ e, fs, lines, lh, y: h });
    h += lines.length * lh;
    if (i < c.entries.length - 1) h += gap;
  });
  let ref = null;
  if (c.refs.length) {
    const rs = clamp(size * 0.56, u * 0.028, u * 0.046);
    ref = layoutRef(env, rs, maxW);
    h += size * 0.5;
    ref.y = h;
    h += ref.h;
  }
  return { h, blocks, ref, size, gap };
}

function fitVerse(env, maxW, maxH, cap, scale) {
  const { u } = env;
  const minS = u * 0.02;
  const L = (s) => layoutVerse(env, s, maxW);
  let best;
  const top = L(cap);
  if (top.h <= maxH) best = top;
  else {
    const low = L(minS);
    if (low.h > maxH) best = low;
    else {
      let lo = minS;
      let hi = cap;
      best = low;
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        const l = L(mid);
        if (l.h <= maxH) {
          lo = mid;
          best = l;
        } else hi = mid;
      }
    }
  }
  if (Math.abs(scale - 1) > 0.001) return L(clamp(best.size * scale, minS, cap * 1.2));
  return best;
}

/* ------------------------------------------------------------------ footer + page composer */

/**
 * The footer group: photo, name, role, church and date together at the bottom of the poster.
 *   row    - photo on the left, text beside it (left aligned); the pair is centred as a unit
 *   column - everything centred, photo above the name
 * Returns absolute positions (the group's bottom edge sits on col.bottom).
 */
function composeFooter(env, col, o) {
  const { c, u } = env;
  const hasName = !!(c.name || c.role);
  const hasInfo = !!(c.church || c.dateStr);
  if (!o.hasPhoto && !hasName && !hasInfo) return null;
  const gapT = u * 0.012;
  const placed = [];
  let photo = null;
  const frame = o.hasPhoto ? frameSize(o.shape, o.box) : null;
  const pad = o.pad;
  if (o.mode === 'row' && o.hasPhoto) {
    const k = 0.92;
    const outerW = frame.w + 2 * pad;
    const gap = u * 0.032;
    const textW = col.w - outerW - gap;
    const nb = hasName ? nameBlock(env, textW, 'left', k) : null;
    const cb = hasInfo ? churchBlock(env, textW, 'left', k) : null;
    const tH = (nb ? nb.h : 0) + (nb && cb ? gapT : 0) + (cb ? cb.h : 0);
    const tw = Math.max(nb ? nb.w : 0, cb ? cb.w : 0);
    const R = Math.max(frame.h + 2 * pad, tH);
    const groupW = outerW + (tw ? gap + tw : 0);
    const x0 = col.x + (col.w - groupW) / 2;
    const top = col.bottom - R;
    photo = { x: x0 + pad, y: top + (R - frame.h) / 2, w: frame.w, h: frame.h, shape: o.shape };
    photo.cx = photo.x + photo.w / 2;
    photo.cy = photo.y + photo.h / 2;
    let ty = top + (R - tH) / 2;
    const tx = x0 + outerW + gap;
    if (nb) {
      placed.push({ type: 'name', y: ty, block: nb, cx: tx + nb.w / 2 });
      ty += nb.h + gapT;
    }
    if (cb) placed.push({ type: 'footer', y: ty, block: cb, cx: tx + cb.w / 2 });
    return { h: R, top, photo, placed };
  }
  // centred column
  const k = o.hasPhoto ? 0.9 : 1;
  const nb = hasName ? nameBlock(env, col.w, 'center', k) : null;
  const cb = hasInfo ? churchBlock(env, col.w, 'center', k) : null;
  const gP = u * 0.02;
  const H = (frame ? frame.h + 2 * pad + (nb || cb ? gP : 0) : 0) + (nb ? nb.h : 0) + (nb && cb ? gapT : 0) + (cb ? cb.h : 0);
  const top = col.bottom - H;
  const cx = col.x + col.w / 2;
  let y = top;
  if (frame) {
    photo = { x: cx - frame.w / 2, y: y + pad, w: frame.w, h: frame.h, shape: o.shape };
    photo.cx = cx;
    photo.cy = photo.y + photo.h / 2;
    y += frame.h + 2 * pad + gP;
  }
  if (nb) {
    placed.push({ type: 'name', y, block: nb, cx });
    y += nb.h + gapT;
  }
  if (cb) placed.push({ type: 'footer', y, block: cb, cx });
  return { h: H, top, photo, placed };
}

/** greeting on top, the verse in the middle (the star of the poster), the footer group at the bottom. */
function composeClassic(env, col, o) {
  const { c, u } = env;
  const cx = col.x + col.w / 2;
  const g = o.greeting ? greetingBlock(env, col.w) : null;
  const placed = [];
  let y = col.top;
  if (g) {
    placed.push({ type: 'greeting', y, block: g });
    y += g.h + u * 0.02;
  }
  const foot = composeFooter(env, col, o.footer);
  const dvFoot = foot ? u * 0.05 : 0;
  const midTop = y;
  const midBottom = (foot ? foot.top : col.bottom) - dvFoot - u * 0.006;
  const avail = midBottom - midTop;
  const dvH = u * 0.05;
  const maxH = Math.max(u * 0.08, avail - dvH);
  const vl = c.entries.length ? fitVerse(env, col.w, maxH, o.cap, env.verseScale) : null;
  const blockH = dvH + (vl ? vl.h : 0);
  const vy = midTop + Math.max(0, (avail - blockH) / 2);
  const verseRect = vl ? { x: col.x, y: vy + dvH, w: col.w, h: vl.h } : null;
  if (foot) placed.push(...foot.placed);
  return {
    cx,
    col,
    placed,
    photo: foot ? foot.photo : null,
    vl,
    vy,
    dvH,
    verseRect,
    footDividerY: foot ? foot.top - dvFoot * 0.55 : null,
    size: vl ? vl.size : 0,
    overflow: blockH > avail + 1,
  };
}

/* ------------------------------------------------------------------ planning */

function planFlyer(ctx, cfg, W, H) {
  const tpl = TEMPLATE_MAP[cfg.templateId] || TEMPLATES[0];
  const pal = boostPalette(resolvePalette(tpl, cfg.colors), cfg.vivid, cfg.colors);
  const fonts = resolveFonts(tpl, cfg.fonts);
  const c = buildContent(cfg, pal, fonts);
  if (tpl.poster) return planPoster(ctx, cfg, c, tpl, pal, fonts, W, H);
  const u = Math.min(W, H);
  const wide = W / H > 1.3;
  const env = { ctx, c, tpl, pal, fonts, u, verseScale: clamp(cfg.verseScale || 1, 0.5, 1.2) };
  const shape = cfg.frame || tpl.frame || 'circle';
  const hasPhoto = !!cfg.showPhoto;
  const minGood = u * 0.04;
  const borderPad = cfg.goldBorder ? u * 0.014 : u * 0.004;
  const top = (wide ? H * 0.085 : H * 0.065) + (tpl.padTop || 0) * u;
  const bottom = H * (wide ? 0.085 : 0.06);
  const padX = wide ? W * 0.16 : W * 0.115;
  const col = { x: padX, w: W - 2 * padX, top, bottom: H - bottom };
  // photo, name, church and date live together in the footer; 'Stacked' centres them, the others put the photo beside the name
  const mode = cfg.layoutMode === 'stack' || !hasPhoto ? 'column' : 'row';
  const base = Math.min(u * (mode === 'row' ? 0.2 : 0.16), col.w * 0.34);
  const cap = u * 0.1;
  let plan;
  for (const s of [1, 0.9, 0.8, 0.7, 0.6, 0.5]) {
    plan = composeClassic(env, col, { greeting: true, cap, footer: { hasPhoto, shape, mode, box: base * s, pad: borderPad } });
    plan.photoScale = s;
    if (plan.size >= minGood && !plan.overflow) break;
  }
  // where decorations should gather: the middle of the verse, never the little footer photo
  const vr = plan.verseRect;
  plan.focus = { cx: W / 2, cy: vr ? vr.y + vr.h / 2 : H * 0.45, w: Math.min(W * 0.6, H * 0.5) };
  return { ...plan, mode, tpl, pal, fonts, c, u, W, H, env, shape };
}

/* ------------------------------------------------------------------ painting */

function paintBase(ctx, cfg, plan) {
  const { tpl, pal, W, H } = plan;
  const style = tpl.poster ? 'template' : cfg.bgStyle || 'template';
  if (style === 'solid') {
    ctx.fillStyle = pal.bg1;
    ctx.fillRect(0, 0, W, H);
  } else if (style === 'radial') {
    const g = ctx.createRadialGradient(W / 2, H * 0.36, 0, W / 2, H * 0.45, Math.max(W, H) * 0.85);
    g.addColorStop(0, pal.bg3);
    g.addColorStop(0.5, pal.bg2);
    g.addColorStop(1, pal.bg1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (style === 'linear') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.bg2);
    g.addColorStop(1, pal.bg1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else {
    tpl.base(ctx, W, H, pal, plan);
  }
}

function paintMotif(ctx, cfg, plan) {
  if (!cfg.motifs) return;
  const { tpl, pal, W, H } = plan;
  ctx.save();
  tpl.motif(ctx, W, H, pal, { ...plan, verse: plan.verseRect });
  ctx.restore();
}

function paintBorder(ctx, cfg, plan) {
  if (!cfg.ornaments) return;
  const { tpl, pal, W, H, u } = plan;
  ctx.save();
  const compact = W / H > 0.9 && W / H < 1.1;
  tpl.border(ctx, W, H, pal, compact && !tpl.poster ? u * 0.82 : u, plan);
  ctx.restore();
}

function drawBackground(ctx, cfg, plan) {
  paintBase(ctx, cfg, plan);
  paintMotif(ctx, cfg, plan);
  paintBorder(ctx, cfg, plan);
}

function drawVerse(ctx, plan) {
  const { vl, verseRect, pal, tpl, u, cx, vy, dvH } = plan;
  if (!vl) return;
  // optional legibility panel (festive template)
  if (tpl.versePanel) {
    const pad = u * 0.032;
    rrPath(ctx, verseRect.x - pad, verseRect.y - pad, verseRect.w + pad * 2, verseRect.h + pad * 2, u * 0.03);
    ctx.fillStyle = tpl.versePanel.fill;
    ctx.fill();
    ctx.strokeStyle = rgba(tpl.versePanel.stroke, 0.55);
    ctx.lineWidth = u * 0.002;
    ctx.stroke();
  }
  divider(ctx, cx, vy + dvH * 0.42, Math.min(verseRect.w * 0.6, u * 0.5), pal.accent, tpl.divider, u * 0.0085);

  ctx.save();
  if (tpl.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = u * 0.008;
    ctx.shadowOffsetY = u * 0.003;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  vl.blocks.forEach((b, bi) => {
    ctx.font = `${b.e.weight} ${b.fs}px ${b.e.family}`;
    ctx.fillStyle = b.e.color;
    b.lines.forEach((ln, i) => ctx.fillText(ln, cx, verseRect.y + b.y + (i + 0.5) * b.lh));
    if (bi < vl.blocks.length - 1) {
      const dy = verseRect.y + b.y + b.lines.length * b.lh + vl.gap / 2;
      ctx.shadowColor = 'transparent';
      divider(ctx, cx, dy, Math.min(verseRect.w * 0.34, u * 0.26), pal.accent, 'diamond', u * 0.0065);
      if (tpl.shadow) ctx.shadowColor = 'rgba(0,0,0,0.38)';
    }
  });
  if (vl.ref) {
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.hl;
    vl.ref.lines.forEach((ln, i) => {
      let x = cx - ln.w / 2;
      const yy = verseRect.y + vl.ref.y + (i + 0.5) * vl.ref.lh;
      ln.segs.forEach((s, si) => {
        ctx.font = s.font;
        ctx.fillText(s.text, x, yy);
        x += s.w;
        if (si < ln.segs.length - 1) {
          ctx.font = ln.segs[0].font;
          ctx.fillText(vl.ref.sep, x, yy);
          x += ln.sepW;
        }
      });
    });
  }
  ctx.restore();
}

function drawContent(ctx, cfg, assets, plan) {
  const { photo, pal, tpl, u } = plan;
  const A = plan.adj;
  if (photo) {
    const bw = cfg.goldBorder ? u * 0.009 : 0;
    const done = A.begin(ctx, 'photo', 'Photo', { x: photo.x - bw, y: photo.y - bw, w: photo.w + 2 * bw, h: photo.h + 2 * bw });
    drawPhotoFrame(ctx, {
      shape: photo.shape,
      x: photo.x,
      y: photo.y,
      w: photo.w,
      h: photo.h,
      photo: assets?.photo || null,
      adj: { zoom: cfg.photoAdj?.zoom ?? 1, x: cfg.photoAdj?.x ?? 0, y: cfg.photoAdj?.y ?? 0 },
      border: cfg.goldBorder ? { color: pal.accent, width: bw } : null,
      pal,
      u,
    });
    done();
  }
  const withShadow = (fn) => {
    ctx.save();
    if (tpl.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.38)';
      ctx.shadowBlur = u * 0.008;
      ctx.shadowOffsetY = u * 0.003;
    }
    fn();
    ctx.restore();
  };
  if (plan.footDividerY != null) {
    ctx.save();
    divider(ctx, plan.cx, plan.footDividerY, Math.min(plan.col.w, u * 0.5), pal.accent, 'diamond', u * 0.0085);
    ctx.restore();
  }
  const LABEL = { greeting: 'Greeting', name: 'Name', footer: 'Church & date' };
  plan.placed.forEach((p) => {
    const cx = p.cx ?? plan.cx;
    const w = p.block.w || plan.col.w;
    const done = A.begin(ctx, p.type, LABEL[p.type] || 'Text', { x: cx - w / 2, y: p.y, w, h: p.block.h });
    withShadow(() => p.block.draw(cx, p.y));
    done();
  });
  if (plan.vl) {
    const done = A.begin(ctx, 'verse', 'Verse', { x: plan.verseRect.x, y: plan.vy, w: plan.verseRect.w, h: plan.dvH + plan.vl.h });
    drawVerse(ctx, plan);
    done();
  }
}

/**
 * Draw the whole flyer into ctx at logical size W x H.
 * assets: { photo?: CanvasImageSource }
 */
export function renderFlyer(ctx, cfg, assets, W, H) {
  ctx.save();
  ctx.textBaseline = 'middle';
  const plan = planFlyer(ctx, cfg, W, H);
  plan.adj = makeAdjuster(cfg, W, H);
  plan.res = Math.min(1, Math.max(0.125, Math.ceil((ctx.getTransform().a || 1) * 8) / 8)); // texture bake scale
  const shine = clamp(cfg.shine || 0, 0, 1);
  if (plan.poster) {
    drawPoster(ctx, plan, assets, {
      base: () => paintBase(ctx, cfg, plan),
      motif: () => {
        paintMotif(ctx, cfg, plan);
        shineBack(ctx, W, H, plan.pal, shine);
      },
      border: () => paintBorder(ctx, cfg, plan),
    });
  } else {
    drawBackground(ctx, cfg, plan);
    shineBack(ctx, W, H, plan.pal, shine);
    drawContent(ctx, cfg, assets, plan);
  }
  shineFront(ctx, W, H, plan.pal, shine);
  ctx.restore();
  plan.elements = plan.adj.elements;
  return plan;
}

export { metal };
