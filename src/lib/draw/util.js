// Small colour / geometry helpers shared by every drawing module.

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function hex2rgb(h) {
  let s = String(h || '#000000').replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex, a = 1) {
  const [r, g, b] = hex2rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function mix(a, b, t) {
  const A = hex2rgb(a);
  const B = hex2rgb(b);
  return (
    '#' +
    A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
  );
}

export const lighten = (h, t) => mix(h, '#ffffff', t);
export const darken = (h, t) => mix(h, '#000000', t);

export function luminance(hex) {
  const [r, g, b] = hex2rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Deterministic PRNG so sparkles / grain never flicker between renders. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rounded-rect path with a fallback for browsers without ctx.roundRect. */
export function rrPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

/** Metallic (zari / gold-leaf) gradient built from two accent colours. */
export function metal(ctx, x0, y0, x1, y1, accent, accent2) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  const light = accent2 || lighten(accent, 0.45);
  g.addColorStop(0, light);
  g.addColorStop(0.28, accent);
  g.addColorStop(0.55, darken(accent, 0.28));
  g.addColorStop(0.8, accent);
  g.addColorStop(1, light);
  return g;
}

/** Soft radial glow. */
export function glow(ctx, cx, cy, r, color, alpha = 0.5, inner = 0) {
  const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.45, rgba(color, alpha * 0.4));
  g.addColorStop(1, rgba(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

/** Run fn four times, once per corner, with the origin on that corner and axes pointing inward. */
export function eachCorner(ctx, W, H, inset, fn) {
  const cs = [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ];
  cs.forEach(([x, y, sx, sy], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    fn(i);
    ctx.restore();
  });
}

/**
 * Walk the four edges of a rectangle. For every step fn() is called with the context already
 * transformed so that local +x runs along the edge and local +y points to the inside.
 */
export function alongRect(ctx, x, y, w, h, step, skip, fn) {
  const edges = [
    { sx: x, sy: y, dx: 1, dy: 0, nx: 0, ny: 1, len: w },
    { sx: x + w, sy: y, dx: 0, dy: 1, nx: -1, ny: 0, len: h },
    { sx: x + w, sy: y + h, dx: -1, dy: 0, nx: 0, ny: -1, len: w },
    { sx: x, sy: y + h, dx: 0, dy: -1, nx: 1, ny: 0, len: h },
  ];
  edges.forEach((e, ei) => {
    const n = Math.max(0, Math.floor((e.len - skip * 2) / step));
    const used = n * step;
    const off = (e.len - used) / 2;
    for (let i = 0; i < n; i++) {
      const t = off + i * step;
      ctx.save();
      ctx.translate(e.sx + e.dx * t, e.sy + e.dy * t);
      ctx.transform(e.dx, e.dy, e.nx, e.ny, 0, 0);
      fn(i, ei);
      ctx.restore();
    }
  });
}
