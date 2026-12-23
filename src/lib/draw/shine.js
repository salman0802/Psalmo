// "Shine": colour boost + sparkle / bloom / gloss layers that make every template feel bright and glossy.
// Two independent amounts (0..1) live in the config: `vivid` (richer colours) and `shine` (the light layers).

import { hex2rgb, luminance, rng, TAU, clamp, rrPath } from './util.js';

/* ------------------------------------------------------------------ colour boost */

function toHsl(hex) {
  const [r, g, b] = hex2rgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0;
  let s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

function fromHsl(h, s, l) {
  const f = (p, q, t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  let r = l;
  let g = l;
  let b = l;
  if (s) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = f(p, q, h + 1 / 3);
    g = f(p, q, h);
    b = f(p, q, h - 1 / 3);
  }
  return '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
}

/**
 * Richer, brighter version of one colour. Deep, muddy darks become jewel tones; greys are left alone.
 * role: 'bg' (large fills), 'glow' (light sources), 'accent' (gold, ink and trims).
 */
export function boostColor(hex, v, role = 'bg') {
  if (!v || typeof hex !== 'string' || hex[0] !== '#') return hex;
  const [h, s0, l0] = toHsl(hex);
  if (s0 < 0.07) return hex; // neutral: leave black / white / grey alone
  let s = clamp(s0 * (1 + 0.5 * v) + 0.06 * v, 0, 0.97);
  let l = l0;
  if (role === 'bg') {
    if (l0 < 0.42) l = l0 + (0.42 - l0) * 0.62 * v; // lift deep darks toward a rich mid-tone
    else if (l0 < 0.8) l = l0 + 0.05 * v;
  } else if (role === 'glow') {
    l = l0 < 0.62 ? l0 + (0.62 - l0) * 0.5 * v : l0;
  } else if (l0 < 0.55) {
    l = l0 + (0.58 - l0) * 0.35 * v;
  }
  return fromHsl(h, s, l);
}

const BG_KEYS = ['bg1', 'bg2'];

/** Boost the template palette. Colours the user picked themselves are never touched. */
export function boostPalette(pal, v, colors = {}) {
  if (!v) return pal;
  const out = { ...pal };
  const c = colors || {};
  BG_KEYS.forEach((k) => {
    if (!c[k]) out[k] = boostColor(pal[k], v, 'bg');
  });
  if (!c.bg1 && !c.bg2) out.bg3 = boostColor(pal.bg3, v, 'glow');
  if (!c.accent) {
    out.accent = boostColor(pal.accent, v, 'accent');
    out.accent2 = boostColor(pal.accent2, v, 'glow');
  }
  return out;
}

/* ------------------------------------------------------------------ light layers */

/** Four-point glint: long thin arms + a soft halo. */
function glint(ctx, x, y, r, color, a, tilt = 0) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 1.5);
  halo.addColorStop(0, `rgba(${color},${0.55 * a})`);
  halo.addColorStop(0.35, `rgba(${color},${0.2 * a})`);
  halo.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 ? r * 0.15 : r;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = `rgba(255,255,255,${0.95 * a})`;
  ctx.fill();
  ctx.restore();
}

const rgbStr = (hex) => hex2rgb(hex).join(',');

function toneOf(pal) {
  const lum = luminance(pal.bg2 || pal.bg1 || '#000000');
  return { light: lum > 0.45, glintRGB: lum > 0.45 ? rgbStr(pal.accent || '#d4a017') : '255,248,225', bloomRGB: rgbStr(pal.accent2 || '#ffe9a8') };
}

/**
 * Behind the content: warm light blooms and a scatter of twinkling glints.
 * (Drawn after the background / motifs, before text and panels, so it can never cover anything.)
 */
export function shineBack(ctx, W, H, pal, amount) {
  if (!amount) return;
  const u = Math.min(W, H);
  const { light, glintRGB, bloomRGB } = toneOf(pal);
  const big = Math.max(W, H);
  ctx.save();
  // light blooms: one from the upper-left, a softer one from the lower-right
  ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
  [[0.12, 0.06, 0.9, light ? 0.42 : 0.34], [0.9, 0.96, 0.7, light ? 0.3 : 0.24]].forEach(([fx, fy, rf, a]) => {
    const g = ctx.createRadialGradient(W * fx, H * fy, 0, W * fx, H * fy, big * rf);
    g.addColorStop(0, `rgba(${bloomRGB},${a * amount})`);
    g.addColorStop(0.5, `rgba(${bloomRGB},${a * 0.35 * amount})`);
    g.addColorStop(1, `rgba(${bloomRGB},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  // glints: spaced out, a little denser toward the top
  ctx.globalCompositeOperation = 'source-over';
  const r = rng(2026);
  const pts = [];
  const want = Math.round(44 * amount);
  for (let tries = 0; tries < 400 && pts.length < want; tries++) {
    const x = r() * W;
    const y = Math.pow(r(), 1.35) * H;
    if (pts.every(([px, py]) => Math.hypot(px - x, py - y) > u * 0.1)) pts.push([x, y]);
  }
  pts.forEach(([x, y], i) => {
    const size = u * (0.009 + r() * (i % 5 === 0 ? 0.028 : 0.015));
    glint(ctx, x, y, size, glintRGB, (0.45 + r() * 0.5) * (light ? 0.85 : 1), (r() - 0.5) * 0.5);
  });
  ctx.restore();
}

/**
 * On top of everything: a soft diagonal gloss sweep and two big flares on the corners, so gold
 * trims and edges catch the light. Kept faint enough that it never hurts legibility.
 */
export function shineFront(ctx, W, H, pal, amount) {
  if (!amount) return;
  const u = Math.min(W, H);
  const { light, glintRGB } = toneOf(pal);
  ctx.save();
  // diagonal gloss band
  const cx = W * 0.3;
  const cy = H * 0.28;
  const nx = Math.sin(0.5);
  const ny = Math.cos(0.5);
  const sweep = ctx.createLinearGradient(cx - nx * u * 0.45, cy - ny * u * 0.45, cx + nx * u * 0.45, cy + ny * u * 0.45);
  const peak = (light ? 0.5 : 0.28) * amount;
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.46, `rgba(255,255,255,${peak * 0.4})`);
  sweep.addColorStop(0.5, `rgba(255,255,255,${peak})`);
  sweep.addColorStop(0.54, `rgba(255,255,255,${peak * 0.4})`);
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = light ? 'source-over' : 'screen';
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, W, H);
  // corner flares
  ctx.globalCompositeOperation = 'source-over';
  const flare = (x, y, k) => glint(ctx, x, y, u * 0.085 * k, glintRGB, Math.min(1, 1.1 * amount), 0);
  flare(W * 0.055, H * 0.035 + u * 0.01, 1);
  flare(W * 0.945, H * 0.965 - u * 0.01, 0.8);
  ctx.restore();
}

/* ------------------------------------------------------------------ poster-style extras */

export { glint };

/**
 * Colour pop: one saturation / contrast lift over everything painted so far (backdrop, artwork, scenes),
 * used by the poster-style templates before the cards and text go on. Skipped where the browser has no
 * canvas filters.
 */
export function popColors(ctx, amount) {
  if (!amount || typeof ctx.filter !== 'string' || !ctx.canvas) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowColor = 'transparent';
  ctx.filter = `saturate(${(1 + 0.75 * amount).toFixed(3)}) contrast(${(1 + 0.12 * amount).toFixed(3)}) brightness(${(1 + 0.08 * amount).toFixed(3)})`;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.restore();
}

/**
 * A glassy gleam on a badge, tag, card or panel: soft gloss over the top half, a diagonal light streak and
 * a bright rim that fades toward the bottom. Drawn over the fill, under the lettering.
 */
export function gleam(ctx, x, y, w, h, r, amount, strength = 1) {
  const a = clamp((amount || 0) * strength, 0, 1);
  if (a < 0.02 || w < 4 || h < 4) return;
  const rad = Math.min(r, Math.min(w, h) / 2);
  ctx.save();
  ctx.shadowColor = 'transparent';
  rrPath(ctx, x, y, w, h, rad);
  ctx.clip();
  // top gloss
  const g = ctx.createLinearGradient(0, y, 0, y + h * 0.6);
  g.addColorStop(0, `rgba(255,255,255,${0.62 * a})`);
  g.addColorStop(0.6, `rgba(255,255,255,${0.18 * a})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h * 0.6);
  // diagonal light streak
  const s = ctx.createLinearGradient(x, y, x + w, y + h * 0.75);
  s.addColorStop(0, 'rgba(255,255,255,0)');
  s.addColorStop(0.2, 'rgba(255,255,255,0)');
  s.addColorStop(0.3, `rgba(255,255,255,${0.55 * a})`);
  s.addColorStop(0.37, 'rgba(255,255,255,0)');
  s.addColorStop(0.43, `rgba(255,255,255,${0.28 * a})`);
  s.addColorStop(0.47, 'rgba(255,255,255,0)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = s;
  ctx.fillRect(x, y, w, h);
  // bright rim, strongest on top
  const lw = Math.max(1.5, Math.min(w, h) * 0.05);
  const rim = ctx.createLinearGradient(0, y, 0, y + h);
  rim.addColorStop(0, `rgba(255,255,255,${1 * a})`);
  rim.addColorStop(0.5, `rgba(255,255,255,${0.3 * a})`);
  rim.addColorStop(1, `rgba(255,255,255,${0.5 * a})`);
  ctx.strokeStyle = rim;
  ctx.lineWidth = lw;
  rrPath(ctx, x + lw / 2, y + lw / 2, w - lw, h - lw, Math.max(0, rad - lw / 2));
  ctx.stroke();
  ctx.restore();
}
