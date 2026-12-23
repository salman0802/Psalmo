// Solid "material" cards for the Depth / Material / Vibe poster styles - paper sheets, soft-UI
// neumorphic plates, wooden plaques, comic speech panels, bento tiles. Frosted glass lives in glass.js.
//
//   drawPanel(ctx, rect, o)   o: { u, W, H, res, style, radius (px), fill, fill2, tex, stroke, shadow,
//                                  light, dark, offset, stitch, nails, rot (radians), tape [{ax, ay, len, rot, color}] }
//   style: 'paper' | 'tile' | 'solid' | 'neu' | 'neuIn' | 'plank' | 'comic'

import { rgba, lighten, darken, rrPath } from './util.js';
import { paintTexture } from './textures.js';

/** Rounded-rect sub-path (no beginPath) so it can be combined with others. */
export function rrSub(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintPanel(ctx, rect, o = {}) {
  const { x, y, w, h } = rect;
  if (!(w > 4 && h > 4)) return;
  const u = o.u || Math.min(w, h);
  const k = ctx.getTransform().a || 1; // shadowBlur ignores the transform, so scale it by hand
  const rad = Math.min(o.radius ?? u * 0.04, w / 2, h / 2);
  const style = o.style || 'paper';
  const sh = o.shadow ?? 1;
  const fill = o.fill || '#fffaf0';
  const path = (e = 0) => rrPath(ctx, x - e, y - e, w + 2 * e, h + 2 * e, Math.max(0, rad + e));
  const face = () => {
    if (!o.fill2) return fill;
    const g = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
    g.addColorStop(0, fill);
    g.addColorStop(1, o.fill2);
    return g;
  };
  const texture = () => {
    if (!o.tex) return;
    const { kind, ...opts } = o.tex;
    ctx.save();
    path();
    ctx.clip();
    paintTexture(ctx, kind, o.W, o.H, o.res || 1, opts);
    ctx.restore();
  };
  const shadowFill = (alpha, blur, dx, dy, color = '0,0,0') => {
    ctx.save();
    ctx.shadowColor = `rgba(${color},${alpha * sh})`;
    ctx.shadowBlur = blur * k;
    ctx.shadowOffsetX = dx * k;
    ctx.shadowOffsetY = dy * k;
    path();
    ctx.fillStyle = face();
    ctx.fill();
    ctx.restore();
  };
  const insetShadow = (color, blur, dx, dy) => {
    ctx.save();
    path();
    ctx.clip();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * k;
    ctx.shadowOffsetX = dx * k;
    ctx.shadowOffsetY = dy * k;
    ctx.beginPath();
    ctx.rect(x - u, y - u, w + 2 * u, h + 2 * u);
    rrSub(ctx, x, y, w, h, rad);
    ctx.fillStyle = '#000';
    ctx.fill('evenodd');
    ctx.restore();
  };

  if (style === 'comic') {
    const d = o.offset ?? u * 0.016;
    path();
    ctx.save();
    ctx.translate(d, d);
    path();
    ctx.fillStyle = o.shadowColor || '#111111';
    ctx.fill();
    ctx.restore();
    path();
    ctx.fillStyle = face();
    ctx.fill();
    texture();
    path();
    ctx.lineWidth = o.stroke?.w ?? u * 0.008;
    ctx.strokeStyle = o.stroke?.color || '#111111';
    ctx.lineJoin = 'round';
    ctx.stroke();
    return;
  }

  if (style === 'neu') {
    const d = u * 0.014;
    const b = u * 0.034;
    ctx.save();
    ctx.shadowColor = o.dark || 'rgba(150,164,188,0.95)';
    ctx.shadowBlur = b * k;
    ctx.shadowOffsetX = d * k;
    ctx.shadowOffsetY = d * k;
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.shadowColor = o.light || '#ffffff';
    ctx.shadowBlur = b * k;
    ctx.shadowOffsetX = -d * k;
    ctx.shadowOffsetY = -d * k;
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, lighten(fill, 0.3));
    g.addColorStop(1, darken(fill, 0.035));
    path();
    ctx.fillStyle = g;
    ctx.fill();
  } else if (style === 'neuIn') {
    const d = u * 0.012;
    const b = u * 0.03;
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, darken(fill, 0.04));
    g.addColorStop(1, lighten(fill, 0.25));
    path();
    ctx.fillStyle = g;
    ctx.fill();
    insetShadow(o.dark || 'rgba(150,164,188,0.95)', b, d, d);
    insetShadow(o.light || '#ffffff', b, -d, -d);
  } else if (style === 'plank') {
    shadowFill(0.5, u * 0.04, 0, u * 0.016);
    texture();
    // bevel: light top-left, dark bottom-right
    ctx.save();
    path();
    ctx.clip();
    const bw = u * 0.007;
    ctx.lineWidth = bw * 2;
    const hi = ctx.createLinearGradient(x, y, x + w, y + h);
    hi.addColorStop(0, 'rgba(255,255,255,0.4)');
    hi.addColorStop(0.5, 'rgba(255,255,255,0)');
    hi.addColorStop(0.5, 'rgba(0,0,0,0)');
    hi.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.strokeStyle = hi;
    path();
    ctx.stroke();
    ctx.restore();
    if (o.inner) insetShadow(`rgba(0,0,0,${o.inner})`, u * 0.02, 0, u * 0.006);
  } else {
    // paper / tile / solid - a flat sheet lifted off the page
    if (style === 'paper') {
      shadowFill(0.34, u * 0.04, 0, u * 0.014);
      shadowFill(0.22, u * 0.007, 0, u * 0.003);
    } else if (style === 'tile') {
      shadowFill(0.3, u * 0.028, 0, u * 0.01);
    } else {
      shadowFill(sh > 0 ? 0.25 : 0, u * 0.02, 0, u * 0.008);
    }
    path();
    ctx.fillStyle = face();
    ctx.fill();
    texture();
    if (style === 'paper') {
      // a faint lit top edge so the sheet reads as raised
      ctx.save();
      path();
      ctx.clip();
      const gl = ctx.createLinearGradient(0, y, 0, y + h * 0.14);
      gl.addColorStop(0, 'rgba(255,255,255,0.38)');
      gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(x, y, w, h * 0.14);
      ctx.restore();
    }
  }
  if (o.stitch) {
    // running stitch just inside the edge
    ctx.save();
    ctx.setLineDash([u * 0.013, u * 0.009]);
    ctx.lineCap = 'round';
    ctx.lineWidth = u * 0.0042;
    ctx.strokeStyle = o.stitch;
    path(-Math.min(u * 0.02, w * 0.1, h * 0.1));
    ctx.stroke();
    ctx.restore();
  }
  if (o.nails) {
    const r = Math.min(u * 0.011, w * 0.04, h * 0.1);
    const ins = Math.min(u * 0.032, w * 0.1, h * 0.25);
    [[x + ins, y + ins], [x + w - ins, y + ins], [x + ins, y + h - ins], [x + w - ins, y + h - ins]].forEach(([nx, ny]) => {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = r * 0.9 * k;
      ctx.shadowOffsetX = r * 0.25 * k;
      ctx.shadowOffsetY = r * 0.45 * k;
      const g = ctx.createRadialGradient(nx - r * 0.35, ny - r * 0.35, r * 0.1, nx, ny, r);
      g.addColorStop(0, lighten(o.nails, 0.6));
      g.addColorStop(0.6, o.nails);
      g.addColorStop(1, darken(o.nails, 0.5));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  if (o.stroke) {
    path();
    ctx.lineWidth = o.stroke.w ?? u * 0.003;
    ctx.strokeStyle = o.stroke.color || rgba('#ffffff', 0.5);
    ctx.stroke();
  }
}

/** Washi tape: a translucent striped strip across (ax, ay) of the panel; len is a fraction of the panel width. */
function drawTape(ctx, rect, t, u) {
  const len = rect.w * (t.len ?? 0.3);
  const wid = Math.min(len * 0.36, u * 0.05);
  ctx.save();
  ctx.translate(rect.x + rect.w * (t.ax ?? 0.5), rect.y + rect.h * (t.ay ?? 0));
  ctx.rotate(t.rot ?? 0);
  const k = ctx.getTransform().a || 1;
  const zig = wid * 0.16;
  ctx.beginPath();
  ctx.moveTo(-len / 2, -wid / 2);
  ctx.lineTo(len / 2, -wid / 2);
  for (let i = 0; i < 4; i++) ctx.lineTo(len / 2 + (i % 2 ? 0 : zig), -wid / 2 + ((i + 1) * wid) / 4);
  ctx.lineTo(-len / 2, wid / 2);
  for (let i = 3; i >= 0; i--) ctx.lineTo(-len / 2 + (i % 2 ? 0 : zig), -wid / 2 + (i * wid) / 4);
  ctx.closePath();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = wid * 0.18 * k;
  ctx.shadowOffsetY = wid * 0.06 * k;
  ctx.fillStyle = rgba(t.color || '#7fd1c7', 0.82);
  ctx.fill();
  ctx.restore();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = wid * 0.16;
  for (let sx = -len; sx < len; sx += wid * 0.5) {
    ctx.beginPath();
    ctx.moveTo(sx, wid);
    ctx.lineTo(sx + wid, -wid);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPanel(ctx, rect, o = {}) {
  const tilt = o.rot || 0;
  const u = o.u || Math.min(rect.w, rect.h);
  if (tilt) {
    ctx.save();
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.translate(-cx, -cy);
  }
  paintPanel(ctx, rect, o);
  (o.tape || []).forEach((t) => drawTape(ctx, rect, t, u));
  if (tilt) ctx.restore();
}
