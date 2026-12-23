// Procedural surface textures - wood, marble, paper, linen, chalkboard, halftone, watercolour.
//
// Every texture is baked once into an offscreen canvas and cached, so dragging things around or
// retyping the verse never re-bakes it. The bake size follows the destination scale (plan.res), so a
// tiny template thumbnail costs almost nothing while the 1080p export is full quality.
// All randomness is seeded: the same poster always gets the same grain.

import { rng, hex2rgb, mix, clamp, TAU } from './util.js';

/* ------------------------------------------------------------------ noise */

const NOISE = new Map();
function noiseOf(seed) {
  if (NOISE.has(seed)) return NOISE.get(seed);
  const N = 256;
  const r = rng(seed * 7919 + 13);
  const lat = new Float32Array(N * N);
  for (let i = 0; i < lat.length; i++) lat[i] = r();
  const n2 = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const x0 = xi & 255;
    const y0 = (yi & 255) * N;
    const x1 = (xi + 1) & 255;
    const y1 = ((yi + 1) & 255) * N;
    const a = lat[y0 + x0];
    const b = lat[y0 + x1];
    const c = lat[y1 + x0];
    const d = lat[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, oct = 4) => {
    let s = 0;
    let a = 0.5;
    let f = 1;
    let norm = 0;
    for (let i = 0; i < oct; i++) {
      s += a * n2(x * f, y * f);
      norm += a;
      a *= 0.5;
      f *= 2.03;
    }
    return s / norm;
  };
  const out = { n2, fbm };
  NOISE.set(seed, out);
  return out;
}

const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ cache */

const CACHE = new Map();
let cachedPx = 0;
const MAX_PX = 14e6;

function remember(key, canvas) {
  CACHE.set(key, canvas);
  cachedPx += canvas.width * canvas.height;
  while (cachedPx > MAX_PX && CACHE.size > 1) {
    const oldest = CACHE.keys().next().value;
    const c = CACHE.get(oldest);
    cachedPx -= c.width * c.height;
    CACHE.delete(oldest);
  }
  return canvas;
}

function cached(key, build) {
  const hit = CACHE.get(key);
  if (hit) {
    CACHE.delete(key); // refresh recency
    CACHE.set(key, hit);
    return hit;
  }
  return remember(key, build());
}

const newCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  return c;
};

/** Run shade(x, y, rgb) over every pixel of a wd x hd bitmap that stands for a W x H design. */
function bake(wd, hd, W, H, shade) {
  const c = newCanvas(wd, hd);
  const g = c.getContext('2d');
  const img = g.createImageData(c.width, c.height);
  const d = img.data;
  const sx = W / c.width;
  const sy = H / c.height;
  const rgb = [0, 0, 0];
  let i = 0;
  for (let y = 0; y < c.height; y++) {
    const ly = (y + 0.5) * sy;
    for (let x = 0; x < c.width; x++) {
      shade((x + 0.5) * sx, ly, rgb);
      d[i++] = rgb[0];
      d[i++] = rgb[1];
      d[i++] = rgb[2];
      d[i++] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

/* ------------------------------------------------------------------ shaders */

const lerp3 = (a, b, t, out) => {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
};

const SHADERS = {
  /** Horizontal planks with flowing grain. o: a (light) b (dark) plank (fraction of the short side) */
  wood(W, H, o) {
    const a = hex2rgb(o.a || '#a8743f');
    const b = hex2rgb(o.b || '#5c3718');
    const u = Math.min(W, H);
    const ph = u * (o.plank || 0.2);
    const { n2, fbm } = noiseOf(o.seed || 3);
    return (x, y, out) => {
      const pi = Math.floor(y / ph);
      const ly = y - pi * ph;
      const off = pi * 19.37;
      const warp = fbm(x * 0.0013 + off, ly * 0.003, 3);
      const rings = Math.sin(ly * 0.07 + warp * 17 + off);
      const fiber = fbm(x * 0.0026 + off * 2, ly * 0.12, 3);
      const t = clamp(0.3 * (rings * 0.5 + 0.5) + 0.8 * fiber - 0.12, 0, 1);
      lerp3(b, a, t, out);
      const tone = 0.9 + 0.2 * n2(pi * 3.1, 7.7);
      let k = tone;
      if (ly < 2.5) k *= 0.3;
      else if (ly < 5.5) k *= 0.3 + ((ly - 2.5) / 3) * 0.7;
      else if (ly > ph - 2.2) k *= 1.16;
      out[0] *= k;
      out[1] *= k;
      out[2] *= k;
    };
  },

  /** Veined marble. o: a (stone) v (vein) v2 (second, thinner vein - gold on black marble) */
  marble(W, H, o) {
    const a = hex2rgb(o.a || '#f3f0ea');
    const v = hex2rgb(o.v || '#8b8896');
    const v2 = hex2rgb(o.v2 || o.v || '#c9a24a');
    const { fbm } = noiseOf(o.seed || 5);
    const s = o.scale || 1;
    return (x, y, out) => {
      const xs = x * s;
      const ys = y * s;
      const n = fbm(xs * 0.0022, ys * 0.0022, 5);
      const p1 = xs * 0.0034 + ys * 0.0019 + n * 4.4;
      const s1 = Math.abs(Math.sin(p1 * Math.PI));
      const vein = 1 - smooth(0, 0.05, s1);
      const soft = 1 - smooth(0, 0.28, s1);
      const n2v = fbm(xs * 0.003 + 9, ys * 0.003 + 9, 4);
      const p2 = xs * 0.0022 - ys * 0.0032 + n2v * 3.6;
      const s2 = Math.abs(Math.sin(p2 * Math.PI));
      const vein2 = 1 - smooth(0, 0.028, s2);
      const cloud = fbm(xs * 0.005 + 3, ys * 0.005 + 3, 4);
      const k = 0.93 + 0.14 * cloud;
      out[0] = a[0] * k;
      out[1] = a[1] * k;
      out[2] = a[2] * k;
      const m1 = clamp(soft * 0.22 + vein * 0.5, 0, 0.85);
      out[0] += (v[0] - out[0]) * m1;
      out[1] += (v[1] - out[1]) * m1;
      out[2] += (v[2] - out[2]) * m1;
      const m2 = vein2 * 0.85;
      out[0] += (v2[0] - out[0]) * m2;
      out[1] += (v2[1] - out[1]) * m2;
      out[2] += (v2[2] - out[2]) * m2;
    };
  },

  /** Old paper / parchment / kraft. o: a stain burn age edge fiber fleck */
  paper(W, H, o) {
    const a = hex2rgb(o.a || '#ecd9a8');
    const st = hex2rgb(o.stain || mix(o.a || '#ecd9a8', '#7a4a14', 0.45));
    const burn = hex2rgb(o.burn || '#4a2a0c');
    const age = o.age ?? 0.5;
    const edge = o.edge ?? 0;
    const fiber = o.fiber ?? 0.05;
    const fleck = o.fleck ?? 0;
    const u = Math.min(W, H);
    const { n2, fbm } = noiseOf(o.seed || 7);
    return (x, y, out) => {
      const m = fbm(x * 0.0016, y * 0.0016, 4);
      const t = clamp((m - 0.42) * age * 3, 0, 1);
      lerp3(a, st, t, out);
      const f = n2(x * 0.8, y * 0.8) - 0.5;
      const f2 = n2(x * 0.05, y * 0.9) - 0.5;
      const lum = 1 + f * fiber * 1.2 + f2 * fiber * 0.9;
      out[0] *= lum;
      out[1] *= lum;
      out[2] *= lum;
      if (fleck && n2(x * 1.7 + 11, y * 1.7 + 3) > 0.9) {
        out[0] *= 0.62;
        out[1] *= 0.62;
        out[2] *= 0.62;
      }
      if (edge) {
        const d = Math.min(x, y, W - x, H - y) / u;
        const wob = fbm(x * 0.005, y * 0.005, 4);
        const e = clamp(1 - (d - 0.004 + (wob - 0.5) * 0.06) / (0.11 * edge), 0, 1);
        const k = e * e * (3 - 2 * e) * 0.92;
        out[0] += (burn[0] - out[0]) * k;
        out[1] += (burn[1] - out[1]) * k;
        out[2] += (burn[2] - out[2]) * k;
      }
    };
  },

  /** Pebbled leather book cover. o: a (leather colour) */
  leather(W, H, o) {
    const a = hex2rgb(o.a || '#5a2230');
    const { n2, fbm } = noiseOf(o.seed || 17);
    return (x, y, out) => {
      const p = n2(x * 0.17, y * 0.17);
      const q = n2(x * 0.41 + 17, y * 0.41 + 5);
      const pebble = smooth(0.28, 0.64, p);
      const crease = 1 - smooth(0, 0.07, Math.abs(p - 0.5));
      const mott = fbm(x * 0.0035, y * 0.0035, 4);
      let k = 0.8 + 0.3 * pebble - 0.34 * crease + (q - 0.5) * 0.1 + (mott - 0.5) * 0.38;
      const edge = Math.min(x / W, 1 - x / W, y / H, 1 - y / H);
      k *= 0.78 + 0.22 * smooth(0, 0.12, edge);
      out[0] = a[0] * k;
      out[1] = a[1] * k;
      out[2] = a[2] * k;
    };
  },

  /** Sandstone / limestone. o: a (light) b (dark) */
  stone(W, H, o) {
    const a = hex2rgb(o.a || '#d3c29f');
    const b = hex2rgb(o.b || '#8d795a');
    const { n2, fbm } = noiseOf(o.seed || 19);
    return (x, y, out) => {
      const m = fbm(x * 0.0045, y * 0.0045, 5);
      const strata = fbm(x * 0.0009, y * 0.011, 3);
      const t = clamp(0.55 * m + 0.55 * (strata - 0.5) + 0.12, 0, 1);
      lerp3(a, b, t * 0.78, out);
      const grain = n2(x * 0.9, y * 0.9) - 0.5;
      const pit = n2(x * 0.21 + 9, y * 0.21 + 3) > 0.87 ? 0.8 : 1;
      const k = (1 + grain * 0.17) * pit;
      out[0] *= k;
      out[1] *= k;
      out[2] *= k;
    };
  },

  /** Dusty chalkboard. o: a (dark) b (lighter) */
  slate(W, H, o) {
    const a = hex2rgb(o.a || '#1b3a31');
    const b = hex2rgb(o.b || '#2d5648');
    const { n2, fbm } = noiseOf(o.seed || 13);
    return (x, y, out) => {
      const t = fbm(x * 0.0018, y * 0.0018, 3);
      lerp3(a, b, t * 0.85, out);
      const smear = fbm(x * 0.0011 + y * 0.0024, y * 0.0011 - x * 0.0007, 4);
      const wipe = smooth(0.52, 0.82, smear) * 0.2;
      const speck = n2(x * 1.1, y * 1.1) > 0.93 ? 0.06 : 0;
      const k = wipe + speck;
      out[0] += (225 - out[0]) * k;
      out[1] += (235 - out[1]) * k;
      out[2] += (228 - out[2]) * k;
      const edge = Math.min(x / W, 1 - x / W, y / H, 1 - y / H);
      const vg = 0.78 + 0.22 * smooth(0, 0.2, edge);
      out[0] *= vg;
      out[1] *= vg;
      out[2] *= vg;
    };
  },
};

const RES = { wood: 0.55, marble: 0.8, paper: 0.8, leather: 0.9, stone: 0.8, slate: 0.6 };

/** The cached bitmap for a texture. res = destination scale (1 = export). */
export function textureCanvas(kind, W, H, res, o = {}) {
  const f = (RES[kind] || 0.8) * clamp(res, 0.1, 1);
  const wd = Math.max(48, Math.ceil(W * f));
  const hd = Math.max(48, Math.ceil(H * f));
  const key = `${kind}|${wd}x${hd}|${W}x${H}|${JSON.stringify(o)}`;
  return cached(key, () => bake(wd, hd, W, H, SHADERS[kind](W, H, o)));
}

/** Paint a whole-poster texture; callers clip first if they only want part of it. */
export function paintTexture(ctx, kind, W, H, res, o) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(textureCanvas(kind, W, H, res, o), 0, 0, W, H);
  ctx.restore();
}

/* ------------------------------------------------------------------ grain (film / paper tooth) */

let tile = null;
function grainTile() {
  if (tile) return tile;
  const c = newCanvas(256, 256);
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const r = rng(99);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 90 + r() * 120;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  tile = c;
  return c;
}

/** Soft monochrome grain over everything painted so far. */
export function paintGrain(ctx, W, H, alpha = 0.08, mode = 'overlay') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = mode;
  const pat = ctx.createPattern(grainTile(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ halftone dots (pop art) */

/**
 * Dots that grow along a direction or from a point. o: color, step (px), max (0-1 of the step),
 * from: [x, y] fractions where the dots are biggest, reach (fraction of the diagonal they fade over)
 */
export function paintHalftone(ctx, W, H, res, o = {}) {
  const f = clamp(res, 0.15, 1);
  const wd = Math.ceil(W * f);
  const hd = Math.ceil(H * f);
  const key = `halftone|${wd}x${hd}|${JSON.stringify(o)}`;
  const c = cached(key, () => {
    const cv = newCanvas(wd, hd);
    const g = cv.getContext('2d');
    g.scale(cv.width / W, cv.height / H);
    const step = o.step || Math.min(W, H) * 0.022;
    const [fx, fy] = o.from || [0, 1];
    const reach = (o.reach || 0.9) * Math.hypot(W, H);
    g.fillStyle = o.color || '#000000';
    const ang = Math.PI / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const span = Math.hypot(W, H);
    g.beginPath();
    for (let gy = -span; gy < span; gy += step) {
      for (let gx = -span; gx < span; gx += step) {
        const x = gx * ca - gy * sa + W / 2;
        const y = gx * sa + gy * ca + H / 2;
        if (x < -step || y < -step || x > W + step || y > H + step) continue;
        const d = Math.hypot(x - fx * W, y - fy * H) / reach;
        const r = (step / 2) * (o.max ?? 0.85) * clamp(1 - d, 0, 1);
        if (r < 0.4) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
    }
    g.fill();
    return cv;
  });
  ctx.save();
  ctx.drawImage(c, 0, 0, W, H);
  ctx.restore();
}
