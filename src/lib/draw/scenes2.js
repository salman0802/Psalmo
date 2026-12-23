// More procedural artwork for the Depth / Material / Vibe poster styles. Same contract as scenes.js:
// each scene paints into the rectangle (x, y, w, h) and the caller clips it to the art shape.

import { TAU, rgba, mix, rng, glow } from './util.js';
import { rays, crossPath, star4 } from './ornaments.js';

const vgrad = (ctx, y0, y1, stops) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

const kOf = (ctx) => ctx.getTransform().a || 1;

function pine(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = s * (0.5 - i * 0.09);
    const y = baseY - s * (0.28 * i);
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.52);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x - w, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - s * 0.04, baseY - s * 0.02, s * 0.08, s * 0.12);
}

function bird(ctx, x, y, s, color, lw) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.7, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.7, x + s, y);
  ctx.stroke();
}

/* ------------------------------------------------------------------ paper-cut layers */

export function paperCut(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  const k = kOf(ctx);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#ffe0b3'], [0.45, '#ffb48c'], [1, '#ff8a78']]);
  ctx.fillRect(0, 0, w, h);
  // sun made of stacked paper discs
  const sx = w * 0.5;
  const sy = h * 0.36;
  [[0.36, '#ffd9ae'], [0.27, '#ffeacb'], [0.18, '#fff6e4']].forEach(([r, c]) => {
    ctx.save();
    ctx.shadowColor = 'rgba(150,50,40,0.32)';
    ctx.shadowBlur = u * 0.025 * k;
    ctx.shadowOffsetY = u * 0.009 * k;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(sx, sy, u * r, 0, TAU);
    ctx.fill();
    ctx.restore();
  });
  const layers = [
    { y: 0.5, amp: 0.045, c: '#f2706b', trees: 0 },
    { y: 0.6, amp: 0.055, c: '#c8436f', trees: 0 },
    { y: 0.7, amp: 0.05, c: '#8d2f7a', trees: 7 },
    { y: 0.8, amp: 0.05, c: '#56226f', trees: 6 },
    { y: 0.9, amp: 0.035, c: '#2a1450', trees: 0 },
  ];
  const r = rng(11);
  layers.forEach((L, li) => {
    const p1 = r() * TAU;
    const p2 = r() * TAU;
    const base = h * L.y;
    const amp = h * L.amp;
    const ridge = (px) => base + Math.sin((px / w) * TAU * 1.05 + p1) * amp + Math.sin((px / w) * TAU * 2.4 + p2) * amp * 0.4;
    ctx.save();
    ctx.shadowColor = 'rgba(40,6,50,0.5)';
    ctx.shadowBlur = u * 0.035 * k;
    ctx.shadowOffsetY = -u * 0.012 * k;
    ctx.fillStyle = L.c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let px = 0; px <= w + 1; px += w / 48) ctx.lineTo(px, ridge(px));
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < L.trees; i++) {
      const tx = w * (0.04 + (i / Math.max(1, L.trees - 1)) * 0.92) + (r() - 0.5) * w * 0.05;
      pine(ctx, tx, ridge(tx) + u * 0.01, u * (0.1 + r() * 0.06), L.c);
    }
    if (li === 2) {
      // a small cross on the third ridge
      const cx = w * 0.7;
      ctx.fillStyle = '#fff1dc';
      crossPath(ctx, cx, ridge(cx) - u * 0.11, u * 0.2);
      ctx.fill();
    }
  });
  [[0.2, 0.2, 0.026], [0.3, 0.14, 0.02], [0.78, 0.22, 0.024], [0.66, 0.12, 0.018]].forEach(([fx, fy, s]) => bird(ctx, w * fx, h * fy, u * s, 'rgba(120,40,60,0.7)', u * 0.004));
  ctx.restore();
}

/* ------------------------------------------------------------------ retro 70s */

export function retro(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#fbe6b8'], [0.55, '#f7b85c'], [1, '#ec7a3a']]);
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const hy = h * 0.66;
  rays(ctx, cx, hy, Math.max(w, h) * 1.1, 28, '#fff3cf', 0.5, 0.0, 0.5);
  // concentric rainbow bands
  const bands = ['#cf4a26', '#ec7a2e', '#f5b43a', '#fbe2a0'];
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx, hy, u * (0.62 - i * 0.1), Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  });
  // striped sun
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, hy, u * 0.22, 0, TAU);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, hy - u * 0.22, hy + u * 0.22, [[0, '#ffe27a'], [0.5, '#ffb23a'], [1, '#e8552c']]);
  ctx.fillRect(cx - u, hy - u, u * 2, u * 2);
  ctx.fillStyle = '#ec7a2e';
  for (let i = 0; i < 6; i++) {
    const gy = hy + u * (0.0 + i * 0.045);
    ctx.fillRect(cx - u, gy, u * 2, u * (0.006 + i * 0.0045));
  }
  ctx.restore();
  // ground
  [['#8a3b1d', 0.76, 0.05], ['#5a2410', 0.84, 0.045], ['#34140a', 0.93, 0.03]].forEach(([c, by, amp], i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let px = 0; px <= w + 1; px += w / 40) ctx.lineTo(px, h * by + Math.sin((px / w) * TAU * (1.2 + i * 0.5) + i * 2) * h * amp * 0.5);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = '#34140a';
  crossPath(ctx, cx, h * 0.8, u * 0.2);
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ neon / synthwave */

export function neon(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  const k = kOf(ctx);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#07031a'], [0.5, '#25085a'], [0.62, '#4a0e72'], [1, '#0b0426']]);
  ctx.fillRect(0, 0, w, h);
  const rand = rng(8);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.2 + rand() * 0.7;
    const s = u * (0.0025 + rand() * 0.004);
    ctx.fillRect(rand() * w, rand() * h * 0.55, s, s);
  }
  ctx.globalAlpha = 1;
  const cx = w / 2;
  const hy = h * 0.62;
  // sun with horizon cut-outs
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, hy - u * 0.04, u * 0.3, 0, TAU);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, hy - u * 0.34, hy + u * 0.26, [[0, '#ffe25a'], [0.5, '#ff4fa3'], [1, '#8a2cff']]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#25085a';
  for (let i = 0; i < 7; i++) ctx.fillRect(0, hy - u * 0.06 + i * u * 0.04, w, u * (0.004 + i * 0.0045));
  ctx.restore();
  // floor + perspective grid
  ctx.fillStyle = vgrad(ctx, hy, h, [[0, '#2a0a58'], [1, '#07031a']]);
  ctx.fillRect(0, hy, w, h - hy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, hy, w, h - hy);
  ctx.clip();
  ctx.strokeStyle = '#27e6ff';
  ctx.lineWidth = Math.max(1.5, u * 0.003);
  ctx.shadowColor = '#27e6ff';
  ctx.shadowBlur = u * 0.012 * k;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * u * 0.02, hy);
    ctx.lineTo(cx + i * u * 0.22, h);
    ctx.stroke();
  }
  for (let i = 1; i <= 9; i++) {
    const t = (i / 9) ** 2.1;
    const gy = hy + (h - hy) * t;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#ff4fa3';
  ctx.shadowColor = '#ff4fa3';
  ctx.shadowBlur = u * 0.016 * k;
  ctx.lineWidth = u * 0.005;
  ctx.beginPath();
  ctx.moveTo(0, hy);
  ctx.lineTo(w, hy);
  ctx.stroke();
  ctx.restore();
  // neon cross
  const ch = u * 0.5;
  const cy = hy - u * 0.08;
  ctx.save();
  ctx.lineJoin = 'round';
  crossPath(ctx, cx, cy, ch);
  ctx.shadowColor = '#27e6ff';
  ctx.shadowBlur = u * 0.04 * k;
  ctx.strokeStyle = '#27e6ff';
  ctx.lineWidth = u * 0.016;
  ctx.stroke();
  ctx.shadowBlur = u * 0.012 * k;
  ctx.strokeStyle = '#d9fbff';
  ctx.lineWidth = u * 0.005;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/* ------------------------------------------------------------------ bauhaus / minimal */

function bauhausWith(ctx, x, y, w, h, c) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = c.b;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = c.a;
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 0.4, u * 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.c;
  ctx.beginPath();
  ctx.arc(w * 0.28, h * 0.58, u * 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c.d;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h);
  ctx.lineTo(w * 0.1, h * 0.8);
  ctx.arc(w * 0.28, h * 0.8, w * 0.18, Math.PI, 0);
  ctx.lineTo(w * 0.46, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.ink;
  crossPath(ctx, w * 0.62, h * 0.4, u * 0.3);
  ctx.fill();
  ctx.restore();
}
export const bauhaus = (ctx, x, y, w, h) => bauhausWith(ctx, x, y, w, h, { bg: '#efe7da', a: '#d9693b', b: '#7d9a86', c: '#f2c14e', d: '#2f3e46', ink: '#fff6e8' });

/* ------------------------------------------------------------------ chalk doodles (strokes only) */

export function chalkDoodle(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  const r = rng(31);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const wobble = (pts, lw, alpha = 0.9) => {
    for (let pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = pass ? alpha * 0.45 : alpha;
      ctx.strokeStyle = '#f4f7ef';
      ctx.lineWidth = lw * (pass ? 0.6 : 1);
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        const jx = (r() - 0.5) * u * 0.006;
        const jy = (r() - 0.5) * u * 0.006;
        if (i) ctx.lineTo(px + jx, py + jy);
        else ctx.moveTo(px + jx, py + jy);
      });
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  const arc = (cx, cy, rad, a0 = 0, a1 = TAU, n = 36) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(a0 + ((a1 - a0) * i) / n) * rad, cy + Math.sin(a0 + ((a1 - a0) * i) / n) * rad]);
  const lw = u * 0.011;
  const cx = w * 0.5;
  // sun + rays
  wobble(arc(cx, h * 0.46, u * 0.17), lw);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    wobble([[cx + Math.cos(a) * u * 0.21, h * 0.46 + Math.sin(a) * u * 0.21], [cx + Math.cos(a) * u * (0.27 + (i % 2) * 0.05), h * 0.46 + Math.sin(a) * u * (0.27 + (i % 2) * 0.05)]], lw * 0.8);
  }
  // cross
  const ch = u * 0.3;
  const cy = h * 0.46;
  wobble([[cx, cy - ch / 2], [cx, cy + ch / 2]], lw * 1.2);
  wobble([[cx - ch * 0.29, cy - ch * 0.18], [cx + ch * 0.29, cy - ch * 0.18]], lw * 1.2);
  // hills
  wobble(Array.from({ length: 28 }, (_, i) => [(i / 27) * w, h * 0.88 + Math.sin((i / 27) * TAU * 1.2) * h * 0.04]), lw);
  wobble(Array.from({ length: 28 }, (_, i) => [(i / 27) * w, h * 0.95 + Math.sin((i / 27) * TAU * 1.7 + 1) * h * 0.025]), lw * 0.8, 0.7);
  // birds + stars
  [[0.2, 0.2, 0.03], [0.3, 0.14, 0.022], [0.78, 0.18, 0.028]].forEach(([fx, fy, s]) => {
    ctx.strokeStyle = 'rgba(244,247,239,0.9)';
    bird(ctx, w * fx, h * fy, u * s, 'rgba(244,247,239,0.9)', lw * 0.8);
  });
  ctx.fillStyle = 'rgba(244,247,239,0.85)';
  [[0.1, 0.4], [0.9, 0.5], [0.16, 0.7], [0.86, 0.72]].forEach(([fx, fy]) => {
    star4(ctx, w * fx, h * fy, u * 0.03);
    ctx.fill();
  });
  ctx.restore();
}

/* ------------------------------------------------------------------ ink wash on parchment */

export function inkWash(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  const r = rng(23);
  // watery sun + hills in sepia
  const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, u * 0.42);
  g.addColorStop(0, 'rgba(176,96,38,0.5)');
  g.addColorStop(1, 'rgba(176,96,38,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  [['rgba(92,56,24,0.28)', 0.62, 0.06], ['rgba(92,56,24,0.42)', 0.74, 0.07], ['rgba(60,34,12,0.6)', 0.88, 0.05]].forEach(([c, by, amp], i) => {
    const p = r() * TAU;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let px = 0; px <= w + 1; px += w / 36) ctx.lineTo(px, h * by + Math.sin((px / w) * TAU * (1 + i * 0.6) + p) * h * amp);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(52,28,8,0.85)';
  crossPath(ctx, w * 0.5, h * 0.5, u * 0.36);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,28,8,0.7)';
  ctx.lineWidth = u * 0.006;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.42, u * 0.24, 0, TAU);
  ctx.stroke();
  [[0.22, 0.24, 0.03], [0.32, 0.18, 0.022], [0.76, 0.22, 0.028]].forEach(([fx, fy, s]) => bird(ctx, w * fx, h * fy, u * s, 'rgba(52,28,8,0.7)', u * 0.005));
  ctx.restore();
}

/* ------------------------------------------------------------------ pop art burst */

export function popBurst(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(0, 0, w, h);
  // halftone dots fading from the bottom-left
  ctx.fillStyle = '#ef2b2d';
  const step = u * 0.05;
  for (let gy = 0; gy < h + step; gy += step) {
    for (let gx = ((gy / step) % 2) * (step / 2); gx < w + step; gx += step) {
      const d = Math.hypot(gx, h - gy) / Math.hypot(w, h);
      const rr = (step / 2) * 0.9 * Math.max(0, 1 - d * 1.15);
      if (rr < 0.5) continue;
      ctx.beginPath();
      ctx.arc(gx, gy, rr, 0, TAU);
      ctx.fill();
    }
  }
  const cx = w / 2;
  const cy = h * 0.5;
  const spikes = 18;
  const burst = (ox, oy, fill, stroke) => {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * TAU;
      const rr = u * (i % 2 ? 0.3 : 0.45);
      ctx.lineTo(cx + ox + Math.cos(a) * rr, cy + oy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = u * 0.014;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };
  burst(u * 0.025, u * 0.025, '#111111');
  burst(0, 0, '#1f55e6', '#111111');
  ctx.beginPath();
  ctx.arc(cx, cy, u * 0.22, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = u * 0.014;
  ctx.strokeStyle = '#111111';
  ctx.stroke();
  crossPath(ctx, cx, cy, u * 0.3);
  ctx.fillStyle = '#ef2b2d';
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = u * 0.012;
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ cinematic */

export function cinema(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  const u = Math.min(w, h);
  ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#07304a'], [0.4, '#1b8aa6'], [0.62, '#ff8438'], [0.74, '#ffd070'], [1, '#5a2410']]);
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.5, h * 0.66, u * 0.7, '#ffcf80', 0.55);
  const rand = rng(3);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 30; i++) {
    ctx.globalAlpha = 0.15 + rand() * 0.6;
    const s = u * (0.002 + rand() * 0.003);
    ctx.fillRect(rand() * w, rand() * h * 0.4, s, s);
  }
  ctx.globalAlpha = 1;
  // hill + lone cross silhouette
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let px = 0; px <= w + 1; px += w / 40) ctx.lineTo(px, h * 0.8 - Math.exp(-(((px / w) - 0.62) ** 2) / 0.05) * h * 0.1 + Math.sin((px / w) * TAU * 2) * h * 0.012);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  crossPath(ctx, w * 0.62, h * 0.655, u * 0.26);
  ctx.fill();
  // anamorphic flare
  const fy = h * 0.655;
  const fg = ctx.createLinearGradient(0, 0, w, 0);
  fg.addColorStop(0, 'rgba(120,220,255,0)');
  fg.addColorStop(0.5, 'rgba(180,235,255,0.85)');
  fg.addColorStop(1, 'rgba(120,220,255,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, fy - u * 0.003, w, u * 0.006);
  ctx.restore();
}

export const SCENES2 = { papercut: paperCut, retro, neon, bauhaus, chalk: chalkDoodle, inkwash: inkWash, pop: popBurst, cinema };
