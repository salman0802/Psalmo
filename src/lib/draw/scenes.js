// Procedural artwork - the default picture for every poster template until the user uploads one.
// Each scene paints into the rectangle (x, y, w, h); the caller clips it to the art shape.
// Everything is vector code, so there are no external images.

import { TAU, rgba, mix, lighten, darken, rng, glow } from './util.js';
import { SCENES2 } from './scenes2.js';
import { SCENES3 } from './scenes3.js';
import { rays, sparkles, bokeh, hills, star4, leaf, wheat, jasmine, crossPath, lotus } from './ornaments.js';

const vgrad = (ctx, y0, y1, stops) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

function blob(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function tree(ctx, x, baseY, s, trunk, c1, c2, seed = 3) {
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.06, baseY);
  ctx.quadraticCurveTo(x - s * 0.03, baseY - s * 0.4, x - s * 0.11, baseY - s * 0.8);
  ctx.lineTo(x + s * 0.11, baseY - s * 0.8);
  ctx.quadraticCurveTo(x + s * 0.03, baseY - s * 0.4, x + s * 0.06, baseY);
  ctx.closePath();
  ctx.fill();
  const r = rng(seed);
  for (let i = 0; i < 22; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * s * 0.48;
    blob(ctx, x + Math.cos(a) * d * 1.25, baseY - s * 0.98 + Math.sin(a) * d * 0.7, s * (0.14 + r() * 0.13), i % 3 ? c1 : c2);
  }
}

function sheep(ctx, x, y, s, wool = '#f5efe3', skin = '#3a2a22', dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = skin;
  [-0.22, -0.08, 0.1, 0.24].forEach((lx) => ctx.fillRect(s * lx - s * 0.03, s * 0.12, s * 0.06, s * 0.3));
  [[0, 0, 0.3], [-0.24, 0.02, 0.23], [0.22, 0.02, 0.23], [-0.1, -0.14, 0.24], [0.1, -0.14, 0.24], [0, 0.08, 0.28], [-0.3, -0.06, 0.18]].forEach(([dx, dy, rr]) => {
    blob(ctx, s * dx, s * dy, s * rr, wool);
  });
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(s * 0.4, -s * 0.02, s * 0.15, s * 0.115, 0.25, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.31, -s * 0.12, s * 0.07, s * 0.035, -0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function cross(ctx, cx, cy, h, color) {
  crossPath(ctx, cx, cy, h);
  ctx.fillStyle = color;
  ctx.fill();
}

function cloud(ctx, x, y, s, color) {
  [[0, 0, 0.5, 0.2], [0.35, -0.08, 0.34, 0.2], [-0.36, -0.02, 0.3, 0.16], [0.7, 0.03, 0.3, 0.13]].forEach(([dx, dy, rx, ry]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + s * dx, y + s * dy, s * rx, s * ry, 0, 0, TAU);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------ landscapes */

const LAND = {
  golden: {
    sky: [[0, '#ffeab4'], [0.4, '#ffc765'], [1, '#f2902c']],
    sun: { x: 0.5, y: 0.46, c: '#fff6d8', glow: '#ffd36a' },
    far: '#e29a3a',
    mid: '#c2701f',
    near: '#8d4614',
    horizon: 0.6,
    wheat: true,
    cross: true,
  },
  meadow: {
    sky: [[0, '#4d5fa6'], [0.3, '#c9779a'], [0.55, '#f9a470'], [0.78, '#ffd78e']],
    sun: { x: 0.62, y: 0.56, c: '#fff3cf', glow: '#ffb35a' },
    far: '#b08ad8',
    mid: '#72b84c',
    near: '#3f9a38',
    horizon: 0.62,
    tree: true,
    sheep: true,
    river: true,
  },
  olive: {
    sky: [[0, '#0e3a43'], [0.45, '#3d8a7c'], [0.72, '#f0b560'], [1, '#ffd890']],
    sun: { x: 0.28, y: 0.6, c: '#fff1c8', glow: '#ffc063' },
    far: '#2c6a58',
    mid: '#2a5a3c',
    near: '#1b3d2a',
    horizon: 0.64,
    tree: true,
    olive: true,
  },
};

/** Sunrise / sunset countryside: sky, sun, layered hills, plus a preset-specific foreground. */
export function landscape(ctx, x, y, w, h, preset = 'meadow') {
  const P = LAND[preset] || LAND.meadow;
  const u = Math.min(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h * P.horizon + h * 0.1, P.sky);
  ctx.fillRect(0, 0, w, h);
  const sx = w * P.sun.x;
  const sy = h * P.sun.y;
  glow(ctx, sx, sy, Math.max(w, h) * 0.8, P.sun.glow, 0.55);
  rays(ctx, sx, sy, Math.max(w, h) * 1.1, 26, '#fff0c0', 0.16, 0.2, 0.45);
  blob(ctx, sx, sy, u * 0.085, P.sun.c);
  glow(ctx, sx, sy, u * 0.22, '#ffffff', 0.35);
  if (preset === 'meadow') {
    cloud(ctx, w * 0.2, h * 0.2, u * 0.34, rgba('#ffc8a8', 0.55));
    cloud(ctx, w * 0.78, h * 0.12, u * 0.3, rgba('#ffd9b8', 0.5));
    cloud(ctx, w * 0.45, h * 0.34, u * 0.26, rgba('#ffb88e', 0.45));
  }
  const hz = h * P.horizon;
  hills(ctx, w, hz - h * 0.02, h, P.far, h * 0.035, 11);
  if (P.cross) {
    cross(ctx, w * 0.27, hz - h * 0.085, u * 0.2, darken(P.mid, 0.5));
    cross(ctx, w * 0.2, hz - h * 0.055, u * 0.12, darken(P.mid, 0.5));
    cross(ctx, w * 0.34, hz - h * 0.05, u * 0.12, darken(P.mid, 0.5));
  }
  hills(ctx, w, hz + h * 0.03, h, P.mid, h * 0.04, 12);
  if (P.river) {
    ctx.fillStyle = vgrad(ctx, hz + h * 0.05, h * 0.9, [[0, rgba('#ffd9a0', 0.85)], [1, rgba('#7fb0c8', 0.55)]]);
    ctx.beginPath();
    ctx.moveTo(w * 0.52, hz + h * 0.06);
    ctx.bezierCurveTo(w * 0.62, hz + h * 0.12, w * 0.5, hz + h * 0.2, w * 0.78, h);
    ctx.lineTo(w * 0.98, h);
    ctx.bezierCurveTo(w * 0.78, hz + h * 0.22, w * 0.7, hz + h * 0.1, w * 0.6, hz + h * 0.055);
    ctx.closePath();
    ctx.fill();
  }
  if (P.tree) tree(ctx, w * (P.olive ? 0.22 : 0.16), hz + h * 0.2, u * 0.78, '#2a1a12', darken(P.near, 0.1), mix(P.near, '#7fbf5a', 0.25), 5);
  if (P.olive) tree(ctx, w * 0.78, hz + h * 0.14, u * 0.5, '#2a1a12', darken(P.near, 0.1), mix(P.near, '#9fc46a', 0.3), 9);
  hills(ctx, w, hz + h * 0.14, h, P.near, h * 0.03, 13);
  if (P.sheep) {
    sheep(ctx, w * 0.33, hz + h * 0.25, u * 0.18, '#f7f0e4', '#3a2a22', 1);
    sheep(ctx, w * 0.5, hz + h * 0.3, u * 0.13, '#efe6d6', '#3a2a22', -1);
  }
  if (P.wheat) {
    const r = rng(21);
    for (let i = 0; i < 46; i++) {
      const wx = r() * w;
      const wy = h * (0.83 + r() * 0.22);
      wheat(ctx, wx, wy, u * (0.16 + r() * 0.14), -Math.PI / 2 + (r() - 0.5) * 0.5, '#e9b04a', '#b87a24', Math.max(1.5, u * 0.004));
    }
  }
  sparkles(ctx, w, h, 22, 5, '#fff3c4', u * 0.012, 0.05, 0.6);
  ctx.restore();
}

/* ------------------------------------------------------------------ cave of light */

export function caveLight(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#c4570f'], [0.5, '#8a3409'], [1, '#3d1705']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.82, h * 0.04, Math.max(w, h) * 0.95, '#ffb347', 0.62);
  glow(ctx, w * 0.84, h * 0.05, Math.max(w, h) * 0.38, '#fff0c0', 0.5);
  rays(ctx, w * 0.84, -h * 0.02, Math.max(w, h) * 1.25, 18, '#ffe0a0', 0.26, Math.PI * 0.12, 0.3);
  // ceiling rock, left
  ctx.fillStyle = '#2a1005';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.62, 0);
  ctx.lineTo(w * 0.5, h * 0.05);
  ctx.lineTo(w * 0.36, h * 0.03);
  ctx.lineTo(w * 0.27, h * 0.12);
  ctx.lineTo(w * 0.14, h * 0.1);
  ctx.lineTo(w * 0.07, h * 0.24);
  ctx.lineTo(0, h * 0.3);
  ctx.closePath();
  ctx.fill();
  // floor and rocks
  hills(ctx, w, h * 0.86, h, '#341507', h * 0.025, 4);
  [[0.04, 0.8, 0.2], [0.9, 0.78, 0.18], [0.72, 0.84, 0.12]].forEach(([fx, fy, s], i) => {
    ctx.fillStyle = i % 2 ? '#4a2009' : '#58290d';
    ctx.beginPath();
    ctx.ellipse(w * fx, h * fy + u * s * 0.35, u * s * 0.9, u * s * 0.55, 0, Math.PI, 0);
    ctx.fill();
  });
  glow(ctx, w * 0.36, h * 0.9, w * 0.7, '#ffc247', 0.55);
  // coins and gems
  const r = rng(77);
  for (let i = 0; i < 170; i++) {
    const cx = w * (0.05 + Math.pow(r(), 1.3) * 0.7);
    const cy = h * (0.84 + r() * 0.15);
    const rr = u * (0.006 + r() * 0.011);
    ctx.fillStyle = rgba(i % 7 === 0 ? '#ff7a6a' : i % 11 === 0 ? '#6fd3ff' : '#ffcc4d', 0.55 + r() * 0.45);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rr * 1.5, rr, 0, 0, TAU);
    ctx.fill();
  }
  sparkles(ctx, w, h, 70, 9, '#ffe9b0', u * 0.014, 0.05, 0.85);
  ctx.restore();
}

/* ------------------------------------------------------------------ sea at sunset */

export function seaSunset(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const hz = h * 0.66;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, hz, [[0, '#16256b'], [0.38, '#5b4c9a'], [0.7, '#f4805e'], [1, '#ffd37c']]);
  ctx.fillRect(0, 0, w, hz + 1);
  const sx = w * 0.46;
  glow(ctx, sx, hz, Math.max(w, h) * 0.85, '#ffb45c', 0.7);
  rays(ctx, sx, hz, Math.max(w, h), 22, '#ffe2a0', 0.14, -Math.PI, 0.35);
  // streaky clouds
  const r = rng(31);
  for (let i = 0; i < 9; i++) {
    const cy = h * (0.12 + r() * 0.4);
    ctx.fillStyle = rgba(i % 2 ? '#ff9b8a' : '#8a6cc0', 0.28);
    ctx.beginPath();
    ctx.ellipse(w * r(), cy, w * (0.22 + r() * 0.2), u * 0.014, 0, 0, TAU);
    ctx.fill();
  }
  blob(ctx, sx, hz - u * 0.02, u * 0.085, '#fff3cf');
  // sea
  ctx.fillStyle = vgrad(ctx, hz, h, [[0, '#f7a05c'], [0.25, '#c86a80'], [0.6, '#3a3f86'], [1, '#101c55']]);
  ctx.fillRect(0, hz, w, h - hz);
  for (let k = 0; k < 46; k++) {
    const t = k / 46;
    const yy = hz + t * (h - hz);
    const ww = w * (0.05 + t * 0.28) * (0.6 + r() * 0.7);
    ctx.fillStyle = rgba('#ffe9b0', Math.max(0, 0.6 - t * 0.55));
    ctx.fillRect(sx - ww / 2 + (r() - 0.5) * w * 0.03, yy, ww, Math.max(2, u * (0.002 + t * 0.005)));
  }
  ctx.strokeStyle = rgba('#ffffff', 0.08);
  ctx.lineWidth = Math.max(1, u * 0.002);
  for (let k = 0; k < 14; k++) {
    const yy = hz + (k / 14) * (h - hz) + u * 0.01;
    ctx.beginPath();
    for (let xx = 0; xx <= w; xx += w / 30) ctx.lineTo(xx, yy + Math.sin(xx / (u * 0.05) + k) * u * (0.002 + k * 0.0009));
    ctx.stroke();
  }
  // cliff with a cross
  ctx.fillStyle = '#140c24';
  ctx.beginPath();
  ctx.moveTo(w * 0.7, h);
  ctx.lineTo(w * 0.76, h * 0.8);
  ctx.lineTo(w * 0.84, h * 0.7);
  ctx.lineTo(w * 0.92, h * 0.66);
  ctx.lineTo(w, h * 0.63);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  cross(ctx, w * 0.9, h * 0.66 - u * 0.1, u * 0.2, '#140c24');
  sparkles(ctx, w, h, 14, 3, '#fff0c8', u * 0.01, 0.05, 0.5);
  ctx.restore();
}

/* ------------------------------------------------------------------ light orb */

export function lightOrb(ctx, x, y, w, h, tint = 'gold') {
  const u = Math.min(w, h);
  const C =
    tint === 'rose'
      ? { a: '#2a0a14', b: '#7a1f3a', g: '#ff7a9a', core: '#fff0f3' }
      : { a: '#2c1305', b: '#7a3a0c', g: '#ffb347', core: '#fff3c9' };
  ctx.save();
  ctx.translate(x, y);
  const bg = ctx.createRadialGradient(w / 2, h * 0.52, 0, w / 2, h * 0.52, Math.max(w, h) * 0.75);
  bg.addColorStop(0, C.b);
  bg.addColorStop(1, C.a);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w / 2, h * 0.5, Math.max(w, h) * 0.75, C.g, 0.7);
  rays(ctx, w / 2, h * 0.5, Math.max(w, h) * 0.9, 28, C.core, 0.2, 0.1, 0.4);
  glow(ctx, w / 2, h * 0.5, u * 0.42, C.core, 0.85);
  const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, lighten(C.g, 0.4));
  ctx.save();
  ctx.shadowColor = C.g;
  ctx.shadowBlur = u * 0.12;
  cross(ctx, w / 2, h * 0.5, h * 0.6, g);
  ctx.restore();
  bokeh(ctx, w, h, 22, 8, C.g, u * 0.015, u * 0.06, 0.28);
  sparkles(ctx, w, h, 60, 4, '#fff6d6', u * 0.016, 0, 1);
  ctx.restore();
}

/* ------------------------------------------------------------------ roses */

function rose(ctx, cx, cy, r, c1, c2) {
  ctx.save();
  ctx.translate(cx, cy);
  const layers = 4;
  for (let L = 0; L < layers; L++) {
    const rr = r * (1 - L * 0.2);
    const n = 5;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate((i / n) * TAU + L * 0.62);
      ctx.fillStyle = mix(c1, c2, L / (layers - 1));
      ctx.beginPath();
      ctx.ellipse(rr * 0.46, 0, rr * 0.56, rr * 0.43, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(darken(c1, 0.4), 0.3);
      ctx.lineWidth = Math.max(1, r * 0.022);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.strokeStyle = rgba(darken(c2, 0.45), 0.7);
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.beginPath();
  for (let a = 0; a < TAU * 2.2; a += 0.2) {
    const rad = (a / (TAU * 2.2)) * r * 0.34;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.stroke();
  ctx.restore();
}

export function blossoms(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#ffeceb'], [1, '#ffc6cb']]);
  ctx.fillRect(0, 0, w, h);
  bokeh(ctx, w, h, 16, 6, '#ffffff', u * 0.04, u * 0.16, 0.45);
  bokeh(ctx, w, h, 10, 12, '#ff8fa8', u * 0.03, u * 0.12, 0.22);
  const greens = ['#3f8a5a', '#4d9d68', '#2f7048'];
  [[0.3, 0.9, 150, 0.4], [0.55, 0.95, 110, 0.36], [0.75, 0.9, 85, 0.38], [0.45, 0.78, 130, 0.34], [0.2, 0.7, 160, 0.3], [0.85, 0.7, 60, 0.3]].forEach(([fx, fy, deg, l], i) => {
    leaf(ctx, w * fx, h * fy, u * l, u * 0.075, (deg * Math.PI) / 180 + Math.PI, greens[i % 3]);
  });
  [[0.5, 0.62, 0.2, '#e5426f', '#ff9db5'], [0.28, 0.72, 0.15, '#f26b8e', '#ffc2d1'], [0.72, 0.7, 0.16, '#d93662', '#ff8aa6'], [0.4, 0.46, 0.13, '#ff8fa8', '#ffd1dc'], [0.64, 0.5, 0.12, '#e5426f', '#ffb3c5'], [0.86, 0.52, 0.1, '#f26b8e', '#ffc2d1'], [0.17, 0.52, 0.09, '#d93662', '#ff9db5']].forEach(([fx, fy, s, c1, c2]) => {
    rose(ctx, w * fx, h * fy, u * s, c1, c2);
  });
  [[0.08, 0.8], [0.93, 0.8], [0.33, 0.35], [0.8, 0.36], [0.58, 0.3]].forEach(([fx, fy], i) => jasmine(ctx, w * fx, h * fy, u * 0.05, i));
  const r = rng(40);
  for (let i = 0; i < 18; i++) {
    ctx.save();
    ctx.translate(w * r(), h * r() * 0.75);
    ctx.rotate(r() * TAU);
    ctx.fillStyle = rgba('#ff7d9c', 0.5 + r() * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, u * 0.022, u * 0.012, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ night sky */

export function nightHills(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#040820'], [0.5, '#101d58'], [0.85, '#27337f'], [1, '#3a3f93']]);
  ctx.fillRect(0, 0, w, h);
  bokeh(ctx, w, h, 14, 2, '#7b8cff', u * 0.1, u * 0.3, 0.07);
  const r = rng(17);
  for (let i = 0; i < 260; i++) {
    const sx = r() * w;
    const sy = r() * h * 0.72;
    const big = r() > 0.94;
    ctx.fillStyle = rgba('#ffffff', 0.25 + r() * 0.7);
    if (big) {
      star4(ctx, sx, sy, u * (0.008 + r() * 0.01));
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.8, u * 0.0016 * (0.5 + r() * 1.4)), 0, TAU);
      ctx.fill();
    }
  }
  // crescent moon
  const mx = w * 0.17;
  const my = h * 0.15;
  const mr = u * 0.07;
  glow(ctx, mx, my, mr * 4, '#ffe9a8', 0.28);
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, TAU);
  ctx.clip();
  ctx.fillStyle = '#ffeab0';
  ctx.beginPath();
  ctx.rect(mx - mr * 2, my - mr * 2, mr * 4, mr * 4);
  ctx.arc(mx + mr * 0.5, my - mr * 0.18, mr * 0.88, 0, TAU);
  ctx.fill('evenodd');
  ctx.restore();
  // the great star
  const bx = w * 0.8;
  const by = h * 0.13;
  glow(ctx, bx, by, u * 0.55, '#ffd36a', 0.5);
  rays(ctx, bx, by, u * 0.8, 16, '#ffe8a0', 0.2, 0.1, 0.18);
  ctx.fillStyle = '#fff6cf';
  star4(ctx, bx, by, u * 0.13);
  ctx.fill();
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.PI / 4);
  star4(ctx, 0, 0, u * 0.07);
  ctx.fill();
  ctx.restore();
  blob(ctx, bx, by, u * 0.018, '#ffffff');
  // hills, sheep and a tree
  hills(ctx, w, h * 0.74, h, '#16206a', h * 0.035, 3);
  glow(ctx, bx, h * 0.75, w * 0.8, '#ffd36a', 0.12);
  hills(ctx, w, h * 0.82, h, '#0c1450', h * 0.03, 5);
  [[0.52, 0.805, 0.07], [0.64, 0.83, 0.055], [0.75, 0.81, 0.06]].forEach(([fx, fy, s], i) => sheep(ctx, w * fx, h * fy, u * s * 1.5, '#aeb6e6', '#0b1038', i % 2 ? -1 : 1));
  tree(ctx, w * 0.93, h * 0.9, u * 0.3, '#05081f', '#080d30', '#0d1546', 8);
  hills(ctx, w, h * 0.92, h, '#060a2e', h * 0.02, 6);
  ctx.restore();
}

/* ------------------------------------------------------------------ aurora night */

const auroraY = (b, t, h) => h * b.y + Math.sin(t * TAU * 1.2 + b.ph) * h * 0.07 + Math.sin(t * TAU * 2.6 + b.ph * 1.7) * h * 0.025;

export function auroraSky(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const big = Math.max(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#050a2c'], [0.45, '#0b3a63'], [0.8, '#2b1768'], [1, '#3b1a74']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.12, h * 0.72, big * 0.7, '#8a5cff', 0.5);
  glow(ctx, w * 0.9, h * 0.5, big * 0.6, '#16d6c4', 0.38);
  glow(ctx, w * 0.55, h * 1.0, big * 0.7, '#ff5fb0', 0.4);
  const bands = [
    { y: 0.2, th: 0.07, c: '#34f5c5', ph: 0.4 },
    { y: 0.3, th: 0.08, c: '#7a6bff', ph: 1.9 },
    { y: 0.42, th: 0.07, c: '#ff6fd8', ph: 3.2 },
    { y: 0.12, th: 0.05, c: '#9dff8a', ph: 5.0 },
  ];
  ctx.globalCompositeOperation = 'screen';
  bands.forEach((b) => {
    for (let pass = 0; pass < 3; pass++) {
      const th = h * b.th * (1 + pass * 0.6);
      const pts = 56;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const cy = auroraY(b, i / pts, h);
        if (i) ctx.lineTo((i / pts) * w, cy - th);
        else ctx.moveTo(0, cy - th);
      }
      for (let i = pts; i >= 0; i--) ctx.lineTo((i / pts) * w, auroraY(b, i / pts, h) + th);
      ctx.closePath();
      ctx.fillStyle = vgrad(ctx, h * (b.y - 0.2), h * (b.y + 0.25), [[0, rgba(b.c, 0)], [0.5, rgba(b.c, 0.24 - pass * 0.07)], [1, rgba(b.c, 0)]]);
      ctx.fill();
    }
  });
  // hanging curtains of light
  bands.slice(0, 3).forEach((b, bi) => {
    const n = 120;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const cy = auroraY(b, t, h);
      const len = h * (0.14 + 0.1 * Math.abs(Math.sin(i * 1.7 + bi)));
      ctx.fillStyle = vgrad(ctx, cy, cy + len, [[0, rgba(b.c, 0.2)], [1, rgba(b.c, 0)]]);
      ctx.fillRect(t * w, cy, Math.max(1, w / n), len);
    }
  });
  ctx.globalCompositeOperation = 'source-over';
  const r = rng(9);
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = rgba('#ffffff', 0.2 + r() * 0.7);
    ctx.beginPath();
    ctx.arc(r() * w, r() * h * 0.8, Math.max(0.8, u * 0.0016 * (0.5 + r() * 1.3)), 0, TAU);
    ctx.fill();
  }
  sparkles(ctx, w, h, 36, 3, '#ffffff', u * 0.012, 0, 0.7);
  hills(ctx, w, h * 0.93, h, '#0a1038', h * 0.03, 4);
  hills(ctx, w, h * 0.985, h, '#060a28', h * 0.02, 7);
  ctx.restore();
}

/* ------------------------------------------------------------------ sunrise over mountains */

function ridge(ctx, w, h, baseY, amp, color, seed, n = 8) {
  const r = rng(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, baseY - amp * 0.2);
  for (let i = 1; i < n; i++) {
    const px = ((i + (r() - 0.5) * 0.5) / n) * w;
    const peak = i % 2 ? amp * (0.55 + r() * 0.45) : amp * (0.04 + r() * 0.22);
    ctx.lineTo(px, baseY - peak);
  }
  ctx.lineTo(w, baseY - amp * 0.15);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

export function dawnPeaks(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  const big = Math.max(w, h);
  const hz = h * (wide ? 0.66 : 0.4);
  const sx = w * (wide ? 0.3 : 0.52);
  const sy = h * (wide ? 0.5 : 0.28);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, hz + h * 0.05, [[0, '#35338a'], [0.32, '#a95fa8'], [0.62, '#ff9f86'], [1, '#ffe2ac']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, sx, sy, big * 0.8, '#ffc58a', 0.6);
  rays(ctx, sx, sy, big * 1.1, 24, '#fff0c8', 0.15, 0.1, 0.42);
  blob(ctx, sx, sy, u * 0.07, '#fff6dc');
  glow(ctx, sx, sy, u * 0.2, '#ffffff', 0.4);
  cloud(ctx, w * 0.2, h * (wide ? 0.2 : 0.14), u * 0.3, rgba('#ffb7b0', 0.5));
  cloud(ctx, w * (wide ? 0.55 : 0.82), h * (wide ? 0.3 : 0.2), u * 0.26, rgba('#ffc7b8', 0.45));
  const layers = [
    ['#c97aa8', 0.15, 21, '#ffd2c0'],
    ['#9a5aa0', 0.19, 22, '#ffb8b0'],
    ['#6a3f8c', 0.22, 23, '#e79ab0'],
    ['#3f2a6e', 0.17, 24, '#b57aa8'],
  ];
  layers.forEach(([c, ampF, seed, mist], i) => {
    const base = hz + h * (0.03 + i * 0.07);
    ridge(ctx, w, h, base, h * ampF, c, seed, 7 + i);
    if (i === 2) {
      // a lone rock with a cross
      const px = w * (wide ? 0.14 : 0.2);
      const top = base - h * 0.2;
      ctx.fillStyle = '#4a2f78';
      ctx.beginPath();
      ctx.moveTo(px - u * 0.2, base + h * 0.04);
      ctx.lineTo(px - u * 0.03, top + u * 0.05);
      ctx.lineTo(px, top);
      ctx.lineTo(px + u * 0.04, top + u * 0.06);
      ctx.lineTo(px + u * 0.22, base + h * 0.04);
      ctx.closePath();
      ctx.fill();
      cross(ctx, px, top - u * 0.055, u * 0.11, '#2b1850');
    }
    ctx.fillStyle = vgrad(ctx, base - h * 0.1, base + h * 0.04, [[0, rgba(mist, 0)], [1, rgba(mist, 0.5)]]);
    ctx.fillRect(0, base - h * 0.1, w, h * 0.14);
  });
  hills(ctx, w, h * 0.96, h, '#241548', h * 0.02, 5);
  sparkles(ctx, w, h, 22, 8, '#fff3d0', u * 0.011, 0.02, 0.5);
  ctx.restore();
}

/* ------------------------------------------------------------------ dove of peace */

function featherShape(ctx, len, wid) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.2, -wid * 1.25, len * 0.78, -wid * 1.15, len, -wid * 0.15);
  ctx.quadraticCurveTo(len * 1.03, 0, len, wid * 0.15);
  ctx.bezierCurveTo(len * 0.78, wid * 1.0, len * 0.2, wid * 1.0, 0, 0);
  ctx.closePath();
}

/** One raised wing: two layers of feathers fanning out from the shoulder (origin). */
function wing(ctx, s, color, line) {
  const n = 9;
  [1, 0.62].forEach((lenK, layer) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const len = s * (0.55 + 0.4 * Math.sin(t * Math.PI * 0.9 + 0.15)) * lenK;
      ctx.save();
      ctx.rotate(-Math.PI * (0.42 + t * 0.5));
      featherShape(ctx, len, s * (layer ? 0.15 : 0.125));
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, layer ? '#b9d2ee' : '#a9c5e6');
      g.addColorStop(0.45, '#ffffff');
      g.addColorStop(1, color);
      ctx.shadowColor = 'rgba(30,80,150,0.28)';
      ctx.shadowBlur = s * 0.03 * (ctx.getTransform().a || 1);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = line;
      ctx.lineWidth = Math.max(1, s * 0.006);
      ctx.stroke();
      ctx.restore();
    }
  });
}

export function dove(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  glow(ctx, 0, 0, s * 1.3, '#ffffff', 0.28);
  // far wing
  ctx.save();
  ctx.translate(s * 0.02, -s * 0.06);
  ctx.rotate(0.2);
  ctx.scale(0.94, 0.94);
  wing(ctx, s, '#c3d8f1', 'rgba(70,110,170,0.35)');
  ctx.restore();
  // tail
  ctx.save();
  ctx.translate(-s * 0.3, s * 0.03);
  [-0.16, -0.05, 0.06].forEach((a, i) => {
    ctx.save();
    ctx.rotate(Math.PI + a + 0.12);
    featherShape(ctx, s * (0.62 - i * 0.04), s * 0.075);
    ctx.fillStyle = i === 1 ? '#ffffff' : '#e6f0fc';
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,110,170,0.3)';
    ctx.lineWidth = Math.max(1, s * 0.005);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
  // body, neck and head
  const bg = ctx.createLinearGradient(0, -s * 0.2, 0, s * 0.2);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#c4d9f2');
  ctx.fillStyle = bg;
  ctx.shadowColor = 'rgba(30,80,150,0.3)';
  ctx.shadowBlur = s * 0.04 * (ctx.getTransform().a || 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.4, s * 0.16, -0.1, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.3, -s * 0.07, s * 0.15, s * 0.1, -0.5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.42, -s * 0.14, s * 0.085, 0, TAU);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#f2b04a';
  ctx.beginPath();
  ctx.moveTo(s * 0.49, -s * 0.165);
  ctx.lineTo(s * 0.6, -s * 0.125);
  ctx.lineTo(s * 0.49, -s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2a4a';
  ctx.beginPath();
  ctx.arc(s * 0.445, -s * 0.152, s * 0.011, 0, TAU);
  ctx.fill();
  // olive sprig carried in the beak
  const q = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  const P0 = [s * 0.58, -s * 0.125];
  const P1 = [s * 0.72, -s * 0.07];
  const P2 = [s * 0.66, s * 0.14];
  ctx.strokeStyle = '#5d8f3c';
  ctx.lineWidth = Math.max(1.5, s * 0.014);
  ctx.beginPath();
  ctx.moveTo(P0[0], P0[1]);
  ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]);
  ctx.stroke();
  [0.28, 0.44, 0.6, 0.76, 0.92].forEach((t, i) => {
    const px = q(t, P0[0], P1[0], P2[0]);
    const py = q(t, P0[1], P1[1], P2[1]);
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.5 * side + Math.PI / 2 + (i % 2 ? 0.2 : -0.2));
      featherShape(ctx, s * 0.11, s * 0.04);
      ctx.fillStyle = side > 0 ? '#6aa84f' : '#4e8a3a';
      ctx.fill();
      ctx.restore();
    });
  });
  // near wing
  ctx.save();
  ctx.translate(s * 0.06, -s * 0.08);
  wing(ctx, s, '#dbe8f8', 'rgba(70,110,170,0.3)');
  ctx.restore();
  ctx.restore();
}

export function doveSky(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  const big = Math.max(w, h);
  const s = Math.min(w * 0.38, h * (wide ? 0.38 : 0.27));
  const dx = w * (wide ? 0.27 : 0.5);
  const dy = h * (wide ? 0.44 : h / w > 1.45 ? 0.24 : 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#2a78d4'], [0.3, '#5aa6ea'], [0.62, '#b4dbf8'], [1, '#eef8ff']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, dx, dy + s * 0.2, big * 0.45, '#cfe9ff', 0.55);
  rays(ctx, dx, dy, big * 1.1, 22, '#ffffff', 0.2, 0.05, 0.38);
  [[0.12, 0.62, 0.32], [0.86, 0.5, 0.28], [0.5, 0.78, 0.4], [0.1, 0.92, 0.36], [0.92, 0.88, 0.34], [0.3, 0.42, 0.2], [0.78, 0.3, 0.18]].forEach(([fx, fy, k]) => {
    cloud(ctx, w * fx, h * fy + u * 0.03, u * k, rgba('#9cc4ec', 0.35));
    cloud(ctx, w * fx, h * fy, u * k, rgba('#ffffff', 0.92));
  });
  dove(ctx, dx, dy, s);
  sparkles(ctx, w, h, 30, 11, '#ffffff', u * 0.011, 0, 0.7);
  ctx.restore();
}

/* ------------------------------------------------------------------ glowing glass orbs */

export function glowOrbs(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#070826'], [0.5, '#17104f'], [1, '#2d0f55']]);
  ctx.fillRect(0, 0, w, h);
  rays(ctx, w * 0.85, -h * 0.05, Math.max(w, h) * 1.2, 14, '#ffd98a', 0.1, 1.9, 0.3);
  [[0.14, 0.16, 0.2, '#ffb23c'], [0.88, 0.3, 0.17, '#ff4fb0'], [0.2, 0.58, 0.12, '#28d7e8'], [0.84, 0.74, 0.22, '#8a5cff'], [0.5, 0.96, 0.16, '#ffb23c'], [0.55, 0.06, 0.07, '#28d7e8']].forEach(([fx, fy, rf, c]) => {
    const cx = w * fx;
    const cy = h * fy;
    const r = u * rf;
    glow(ctx, cx, cy, r * 3, c, 0.38);
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
    g.addColorStop(0, rgba(lighten(c, 0.7), 0.95));
    g.addColorStop(0.45, rgba(c, 0.82));
    g.addColorStop(1, rgba(darken(c, 0.35), 0.6));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgba('#ffffff', 0.35);
    ctx.lineWidth = Math.max(1, u * 0.003);
    ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.5);
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.34, cy - r * 0.42, r * 0.2, r * 0.11, -0.7, 0, TAU);
    ctx.fill();
  });
  bokeh(ctx, w, h, 22, 6, '#ffffff', u * 0.01, u * 0.05, 0.12);
  sparkles(ctx, w, h, 44, 2, '#fff1c8', u * 0.012, 0, 1);
  ctx.restore();
}

/* ------------------------------------------------------------------ stained-glass window */

const JEWEL = ['#d6283f', '#1f63c9', '#f4b92e', '#12985f', '#8a35c4', '#ee6a1c'];

export function stainedGlass(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const cx = w / 2;
  const cy = h * 0.37;
  const R = Math.min(w * 0.47, h * 0.32);
  const lead = '#0c0319';
  const lw = Math.max(2, u * 0.011);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#130626';
  ctx.fillRect(0, 0, w, h);
  glow(ctx, cx, cy, R * 2.3, '#ffcf6a', 0.55);
  const N = 12;
  for (let ring = 0; ring < 2; ring++) {
    const r0 = R * (ring ? 0.58 : 0.24);
    const r1 = R * (ring ? 1 : 0.58);
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * TAU - Math.PI / 2 + (ring ? Math.PI / N : 0);
      const a1 = a0 + TAU / N;
      ctx.beginPath();
      ctx.arc(cx, cy, r1, a0, a1);
      ctx.arc(cx, cy, r0, a1, a0, true);
      ctx.closePath();
      const c = JEWEL[(i + ring * 2) % JEWEL.length];
      const gr = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
      gr.addColorStop(0, lighten(c, 0.35));
      gr.addColorStop(1, darken(c, 0.12));
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.strokeStyle = lead;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  const hub = ctx.createRadialGradient(cx - R * 0.05, cy - R * 0.05, 0, cx, cy, R * 0.24);
  hub.addColorStop(0, '#fff3c4');
  hub.addColorStop(1, '#e9a92c');
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.24, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = lead;
  ctx.lineWidth = lw;
  ctx.stroke();
  cross(ctx, cx, cy, R * 0.3, '#7a1a24');
  ctx.lineWidth = lw * 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  // three lancet windows under the rose
  const top = cy + R + u * 0.03;
  const gap = u * 0.025;
  const n = 3;
  const pw = (w - gap * (n + 1)) / n;
  if (h - top > pw * 0.75) {
    for (let k = 0; k < n; k++) {
      const px = gap + k * (pw + gap);
      const arch = () => {
        ctx.beginPath();
        ctx.moveTo(px, h + 2);
        ctx.lineTo(px, top + pw * 0.55);
        ctx.quadraticCurveTo(px, top + pw * 0.12, px + pw / 2, top);
        ctx.quadraticCurveTo(px + pw, top + pw * 0.12, px + pw, top + pw * 0.55);
        ctx.lineTo(px + pw, h + 2);
        ctx.closePath();
      };
      ctx.save();
      arch();
      ctx.clip();
      const d = pw / 2.6;
      let row = 0;
      for (let yy = top - d; yy < h + d; yy += d * 0.62, row++) {
        for (let xx = px - d; xx < px + pw + d; xx += d) {
          const mx = xx + (row % 2 ? d / 2 : 0);
          ctx.beginPath();
          ctx.moveTo(mx, yy - d * 0.5);
          ctx.lineTo(mx + d * 0.5, yy);
          ctx.lineTo(mx, yy + d * 0.5);
          ctx.lineTo(mx - d * 0.5, yy);
          ctx.closePath();
          ctx.fillStyle = JEWEL[(row + Math.round(xx / d) + k * 2 + 6) % JEWEL.length];
          ctx.fill();
          ctx.strokeStyle = lead;
          ctx.lineWidth = lw * 0.8;
          ctx.stroke();
        }
      }
      glow(ctx, px + pw / 2, top + pw * 0.4, pw * 0.9, '#fff0c0', 0.25);
      ctx.restore();
      arch();
      ctx.strokeStyle = lead;
      ctx.lineWidth = lw * 1.3;
      ctx.stroke();
    }
  }
  rays(ctx, cx, cy, R * 3.2, 16, '#fff0c0', 0.09, 0.1, 0.3);
  ctx.restore();
}

/* ------------------------------------------------------------------ lotus pond at dusk */

export function lotusPond(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const big = Math.max(w, h);
  const hz = h * 0.5;
  const sx = w * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = vgrad(ctx, 0, hz, [[0, '#2b3a8c'], [0.45, '#c0689f'], [0.8, '#ff9c88'], [1, '#ffd9a6']]);
  ctx.fillRect(0, 0, w, hz + 1);
  glow(ctx, sx, hz, big * 0.7, '#ffc48a', 0.7);
  rays(ctx, sx, hz, big, 22, '#ffe6b8', 0.13, -Math.PI, 0.35);
  blob(ctx, sx, hz - u * 0.03, u * 0.08, '#fff1d0');
  hills(ctx, w, hz - h * 0.02, hz + 1, '#6a3f7a', h * 0.02, 3);
  // water with the sun's reflection
  ctx.fillStyle = vgrad(ctx, hz, h, [[0, '#f6a38f'], [0.25, '#8a6fb4'], [0.7, '#1c4a6e'], [1, '#0d2f4a']]);
  ctx.fillRect(0, hz, w, h - hz);
  const r = rng(12);
  for (let k = 0; k < 34; k++) {
    const t = k / 34;
    const ww = w * (0.05 + t * 0.2) * (0.6 + r() * 0.7);
    ctx.fillStyle = rgba('#ffe9b8', Math.max(0, 0.55 - t * 0.5));
    ctx.fillRect(sx - ww / 2 + (r() - 0.5) * w * 0.03, hz + t * (h - hz) * 0.7, ww, Math.max(2, u * (0.002 + t * 0.004)));
  }
  ctx.strokeStyle = rgba('#ffffff', 0.08);
  ctx.lineWidth = Math.max(1, u * 0.002);
  for (let k = 0; k < 12; k++) {
    const yy = hz + (k / 12) * (h - hz);
    ctx.beginPath();
    for (let xx = 0; xx <= w; xx += w / 30) ctx.lineTo(xx, yy + Math.sin(xx / (u * 0.05) + k) * u * (0.002 + k * 0.0008));
    ctx.stroke();
  }
  // lily pads
  for (let i = 0; i < 16; i++) {
    const px = r() * w;
    const py = hz + h * (0.08 + r() * 0.4);
    const rx = u * (0.05 + r() * 0.06);
    ctx.fillStyle = rgba(i % 2 ? '#1f6b50' : '#2a8260', 0.92);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.ellipse(px, py, rx, rx * 0.32, 0, 0.35, TAU - 0.1);
    ctx.closePath();
    ctx.fill();
  }
  // lotus flowers on their stems
  [[0.22, 0.76, 0.36], [0.78, 0.7, 0.32], [0.5, 0.9, 0.5]].forEach(([fx, fy, k]) => {
    const cx = w * fx;
    const cy = h * fy;
    ctx.strokeStyle = '#1b5a3f';
    ctx.lineWidth = Math.max(2, u * 0.012);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + u * 0.03, cy + (h - cy) * 0.5, cx - u * 0.01, h);
    ctx.stroke();
    glow(ctx, cx, cy - u * k * 0.12, u * k * 0.9, '#ff9ccc', 0.42);
    lotus(ctx, cx, cy, u * k, '#ff7fb4', '#ffc2dc', 1);
  });
  [[0.06, 0.96, 0.3, -0.3], [0.94, 0.93, 0.32, 0.4]].forEach(([fx, fy, k, rot]) => {
    ctx.fillStyle = rgba('#1d6f55', 0.95);
    ctx.beginPath();
    ctx.ellipse(w * fx, h * fy, u * k * 0.7, u * k * 0.24, rot, 0, TAU);
    ctx.fill();
  });
  bokeh(ctx, w, h, 14, 5, '#ffd6a0', u * 0.015, u * 0.05, 0.16);
  sparkles(ctx, w, h, 26, 4, '#ffe8b0', u * 0.011, 0.05, 0.8);
  ctx.restore();
}

export const SCENES = {
  golden: (c, x, y, w, h) => landscape(c, x, y, w, h, 'golden'),
  meadow: (c, x, y, w, h) => landscape(c, x, y, w, h, 'meadow'),
  olive: (c, x, y, w, h) => landscape(c, x, y, w, h, 'olive'),
  cave: caveLight,
  sea: seaSunset,
  orbGold: (c, x, y, w, h) => lightOrb(c, x, y, w, h, 'gold'),
  orbRose: (c, x, y, w, h) => lightOrb(c, x, y, w, h, 'rose'),
  blossoms,
  night: nightHills,
  aurora: auroraSky,
  dawn: dawnPeaks,
  dove: doveSky,
  orbs: glowOrbs,
  stained: stainedGlass,
  lotus: lotusPond,
  ...SCENES2,
  ...SCENES3,
};
