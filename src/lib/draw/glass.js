// Frosted-glass panels for the "glass" poster styles.
//
// drawGlass() blurs whatever is already painted on the canvas underneath a rectangle (or circle),
// then lays a tint, a soft sheen, a bright edge and a drop shadow over it - the "glassmorphism" look.
// The blur is a down/up-sampling pyramid rather than ctx.filter, so it works in every browser
// (Safari and iOS included) and at every preview / export scale.

import { rgba, TAU } from './util.js';

const pool = [];
function scratch(i, w, h) {
  const c = pool[i] || (pool[i] = document.createElement('canvas'));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

/** Paint a blurred copy of the pixels already under `rect` (logical units) into the current clip. */
function frost(ctx, rect, blur) {
  const t = ctx.getTransform();
  const sx = t.a || 1;
  const sy = t.d || 1;
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const pad = blur * 1.3;
  const x0 = Math.max(0, Math.floor((rect.x - pad) * sx + t.e));
  const y0 = Math.max(0, Math.floor((rect.y - pad) * sy + t.f));
  const x1 = Math.min(cw, Math.ceil((rect.x + rect.w + pad) * sx + t.e));
  const y1 = Math.min(ch, Math.ceil((rect.y + rect.h + pad) * sy + t.f));
  const sw = x1 - x0;
  const sh = y1 - y0;
  if (sw < 4 || sh < 4) return;

  // each halving ~doubles the blur radius; 2^levels ~ blur radius in device pixels
  const levels = Math.max(1, Math.min(6, Math.round(Math.log2(Math.max(2, blur * sx * 0.7)))));
  const sizes = [];
  let w = sw;
  let h = sh;
  for (let i = 0; i < levels; i++) {
    w = Math.max(2, Math.round(w / 2));
    h = Math.max(2, Math.round(h / 2));
    sizes.push([w, h]);
  }
  const cvs = sizes.map(([cwid, chei], i) => {
    const c = scratch(i, cwid, chei);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.clearRect(0, 0, cwid, chei);
    return c;
  });
  // down
  cvs[0].getContext('2d').drawImage(ctx.canvas, x0, y0, sw, sh, 0, 0, sizes[0][0], sizes[0][1]);
  for (let i = 1; i < levels; i++) cvs[i].getContext('2d').drawImage(cvs[i - 1], 0, 0, sizes[i - 1][0], sizes[i - 1][1], 0, 0, sizes[i][0], sizes[i][1]);
  // and back up, smoothing as it grows
  for (let i = levels - 1; i > 0; i--) {
    const g = cvs[i - 1].getContext('2d');
    g.clearRect(0, 0, sizes[i - 1][0], sizes[i - 1][1]);
    g.drawImage(cvs[i], 0, 0, sizes[i][0], sizes[i][1], 0, 0, sizes[i - 1][0], sizes[i - 1][1]);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cvs[0], 0, 0, sizes[0][0], sizes[0][1], (x0 - t.e) / sx, (y0 - t.f) / sy, sw / sx, sh / sy);
  ctx.restore();
}

/**
 * rect: {x, y, w, h}   o: { u, shape: 'rect'|'circle', radius (px), tone: 'light'|'dark',
 *                          tint, alpha, blur (px), shadow (0-1.5) }
 */
export function drawGlass(ctx, rect, o = {}) {
  const { x, y, w, h } = rect;
  if (!(w > 4 && h > 4)) return;
  const u = o.u || Math.min(w, h);
  const circle = o.shape === 'circle';
  const dark = o.tone === 'dark';
  const rad = Math.min(o.radius ?? u * 0.045, w / 2, h / 2);
  const mx = x + w / 2;
  const my = y + h / 2;
  const mr = Math.min(w, h) / 2;
  const k = ctx.getTransform().a || 1; // shadowBlur ignores the transform, so scale it by hand

  const sub = () => {
    if (circle) {
      ctx.moveTo(mx + mr, my);
      ctx.arc(mx, my, mr, 0, TAU);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  };
  const path = () => {
    ctx.beginPath();
    sub();
  };

  // 1. soft shadow, kept outside the glass so it can't muddy the frosted surface
  const sh = o.shadow ?? 1;
  if (sh > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - u, y - u, w + 2 * u, h + 2 * u);
    sub();
    ctx.clip('evenodd');
    ctx.shadowColor = `rgba(0,0,0,${(dark ? 0.42 : 0.26) * sh})`;
    ctx.shadowBlur = u * 0.05 * k;
    ctx.shadowOffsetY = u * 0.016 * k;
    ctx.fillStyle = '#000';
    path();
    ctx.fill();
    ctx.restore();
  }

  // 2. frosted backdrop + tint + sheen
  ctx.save();
  path();
  ctx.clip();
  frost(ctx, rect, o.blur ?? u * 0.03);
  const tint = o.tint || (dark ? '#0a0e32' : '#ffffff');
  const a = o.alpha ?? (dark ? 0.36 : 0.3);
  const wash = ctx.createLinearGradient(x, y, x + w, y + h);
  wash.addColorStop(0, rgba(tint, Math.min(1, a * 1.35)));
  wash.addColorStop(0.6, rgba(tint, a));
  wash.addColorStop(1, rgba(tint, a * 0.72));
  ctx.fillStyle = wash;
  ctx.fillRect(x, y, w, h);
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.7, y + h * 0.95);
  sheen.addColorStop(0, 'rgba(255,255,255,0.26)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // 3. glassy edge: bright where the light hits (top-left), faint along the middle, a glint bottom-right
  const edge = ctx.createLinearGradient(x, y, x + w, y + h);
  edge.addColorStop(0, 'rgba(255,255,255,0.9)');
  edge.addColorStop(0.42, 'rgba(255,255,255,0.24)');
  edge.addColorStop(0.58, 'rgba(255,255,255,0.14)');
  edge.addColorStop(1, 'rgba(255,255,255,0.55)');
  ctx.save();
  ctx.lineWidth = Math.max(u * 0.0036, 1.2 / k);
  ctx.strokeStyle = edge;
  path();
  ctx.stroke();
  ctx.restore();
}
