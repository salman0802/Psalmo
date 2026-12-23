// Fresh morning scenes for the "Morning & Daily" poster styles: a paddy-field sunrise with palms,
// banana leaves, a blue sky full of clouds and a wildflower meadow. Pure vector code, no images.
// Each scene paints into the rectangle (x, y, w, h); the caller clips it to the art shape.

import { TAU, rgba, lighten, darken, rng, glow } from './util.js';
import { rays, sparkles, bokeh, hills, leaf } from './ornaments.js';

const vgrad = (ctx, y0, y1, stops) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** A small flying bird: two curved wing strokes. */
function bird(ctx, x, y, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.2);
  ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.75, x, y);
  ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.75, x + s, y - s * 0.2);
  ctx.stroke();
  ctx.restore();
}

/** A fluffy cumulus: a cluster of circles with a lit top and a cool shaded belly. */
function cumulus(ctx, cx, cy, s, alpha = 1) {
  const puffs = [[0, 0, 0.5], [-0.55, 0.12, 0.38], [0.55, 0.1, 0.4], [-0.2, -0.28, 0.4], [0.25, -0.3, 0.36], [-0.95, 0.22, 0.25], [0.98, 0.2, 0.27]];
  ctx.save();
  ctx.globalAlpha = alpha;
  puffs.forEach(([dx, dy, r]) => {
    const x = cx + dx * s;
    const y = cy + dy * s;
    const rr = r * s;
    const g = ctx.createRadialGradient(x - rr * 0.25, y - rr * 0.4, rr * 0.1, x, y, rr);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#f4f9ff');
    g.addColorStop(1, '#b9d6f5');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    ctx.fill();
  });
  ctx.restore();
}

/* ------------------------------------------------------------------ paddy field sunrise */

function palm(ctx, x, baseY, ht, lean, trunk, frond) {
  const tx = x + lean;
  const ty = baseY - ht;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = trunk;
  ctx.lineWidth = Math.max(3, ht * 0.035);
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.15, baseY - ht * 0.55, tx, ty);
  ctx.stroke();
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 0.98 + (i * Math.PI * 0.96) / (n - 1);
    const len = ht * (0.36 + 0.06 * Math.sin(i * 1.7));
    leaf(ctx, tx, ty, len, ht * 0.055, a + (a < -Math.PI / 2 ? -0.1 : 0.1) + 0.28, frond);
  }
  disc(ctx, tx, ty + ht * 0.015, ht * 0.03, darken(frond, 0.2));
  ctx.restore();
}

export function paddy(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  const hz = h * (wide ? 0.7 : 0.68);
  ctx.fillStyle = vgrad(ctx, 0, hz, [[0, '#06508f'], [0.5, '#1393b6'], [0.82, '#5fcfbf'], [1, '#ffe39a']]);
  ctx.fillRect(0, 0, w, hz + 2);
  const sx = w * (wide ? 0.7 : 0.5);
  const sy = hz - u * 0.02;
  glow(ctx, sx, sy, Math.max(w, h) * 0.7, '#fff0a8', 0.6);
  rays(ctx, sx, sy, Math.max(w, h) * 1.15, 24, '#fffbd8', 0.14, -Math.PI, 0.4);
  disc(ctx, sx, sy, u * 0.085, '#fffbe6');
  glow(ctx, sx, sy, u * 0.26, '#ffffff', 0.55);
  // a few soft clouds catching the light
  [[0.18, 0.2, 0.3], [0.8, 0.14, 0.26], [0.34, 0.37, 0.22]].forEach(([fx, fy, k]) => {
    ctx.save();
    ctx.globalAlpha = 0.4;
    cumulus(ctx, w * fx, h * fy, u * k * 0.7, 0.5);
    ctx.restore();
  });
  [[0.22, 0.12], [0.3, 0.09], [0.38, 0.15], [0.7, 0.3], [0.78, 0.27]].forEach(([fx, fy], i) => bird(ctx, w * fx, h * fy, u * (0.012 + (i % 2) * 0.004), 'rgba(10,70,90,0.7)'));
  // misty far hills and distant palms
  hills(ctx, w, hz - u * 0.025, h, '#58b79c', u * 0.03, 5);
  glow(ctx, w * 0.5, hz, w * 0.7, '#ffe9a0', 0.25);
  hills(ctx, w, hz + u * 0.002, h, '#3da57a', u * 0.02, 8);
  const r = rng(31);
  for (let i = 0; i < 9; i++) {
    const px = w * (0.04 + r() * 0.92);
    if (Math.abs(px - sx) < w * 0.1) continue;
    palm(ctx, px, hz + u * 0.01, u * (0.11 + r() * 0.07), (r() - 0.5) * u * 0.03, '#1d6b4a', '#1f8a58');
  }
  // paddy terraces: rows running to the vanishing point
  ctx.fillStyle = vgrad(ctx, hz, h, [[0, '#c9ee5e'], [0.35, '#7fd04a'], [1, '#26903a']]);
  ctx.fillRect(0, hz, w, h - hz);
  const rows = 15;
  for (let i = -rows; i <= rows * 2; i++) {
    const bx0 = (i / rows) * w;
    const bx1 = ((i + 1) / rows) * w;
    const top0 = sx + (bx0 - sx) * 0.04;
    const top1 = sx + (bx1 - sx) * 0.04;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,170,0.18)' : 'rgba(10,80,40,0.16)';
    ctx.beginPath();
    ctx.moveTo(top0, hz);
    ctx.lineTo(top1, hz);
    ctx.lineTo(bx1, h);
    ctx.lineTo(bx0, h);
    ctx.closePath();
    ctx.fill();
  }
  // sun on the flooded field
  const refl = ctx.createLinearGradient(0, hz, 0, hz + (h - hz) * 0.5);
  refl.addColorStop(0, 'rgba(255,240,170,0.7)');
  refl.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.moveTo(sx - u * 0.05, hz);
  ctx.lineTo(sx + u * 0.05, hz);
  ctx.lineTo(sx + u * 0.3, hz + (h - hz) * 0.5);
  ctx.lineTo(sx - u * 0.3, hz + (h - hz) * 0.5);
  ctx.closePath();
  ctx.fill();
  // two tall coconut palms framing the scene
  palm(ctx, w * 0.06, h * 1.0, h * (wide ? 0.58 : 0.4), u * 0.04, '#154d33', '#1a7a47');
  palm(ctx, w * 0.95, h * 1.0, h * (wide ? 0.46 : 0.32), -u * 0.03, '#154d33', '#1a7a47');
  sparkles(ctx, w, h, 28, 7, '#fff6d6', u * 0.01, 0.02, 0.6);
  ctx.restore();
}

/* ------------------------------------------------------------------ banana leaves */

function bananaLeaf(ctx, bx, by, len, wid, ang, c1, c2) {
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(ang);
  ctx.shadowColor = 'rgba(10,70,30,0.28)';
  ctx.shadowBlur = len * 0.04 * (ctx.getTransform().a || 1);
  ctx.shadowOffsetY = len * 0.02;
  const blade = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.22, -wid * 1.05, len * 0.72, -wid * 0.95, len, 0);
    ctx.bezierCurveTo(len * 0.72, wid * 0.95, len * 0.22, wid * 1.05, 0, 0);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, -wid, 0, wid);
  g.addColorStop(0, c1);
  g.addColorStop(0.5, c2);
  g.addColorStop(1, c1);
  blade();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  blade();
  ctx.clip();
  // parallel veins and the bright midrib
  ctx.strokeStyle = 'rgba(10,80,30,0.22)';
  ctx.lineWidth = Math.max(1, len * 0.006);
  for (let i = 1; i < 30; i++) {
    const t = i / 30;
    const px = len * t;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px + len * 0.07, -wid * 1.1);
    ctx.moveTo(px, 0);
    ctx.lineTo(px + len * 0.07, wid * 1.1);
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, -wid, 0, 0);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.3)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, -wid, len, wid);
  ctx.restore();
  ctx.strokeStyle = lighten(c1, 0.25);
  ctx.lineWidth = Math.max(2, len * 0.014);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.97, 0);
  ctx.stroke();
  ctx.restore();
}

export function tropical(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#fffbe0'], [0.45, '#e6f9c9'], [1, '#bdecb4']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.15, h * 0.05, Math.max(w, h) * 0.8, '#fff3a0', 0.7);
  glow(ctx, w * 0.9, h * 0.95, Math.max(w, h) * 0.7, '#9be8a8', 0.5);
  bokeh(ctx, w, h, 14, 3, '#ffffff', u * 0.025, u * 0.08, 0.3);
  const L = (bx, by, len, wid, ang, a, b) => bananaLeaf(ctx, bx, by, len, wid, ang, a, b);
  const g1 = '#57c24a';
  const g2 = '#1f8f3a';
  const g3 = '#9be05a';
  const g4 = '#2fae48';
  if (wide) {
    // leaves down both sides
    L(-w * 0.03, -h * 0.05, h * 1.05, h * 0.2, 1.05, g1, g2);
    L(-w * 0.04, h * 0.3, h * 0.9, h * 0.17, 0.35, g3, g4);
    L(-w * 0.03, h * 1.05, h * 0.95, h * 0.18, -0.85, g1, g2);
    L(w * 1.03, h * 1.05, h * 1.05, h * 0.2, Math.PI + 1.05, g1, g2);
    L(w * 1.04, h * 0.7, h * 0.9, h * 0.17, Math.PI - 0.35, g3, g4);
    L(w * 1.03, -h * 0.05, h * 0.95, h * 0.18, Math.PI + 0.85 - Math.PI, g1, g2);
  } else {
    L(-w * 0.04, -h * 0.03, u * 0.82, u * 0.16, 0.95, g1, g2);
    L(-w * 0.03, -h * 0.02, u * 0.74, u * 0.14, 0.28, g3, g4);
    L(-w * 0.03, h * 0.07, u * 0.5, u * 0.1, 1.45, g1, g2);
    L(w * 1.04, h * 1.03, u * 0.9, u * 0.17, Math.PI + 0.95, g1, g2);
    L(w * 1.03, h * 1.03, u * 0.76, u * 0.14, Math.PI + 0.28, g3, g4);
    L(w * 1.03, h * 0.93, u * 0.5, u * 0.1, Math.PI + 1.45, g1, g2);
  }
  sparkles(ctx, w, h, 20, 6, '#ffffff', u * 0.01, 0.02, 0.9);
  ctx.restore();
}

/* ------------------------------------------------------------------ blue sky */

export function skyClouds(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#0757e8'], [0.35, '#1f8bff'], [0.7, '#5cc2ff'], [1, '#bfeaff']]);
  ctx.fillRect(0, 0, w, h);
  const sx = w * (wide ? 0.82 : 0.84);
  const sy = h * 0.1;
  glow(ctx, sx, sy, Math.max(w, h) * 0.9, '#fff7c0', 0.8);
  rays(ctx, sx, sy, Math.max(w, h) * 1.3, 22, '#ffffff', 0.22, 0.4, 0.4);
  disc(ctx, sx, sy, u * 0.07, '#fffbe0');
  glow(ctx, sx, sy, u * 0.2, '#ffffff', 0.7);
  // clouds: small ones in the sky, a bank along the bottom
  cumulus(ctx, w * 0.14, h * (wide ? 0.3 : 0.22), u * 0.22, 0.85);
  cumulus(ctx, w * 0.62, h * (wide ? 0.55 : 0.4), u * 0.18, 0.7);
  cumulus(ctx, w * 0.9, h * (wide ? 0.78 : 0.58), u * 0.2, 0.75);
  const r = rng(12);
  [0.9, 0.96].forEach((fy, row) => {
    for (let i = 0; i < 9; i++) {
      cumulus(ctx, w * (i / 8 + (r() - 0.5) * 0.08), h * (fy + (r() - 0.5) * 0.02), u * (0.2 + r() * 0.12), row ? 1 : 0.9);
    }
  });
  [[0.3, 0.18], [0.36, 0.15], [0.43, 0.2], [0.5, 0.17], [0.2, 0.46], [0.27, 0.44]].forEach(([fx, fy], i) => bird(ctx, w * fx, h * fy, u * (0.013 + (i % 3) * 0.004), 'rgba(255,255,255,0.9)'));
  sparkles(ctx, w, h, 36, 9, '#ffffff', u * 0.012, 0, 0.8);
  ctx.restore();
}

/* ------------------------------------------------------------------ wildflower meadow */

function flower(ctx, x, y, r, color, centre) {
  ctx.save();
  ctx.translate(x, y);
  const petals = 7;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * TAU) / petals);
    const g = ctx.createLinearGradient(0, 0, 0, -r);
    g.addColorStop(0, lighten(color, 0.25));
    g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.3, r * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  disc(ctx, 0, 0, r * 0.28, centre);
  disc(ctx, -r * 0.07, -r * 0.07, r * 0.1, rgba('#ffffff', 0.55));
  ctx.restore();
}

function butterfly(ctx, x, y, s, a, b) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  [[-1, 0], [1, 0]].forEach(([sgn]) => {
    ctx.fillStyle = a;
    ctx.beginPath();
    ctx.ellipse(sgn * s * 0.5, -s * 0.28, s * 0.5, s * 0.34, sgn * 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.ellipse(sgn * s * 0.38, s * 0.3, s * 0.34, s * 0.25, -sgn * 0.4, 0, TAU);
    ctx.fill();
  });
  ctx.fillStyle = '#3a2340';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.07, s * 0.4, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function wildflowers(ctx, x, y, w, h) {
  const u = Math.min(w, h);
  const wide = w > h * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  const hz = h * (wide ? 0.66 : 0.64);
  ctx.fillStyle = vgrad(ctx, 0, hz + h * 0.1, [[0, '#8fd4ff'], [0.45, '#d6f0ff'], [0.8, '#fff0d2'], [1, '#ffd6c4']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.2, hz - u * 0.03, Math.max(w, h) * 0.8, '#fff1b0', 0.7);
  rays(ctx, w * 0.2, hz - u * 0.03, Math.max(w, h) * 1.1, 20, '#ffffff', 0.18, -Math.PI, 0.4);
  disc(ctx, w * 0.2, hz - u * 0.03, u * 0.07, '#fffdf0');
  cumulus(ctx, w * 0.62, h * 0.17, u * 0.2, 0.8);
  cumulus(ctx, w * 0.9, h * 0.3, u * 0.15, 0.7);
  hills(ctx, w, hz - u * 0.02, h, '#8ed08e', u * 0.03, 4);
  hills(ctx, w, hz + u * 0.03, h, '#5dbb62', u * 0.035, 6);
  ctx.fillStyle = vgrad(ctx, hz + u * 0.05, h, [[0, '#4cae52'], [1, '#2a8a3c']]);
  hills(ctx, w, hz + u * 0.1, h, '#3fa44a', u * 0.03, 9);
  const cols = ['#ff4f9a', '#ffd23f', '#ffffff', '#ff8a4c', '#b46cff', '#ff7aa8', '#7ad7ff'];
  const r = rng(77);
  const list = [];
  for (let i = 0; i < 90; i++) list.push([r(), Math.pow(r(), 0.8), cols[Math.floor(r() * cols.length)]]);
  list.sort((a, b) => a[1] - b[1]);
  list.forEach(([fx, t, c]) => {
    const fy = hz + u * 0.07 + t * (h - hz - u * 0.07);
    const sz = u * (0.018 + t * 0.05);
    ctx.strokeStyle = '#2c8a3c';
    ctx.lineWidth = Math.max(1.5, sz * 0.12);
    ctx.beginPath();
    ctx.moveTo(w * fx, fy + sz * 2.6);
    ctx.quadraticCurveTo(w * fx + (r() - 0.5) * sz, fy + sz, w * fx, fy);
    ctx.stroke();
    flower(ctx, w * fx, fy, sz, c, c === '#ffd23f' ? '#ff8a00' : '#ffe14d');
  });
  butterfly(ctx, w * 0.72, h * 0.42, u * 0.05, '#ff7ab6', '#ffb347');
  butterfly(ctx, w * 0.3, h * 0.36, u * 0.036, '#7ad7ff', '#b46cff');
  bokeh(ctx, w, h, 12, 4, '#fff6c8', u * 0.02, u * 0.06, 0.3);
  sparkles(ctx, w, h, 24, 5, '#ffffff', u * 0.009, 0.02, 0.7);
  ctx.restore();
}

export const SCENES3 = { paddy, tropical, skyClouds, wildflowers };
