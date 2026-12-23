// Ornament library: every decorative motif is plain Canvas 2D vector code (no external images),
// so the poster renders identically everywhere and exports crisply at any size.

import {
  TAU,
  rgba,
  mix,
  lighten,
  darken,
  rng,
  glow,
  alongRect,
  rrPath,
} from './util.js';

/* ------------------------------------------------------------------ basic shapes */

/** Lens / petal path pointing along +x from the origin. */
export function petalPath(ctx, len, wid) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.22, -wid, len * 0.7, -wid * 0.8, len, 0);
  ctx.bezierCurveTo(len * 0.7, wid * 0.8, len * 0.22, wid, 0, 0);
  ctx.closePath();
}

export function star4(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

export function diamondPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.72, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.72, y);
  ctx.closePath();
}

export function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  petalPath(ctx, len, wid);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = rgba('#000000', 0.12);
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.beginPath();
  ctx.moveTo(len * 0.05, 0);
  ctx.lineTo(len * 0.9, 0);
  ctx.stroke();
  ctx.restore();
}

/** Latin cross (single polygon so gradients/fills stay clean). */
export function crossPath(ctx, cx, cy, h) {
  const t = h * 0.15;
  const a = h * 0.31;
  const y0 = -h / 2 + h * 0.26;
  const y1 = y0 + t;
  const pts = [
    [-t / 2, -h / 2], [t / 2, -h / 2], [t / 2, y0], [a, y0], [a, y1], [t / 2, y1],
    [t / 2, h / 2], [-t / 2, h / 2], [-t / 2, y1], [-a, y1], [-a, y0], [-t / 2, y0],
  ];
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)));
  ctx.closePath();
}

export function crossShape(ctx, cx, cy, h, fill) {
  ctx.save();
  crossPath(ctx, cx, cy, h);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ corners */

/** Kolam / mandala quarter-flourish. Origin = the corner, drawing into +x/+y. */
export function mandalaCorner(ctx, s, color, lw = 3, opts = {}) {
  const { petals = 5, scallops = 8, fillAlpha = 0.35 } = opts;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  [0.97, 0.76, 0.5].forEach((k, i) => {
    ctx.lineWidth = i === 0 ? lw * 1.5 : lw;
    ctx.beginPath();
    ctx.arc(0, 0, s * k, 0, Math.PI / 2);
    ctx.stroke();
  });

  // scalloped outer edge
  ctx.lineWidth = lw;
  ctx.beginPath();
  const R = s * 0.97;
  for (let k = 0; k < scallops; k++) {
    const a0 = (k / scallops) * (Math.PI / 2);
    const a1 = ((k + 1) / scallops) * (Math.PI / 2);
    const am = (a0 + a1) / 2;
    ctx.moveTo(R * Math.cos(a0), R * Math.sin(a0));
    ctx.quadraticCurveTo(R * 1.14 * Math.cos(am), R * 1.14 * Math.sin(am), R * Math.cos(a1), R * Math.sin(a1));
  }
  ctx.stroke();

  // dots between the two outer rings
  for (let k = 0; k < scallops; k++) {
    const am = ((k + 0.5) / scallops) * (Math.PI / 2);
    ctx.beginPath();
    ctx.arc(s * 0.865 * Math.cos(am), s * 0.865 * Math.sin(am), lw * 1.15, 0, TAU);
    ctx.fill();
  }

  // inner fan of petals
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) / petals) * (Math.PI / 2));
    ctx.translate(s * 0.09, 0);
    petalPath(ctx, s * 0.4, s * 0.075);
    ctx.globalAlpha = fillAlpha;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
  }
  // tiny petals between the middle rings
  const n2 = petals * 2 - 1;
  for (let i = 0; i < n2; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) / n2) * (Math.PI / 2));
    ctx.translate(s * 0.52, 0);
    petalPath(ctx, s * 0.2, s * 0.032);
    ctx.stroke();
    ctx.restore();
  }
  // corner jewel
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, s * 0.07, 0, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function spiral(ctx, cx, cy, rOuter, rInner, turns, a0, dir) {
  const steps = 56;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = rOuter + (rInner - rOuter) * t;
    const a = a0 + dir * turns * TAU * t;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
}

/** Filigree scroll corner. Origin = the corner. */
export function scrollCorner(ctx, s, color, lw = 3) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const arm = () => {
    ctx.beginPath();
    ctx.moveTo(s * 0.04, s * 0.04);
    ctx.bezierCurveTo(s * 0.2, s * 0.2, s * 0.34, -s * 0.02, s * 0.54, s * 0.08);
    ctx.bezierCurveTo(s * 0.66, s * 0.14, s * 0.78, s * 0.04, s * 0.86, s * 0.1);
    ctx.stroke();
    // curl at the end
    spiral(ctx, s * 0.86, s * 0.2, s * 0.1, s * 0.012, 1.7, -Math.PI / 2, 1);
    // little leaves along the arm
    [[0.3, 0.1, -0.5], [0.5, 0.05, -0.9], [0.18, 0.14, 0.4]].forEach(([x, y, a]) => {
      ctx.save();
      ctx.translate(s * x, s * y);
      ctx.rotate(a);
      petalPath(ctx, s * 0.12, s * 0.028);
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
    });
    // end bead
    ctx.beginPath();
    ctx.arc(s * 0.98, s * 0.06, lw * 1.2, 0, TAU);
    ctx.fill();
  };
  arm();
  ctx.save();
  ctx.transform(0, 1, 1, 0, 0, 0); // mirror across the diagonal
  arm();
  ctx.restore();

  // diagonal bloom
  ctx.save();
  ctx.translate(s * 0.2, s * 0.2);
  ctx.rotate(Math.PI / 4);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    petalPath(ctx, s * 0.17, s * 0.045);
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, lw * 1.3, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Pulli (dot) kolam rosette. Centered at cx, cy. */
export function kolamMotif(ctx, cx, cy, gap, color, lw = 2.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  const rows = [1, 3, 5, 3, 1];
  rows.forEach((n, r) => {
    const y = (r - 2) * gap;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc((i - (n - 1) / 2) * gap, y, lw * 1.05, 0, TAU);
      ctx.fill();
    }
  });
  // four petals threading through the dots
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(gap * 0.2, 0);
    ctx.bezierCurveTo(gap * 0.9, -gap * 1.1, gap * 2.0, -gap * 1.0, gap * 2.5, 0);
    ctx.bezierCurveTo(gap * 2.0, gap * 1.0, gap * 0.9, gap * 1.1, gap * 0.2, 0);
    ctx.stroke();
    ctx.restore();
  }
  // diagonal loops
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.rotate(Math.PI / 4 + (k * Math.PI) / 2);
    ctx.beginPath();
    ctx.arc(gap * 1.55, 0, gap * 0.62, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ flowers & plants */

/** Lotus whose base-centre is (cx, cy); w = total width. */
export function lotus(ctx, cx, cy, w, cA, cB, alpha = 1) {
  const L = w * 0.52;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  const rows = [
    { n: 7, len: L * 1.0, wid: L * 0.2, spread: 84, col: cB, a: 0.65 },
    { n: 5, len: L * 0.92, wid: L * 0.23, spread: 56, col: cA, a: 0.85 },
    { n: 3, len: L * 0.8, wid: L * 0.23, spread: 26, col: cA, a: 1 },
  ];
  rows.forEach((r) => {
    for (let i = 0; i < r.n; i++) {
      const t = r.n === 1 ? 0 : (i / (r.n - 1) - 0.5) * 2;
      ctx.save();
      ctx.rotate(-Math.PI / 2 + (t * r.spread * Math.PI) / 180);
      petalPath(ctx, r.len, r.wid);
      const g = ctx.createLinearGradient(0, 0, r.len, 0);
      g.addColorStop(0, darken(r.col, 0.1));
      g.addColorStop(0.7, r.col);
      g.addColorStop(1, lighten(r.col, 0.5));
      ctx.globalAlpha = alpha * r.a;
      ctx.fillStyle = g;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = rgba(lighten(r.col, 0.7), 0.55);
      ctx.lineWidth = Math.max(1, L * 0.014);
      ctx.stroke();
      ctx.restore();
    }
  });
  ctx.restore();
}

export function jasmine(ctx, cx, cy, r, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(80,20,40,0.22)';
  ctx.shadowBlur = r * 0.25;
  ctx.shadowOffsetY = r * 0.06;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * TAU);
    petalPath(ctx, r, r * 0.26);
    const g = ctx.createLinearGradient(0, 0, r, 0);
    g.addColorStop(0, '#fff6e0');
    g.addColorStop(0.6, '#ffffff');
    g.addColorStop(1, '#fdeef2');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(190,120,140,0.28)';
  ctx.lineWidth = Math.max(1, r * 0.025);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * TAU);
    petalPath(ctx, r, r * 0.26);
    ctx.stroke();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.2);
  g.addColorStop(0, '#ffe08a');
  g.addColorStop(1, '#e8a93a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function jasmineBud(ctx, x, y, len, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  petalPath(ctx, len, len * 0.2);
  ctx.fillStyle = '#fffaf2';
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,120,140,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function marigold(ctx, cx, cy, r, cols = ['#ffb300', '#ff9100', '#ff6f00']) {
  ctx.save();
  ctx.translate(cx, cy);
  const rings = [
    { k: 1, n: 13 },
    { k: 0.78, n: 11 },
    { k: 0.56, n: 9 },
    { k: 0.34, n: 6 },
  ];
  rings.forEach((rg, i) => {
    const pr = r * 0.3 * (1 - i * 0.14);
    const col = cols[i % cols.length];
    for (let j = 0; j < rg.n; j++) {
      const a = (j / rg.n) * TAU + i * 0.45;
      const px = Math.cos(a) * r * rg.k * 0.7;
      const py = Math.sin(a) * r * rg.k * 0.7;
      const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 0, px, py, pr);
      g.addColorStop(0, lighten(col, 0.28));
      g.addColorStop(1, col);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,40,0,0.22)';
      ctx.lineWidth = Math.max(1, r * 0.02);
      ctx.stroke();
    }
  });
  ctx.fillStyle = '#a63f00';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function wheat(ctx, x, y, len, angle, c1, c2, lw = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  ctx.strokeStyle = c2;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.04, len, 0);
  ctx.stroke();
  const n = 9;
  const gl = len * 0.1;
  const gw = len * 0.027;
  const at = (u) => [len * u, -0.08 * len * u * (1 - u)];
  for (let i = 0; i < n; i++) {
    const u = 0.5 + 0.46 * (i / (n - 1));
    const [px, py] = at(u);
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(side * 0.6);
      ctx.beginPath();
      ctx.ellipse(gl * 0.5, 0, gl * 0.55, gw, 0, 0, TAU);
      ctx.fillStyle = i % 2 ? c1 : lighten(c1, 0.12);
      ctx.fill();
      ctx.restore();
    });
  }
  const [tx, ty] = at(1);
  ctx.beginPath();
  ctx.ellipse(tx + gl * 0.35, ty, gl * 0.6, gw, 0, 0, TAU);
  ctx.fillStyle = c1;
  ctx.fill();
  // awns
  ctx.strokeStyle = rgba(c1, 0.55);
  ctx.lineWidth = Math.max(1, lw * 0.35);
  for (let i = 0; i < 5; i++) {
    const u = 0.72 + i * 0.065;
    const [px, py] = at(u);
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(px + gl * 0.7, py + side * gw * 2);
      ctx.lineTo(px + gl * 0.7 + len * 0.16, py + side * gw * 5 - len * 0.01);
      ctx.stroke();
    });
  }
  ctx.restore();
}

export function feather(ctx, x, y, len, angle, c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  // soft vane behind the barbs
  const vg = ctx.createLinearGradient(0, 0, len, 0);
  vg.addColorStop(0, rgba(c.barb, 0.05));
  vg.addColorStop(0.6, rgba(c.barb, 0.26));
  vg.addColorStop(1, rgba(c.barb2, 0.22));
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.ellipse(len * 0.5, 0, len * 0.46, len * 0.11, 0, 0, TAU);
  ctx.fill();
  const N = 64;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const px = len * (0.1 + 0.76 * t);
    const spread = len * 0.13 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.98 + 0.03)), 0.75);
    ctx.strokeStyle = rgba(i % 3 === 0 ? c.barb2 : c.barb, 0.85);
    ctx.lineWidth = Math.max(1.2, len * 0.014);
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.quadraticCurveTo(px + len * 0.03, side * spread * 0.62, px + len * 0.075, side * spread);
      ctx.stroke();
    });
  }
  ctx.strokeStyle = c.stem;
  ctx.lineWidth = Math.max(2, len * 0.016);
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, 0);
  ctx.quadraticCurveTo(len * 0.3, len * 0.02, len * 0.84, 0);
  ctx.stroke();
  const ex = len * 0.85;
  const eye = (rx, ry, fill) => {
    ctx.beginPath();
    ctx.ellipse(ex, 0, rx, ry, 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  eye(len * 0.145, len * 0.11, c.eyeOuter);
  eye(len * 0.115, len * 0.088, c.eyeMid);
  eye(len * 0.082, len * 0.062, c.eyeInner);
  eye(len * 0.04, len * 0.03, c.eyeCore);
  ctx.restore();
}

/* ------------------------------------------------------------------ light, sky & scenery */

export function rays(ctx, cx, cy, R, count, color, alpha = 0.12, rot = 0, duty = 0.5) {
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const a0 = rot + (i * TAU) / count;
    const a1 = a0 + (TAU / count) * duty;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0));
    ctx.lineTo(cx + R * Math.cos(a1), cy + R * Math.sin(a1));
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

export function sparkles(ctx, W, H, count, seed, color, maxR, yMin = 0, yMax = 1) {
  const rand = rng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = H * (yMin + rand() * (yMax - yMin));
    const r = maxR * (0.25 + rand() * 0.75);
    ctx.fillStyle = rgba(color, 0.25 + rand() * 0.6);
    star4(ctx, x, y, r);
    ctx.fill();
  }
  ctx.restore();
}

export function bokeh(ctx, W, H, count, seed, color, rMin, rMax, alphaMax = 0.16) {
  const rand = rng(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = rMin + rand() * (rMax - rMin);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = alphaMax * (0.4 + rand() * 0.6);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(0.7, rgba(color, a * 0.8));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function gopuram(ctx, cx, baseY, w, h, color) {
  ctx.save();
  ctx.fillStyle = color;
  const tiers = 7;
  const th = h / (tiers + 1.6);
  for (let k = 0; k < tiers; k++) {
    const tw = w * (1 - k * 0.125);
    const y = baseY - (k + 1) * th;
    ctx.fillRect(cx - tw / 2, y, tw, th * 0.86);
    const teeth = Math.floor(tw / (th * 0.55));
    const tooth = tw / teeth;
    for (let i = 0; i < teeth; i += 2) {
      ctx.fillRect(cx - tw / 2 + i * tooth, y - th * 0.16, tooth, th * 0.16);
    }
  }
  const topY = baseY - tiers * th;
  ctx.beginPath();
  ctx.moveTo(cx - th * 0.7, topY);
  ctx.quadraticCurveTo(cx, topY - th * 1.5, cx + th * 0.7, topY);
  ctx.closePath();
  ctx.fill();
  [0.6, 1.05, 1.4].forEach((k, i) => {
    ctx.beginPath();
    ctx.arc(cx, topY - th * k, th * (0.2 - i * 0.04), 0, TAU);
    ctx.fill();
  });
  ctx.restore();
}

export function hills(ctx, W, baseY, H, color, amp, seed) {
  const rand = rng(seed);
  const p1 = rand() * TAU;
  const p2 = rand() * TAU;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += W / 40) {
    const y = baseY + Math.sin((x / W) * TAU * 1.1 + p1) * amp + Math.sin((x / W) * TAU * 2.3 + p2) * amp * 0.45;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Diagonal silk-weave texture. */
export function weave(ctx, W, H, color, alpha = 0.04, gap = 7) {
  ctx.save();
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -H; x < W; x += gap) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H, H);
  }
  ctx.stroke();
  ctx.beginPath();
  for (let x = 0; x < W + H; x += gap) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x - H, H);
  }
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.restore();
}

/** Paper grain. */
export function grain(ctx, W, H, color, alpha = 0.05, count = 1800, seed = 7) {
  const rand = rng(seed);
  ctx.save();
  ctx.fillStyle = rgba(color, alpha);
  for (let i = 0; i < count; i++) {
    const s = 1 + rand() * 2.2;
    ctx.fillRect(rand() * W, rand() * H, s, s);
  }
  ctx.restore();
}

/** Large faint mandala used behind the photo / verse. */
export function mandalaBg(ctx, cx, cy, r, color, alpha = 0.14, lw = 2) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = rgba(color, alpha);
  ctx.fillStyle = rgba(color, alpha * 0.55);
  ctx.lineWidth = lw;
  [1, 0.9, 0.64, 0.36].forEach((k) => {
    ctx.beginPath();
    ctx.arc(0, 0, r * k, 0, TAU);
    ctx.stroke();
  });
  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.rotate((i / 24) * TAU);
    ctx.translate(r * 0.64, 0);
    petalPath(ctx, r * 0.26, r * 0.05);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) / 12) * TAU);
    ctx.translate(r * 0.36, 0);
    petalPath(ctx, r * 0.26, r * 0.07);
    ctx.fill();
    ctx.restore();
  }
  ctx.setLineDash([0, r * 0.055]);
  ctx.lineCap = 'round';
  ctx.lineWidth = lw * 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.95, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ dividers */

export function divider(ctx, cx, y, w, color, kind = 'diamond', s = 10) {
  ctx.save();
  const gap = s * 2;
  const half = w / 2;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, s * 0.14);
  [-1, 1].forEach((side) => {
    const g = ctx.createLinearGradient(cx + side * gap, y, cx + side * half, y);
    g.addColorStop(0, rgba(color, 0.95));
    g.addColorStop(1, rgba(color, 0));
    ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx + side * gap, y);
    ctx.lineTo(cx + side * half, y);
    ctx.stroke();
  });
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (kind === 'lotus') {
    lotus(ctx, cx, y + s * 1.0, s * 2.9, color, lighten(color, 0.35));
  } else if (kind === 'cross') {
    crossShape(ctx, cx, y, s * 2.6, color);
  } else if (kind === 'dots') {
    [-1, 0, 1].forEach((k) => {
      ctx.beginPath();
      ctx.arc(cx + k * s * 0.9, y, s * (k === 0 ? 0.36 : 0.24), 0, TAU);
      ctx.fill();
    });
  } else {
    diamondPath(ctx, cx, y, s * 0.95);
    ctx.fill();
    [-1, 1].forEach((side) => {
      diamondPath(ctx, cx + side * s * 1.5, y, s * 0.4);
      ctx.fill();
    });
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ borders */

/** Temple-saree (Kanchipuram) border: double rule with a row of tiny triangles between. */
export function templeBorder(ctx, W, H, inset, color, color2, lw = 3, cornerSkip = 0) {
  const gap = lw * 5;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw * 1.7;
  ctx.strokeRect(inset, inset, W - 2 * inset, H - 2 * inset);
  ctx.lineWidth = lw * 0.8;
  ctx.strokeRect(inset + gap, inset + gap, W - 2 * (inset + gap), H - 2 * (inset + gap));
  ctx.fillStyle = color2;
  const step = lw * 6.5;
  alongRect(ctx, inset, inset, W - 2 * inset, H - 2 * inset, step, cornerSkip, () => {
    ctx.beginPath();
    ctx.moveTo(step * 0.1, lw);
    ctx.lineTo(step * 0.9, lw);
    ctx.lineTo(step * 0.5, gap - lw);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

export function lineBorder(ctx, W, H, inset, color, lw = 3, radius = 0, gap = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  rrPath(ctx, inset, inset, W - 2 * inset, H - 2 * inset, radius);
  ctx.stroke();
  if (gap > 0) {
    ctx.lineWidth = Math.max(1, lw * 0.45);
    rrPath(ctx, inset + gap, inset + gap, W - 2 * (inset + gap), H - 2 * (inset + gap), Math.max(0, radius - gap));
    ctx.stroke();
  }
  ctx.restore();
}

/** Double rule studded with small diamonds. */
export function studBorder(ctx, W, H, inset, color, lw = 3, gap = 16, cornerSkip = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw * 1.5;
  ctx.strokeRect(inset, inset, W - 2 * inset, H - 2 * inset);
  ctx.lineWidth = lw * 0.7;
  ctx.strokeRect(inset + gap, inset + gap, W - 2 * (inset + gap), H - 2 * (inset + gap));
  ctx.fillStyle = color;
  const step = gap * 2.4;
  alongRect(ctx, inset, inset, W - 2 * inset, H - 2 * inset, step, cornerSkip, () => {
    diamondPath(ctx, step / 2, gap / 2, gap * 0.34);
    ctx.fill();
  });
  ctx.restore();
}

/** Festive geometric band: dark band + alternating coloured triangles. */
export function geoBorder(ctx, W, H, inset, bw, colors, bandColor, edge) {
  ctx.save();
  ctx.strokeStyle = bandColor;
  ctx.lineWidth = bw;
  ctx.strokeRect(inset + bw / 2, inset + bw / 2, W - 2 * inset - bw, H - 2 * inset - bw);
  const step = bw * 1.15;
  alongRect(ctx, inset + bw / 2, inset + bw / 2, W - 2 * inset - bw, H - 2 * inset - bw, step, bw * 1.6, (i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(step * 0.06, -bw * 0.4);
    ctx.lineTo(step * 0.94, -bw * 0.4);
    ctx.lineTo(step * 0.5, bw * 0.4);
    ctx.closePath();
    ctx.fill();
  });
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.max(2, bw * 0.12);
    ctx.strokeRect(inset, inset, W - 2 * inset, H - 2 * inset);
    ctx.strokeRect(inset + bw, inset + bw, W - 2 * (inset + bw), H - 2 * (inset + bw));
  }
  ctx.restore();
}

/** Marigold toran hanging across the top. */
export function garland(ctx, W, y, sag, segments, r, cols) {
  const segW = W / segments;
  ctx.save();
  for (let s = 0; s < segments; s++) {
    const x0 = s * segW;
    const x1 = x0 + segW;
    const cxp = (x0 + x1) / 2;
    const cyp = y + sag * 2;
    const pt = (t) => [
      (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cxp + t * t * x1,
      (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cyp + t * t * y,
    ];
    // string
    ctx.strokeStyle = '#5a2a00';
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) {
      const [px, py] = pt(t);
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    const n = Math.max(5, Math.round(segW / (r * 1.45)));
    for (let i = 0; i <= n; i++) {
      const [px, py] = pt(i / n);
      marigold(ctx, px, py, r * (i % 2 ? 0.86 : 1), i % 2 ? [cols[1], cols[2], cols[0]] : cols);
    }
    // hanging tassel at the lowest point
    const [mx, my] = pt(0.5);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(mx, my + r * 0.6);
    ctx.lineTo(mx, my + r * 1.7);
    ctx.stroke();
    leaf(ctx, mx, my + r * 0.7, r * 1.5, r * 0.34, Math.PI / 2 - 0.5, '#2e8b3a');
    leaf(ctx, mx, my + r * 0.7, r * 1.5, r * 0.34, Math.PI / 2 + 0.5, '#3fa04a');
    marigold(ctx, mx, my + r * 1.75, r * 0.5, cols);
  }
  ctx.restore();
}

export { glow, mix };
