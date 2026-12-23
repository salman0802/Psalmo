// Photo frames: circle / arch / rounded rectangle / square, each with one clean solid border
// (no rings, glow, shadow or ornaments around the person), plus a built-in placeholder avatar.

import { TAU, mix, lighten, darken, luminance, rrPath } from './util.js';

export const FRAME_ASPECT = { circle: 1, arch: 1.28, rounded: 1.16, rect: 1.12 };

/** Older saved designs may still say 'cutout' - it is now the same as 'arch'. */
export const normShape = (shape) => (shape === 'cutout' ? 'arch' : shape);

/** Width/height of a frame whose visual "size" is `box`. */
export function frameSize(shape, box) {
  const a = FRAME_ASPECT[normShape(shape)] || 1;
  const w = a === 1 ? box : box * 1.02 / Math.sqrt(a);
  return { w, h: w * a };
}

export function shapePath(ctx, shape, x, y, w, h) {
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, TAU);
  } else if (shape === 'rounded') {
    rrPath(ctx, x, y, w, h, w * 0.14);
  } else if (shape === 'rect') {
    rrPath(ctx, x, y, w, h, w * 0.025);
  } else {
    // arch: straight sides, semicircular dome
    const r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }
}

/** Draw a cover-fit image with zoom + pan (pan is clamped so the frame is always filled). */
export function drawCover(c, src, x, y, w, h, zoom = 1, panX = 0, panY = 0) {
  const sw = src.width;
  const sh = src.height;
  if (!sw || !sh) return;
  const s = Math.max(w / sw, h / sh) * Math.max(1, zoom);
  const dw = sw * s;
  const dh = sh * s;
  const maxX = Math.max(0, (dw - w) / 2);
  const maxY = Math.max(0, (dh - h) / 2);
  const ox = x + (w - dw) / 2 + (panX / 100) * maxX;
  const oy = y + (h - dh) / 2 + (panY / 100) * maxY;
  c.drawImage(src, ox, oy, dw, dh);
}

/** Stylish stand-in shown until a photo is uploaded. */
export function drawAvatar(c, x, y, w, h, pal) {
  const top = mix(pal.accent2, pal.bg2, 0.5);
  const bot = mix(pal.accent, pal.bg1, 0.62);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  const mid = mix(top, bot, 0.5);
  const sil = luminance(mid) > 0.38 ? darken(mid, 0.5) : lighten(mid, 0.5);
  // soft light
  const rg = c.createRadialGradient(x + w / 2, y + h * 0.32, 0, x + w / 2, y + h * 0.32, w * 0.7);
  rg.addColorStop(0, 'rgba(255,255,255,0.35)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rg;
  c.fillRect(x, y, w, h);
  c.fillStyle = sil;
  const cx = x + w / 2;
  // one opaque silhouette: sloping shoulders into a neck, plus the head
  c.beginPath();
  c.moveTo(cx - w * 0.47, y + h * 1.01);
  c.bezierCurveTo(cx - w * 0.47, y + h * 0.74, cx - w * 0.22, y + h * 0.72, cx - w * 0.075, y + h * 0.6);
  c.lineTo(cx + w * 0.075, y + h * 0.6);
  c.bezierCurveTo(cx + w * 0.22, y + h * 0.72, cx + w * 0.47, y + h * 0.74, cx + w * 0.47, y + h * 1.01);
  c.closePath();
  c.fill();
  c.beginPath();
  c.arc(cx, y + h * 0.38, w * 0.17, 0, TAU);
  c.fill();
}

/** One clean solid line just outside the photo. spec.border = { color, width } or null for none. */
function drawBorder(ctx, spec) {
  const b = spec.border;
  if (!b || !(b.width > 0)) return;
  ctx.save();
  ctx.lineJoin = 'round';
  shapePath(ctx, spec.shape, spec.x - b.width / 2, spec.y - b.width / 2, spec.w + b.width, spec.h + b.width);
  ctx.strokeStyle = b.color;
  ctx.lineWidth = b.width;
  ctx.stroke();
  ctx.restore();
}

/**
 * spec: { shape, x, y, w, h, photo (canvas|null), adj {zoom,x,y}, border {color,width}|null, pal }
 * Only the photo and its one border are painted - nothing decorative around it.
 */
export function drawPhotoFrame(ctx, rawSpec) {
  const spec = { ...rawSpec, shape: normShape(rawSpec.shape) };
  const { shape, x, y, w, h, photo, adj, pal } = spec;
  ctx.save();
  shapePath(ctx, shape, x, y, w, h);
  ctx.clip();
  if (photo) drawCover(ctx, photo, x, y, w, h, adj.zoom, adj.x, adj.y);
  else drawAvatar(ctx, x, y, w, h, pal);
  ctx.restore();
  drawBorder(ctx, spec);
}
