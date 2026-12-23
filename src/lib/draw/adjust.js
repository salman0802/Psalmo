// Move / resize support for the poster's elements.
//
// cfg.adjust = { '<W>x<H>': { <elementKey>: { dx, dy, sx, sy } } }
//   dx, dy  offset as a fraction of the canvas width / height
//   sx, sy  width / height multipliers (1 = as designed), independent of each other
//   s       older saves stored one size multiplier for both - it is still read as sx = sy = s
// Every size has its own table, because a story and a wide banner are laid out differently.
//
// While drawing, each element wraps itself in adjuster.begin(...) / end(). begin() records where the
// element sits (for the on-screen move handles) and applies the translate + scale about its centre,
// so text, photos, glass and icons all move and grow the same way.

export const SCALE_MIN = 0.3;
export const SCALE_MAX = 3;

/** Width and height multipliers of one stored entry (understands the older single `s`). */
export function scalesOf(a) {
  const e = a || {};
  return { sx: e.sx ?? e.s ?? 1, sy: e.sy ?? e.s ?? 1 };
}

export function adjustTable(cfg, W, H) {
  return (cfg && cfg.adjust && cfg.adjust[`${W}x${H}`]) || {};
}

export function makeAdjuster(cfg, W, H) {
  const table = adjustTable(cfg, W, H);
  const elements = [];
  return {
    elements,
    /** Returns the function that closes the element. `rect` is the element's tight, unadjusted box. */
    begin(ctx, key, label, rect) {
      const a = table[key] || {};
      const dx = (a.dx || 0) * W;
      const dy = (a.dy || 0) * H;
      const { sx, sy } = scalesOf(a);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      elements.push({
        key,
        label,
        w: rect.w * sx,
        h: rect.h * sy,
        cx: cx + dx,
        cy: cy + dy,
        base: { cx, cy, w: rect.w, h: rect.h },
        sx,
        sy,
      });
      ctx.save();
      if (dx || dy || sx !== 1 || sy !== 1) {
        ctx.translate(cx + dx, cy + dy);
        ctx.scale(sx, sy);
        ctx.translate(-cx, -cy);
      }
      return () => ctx.restore();
    },
  };
}

/**
 * The cfg.adjust value after changing one element's offset / size (pure - used by the UI).
 * patch: { dx, dy } to move, { sx } and / or { sy } to set width / height, { s } to set both,
 * { mul } to multiply both (keeps the shape the user has made).
 */
export function withElementAdjust(adjust, W, H, key, patch) {
  const k = `${W}x${H}`;
  const table = { ...(adjust?.[k] || {}) };
  const prev = table[key] || {};
  const next = { dx: prev.dx || 0, dy: prev.dy || 0, ...scalesOf(prev) };
  if (patch.dx != null) next.dx = patch.dx;
  if (patch.dy != null) next.dy = patch.dy;
  if (patch.s != null) {
    next.sx = patch.s;
    next.sy = patch.s;
  }
  if (patch.mul != null) {
    next.sx *= patch.mul;
    next.sy *= patch.mul;
  }
  if (patch.sx != null) next.sx = patch.sx;
  if (patch.sy != null) next.sy = patch.sy;
  next.sx = Math.min(SCALE_MAX, Math.max(SCALE_MIN, next.sx));
  next.sy = Math.min(SCALE_MAX, Math.max(SCALE_MIN, next.sy));
  if (Math.abs(next.dx) < 0.0004 && Math.abs(next.dy) < 0.0004 && Math.abs(next.sx - 1) < 0.004 && Math.abs(next.sy - 1) < 0.004) delete table[key];
  else table[key] = { dx: round(next.dx), dy: round(next.dy), sx: round(next.sx), sy: round(next.sy) };
  const out = { ...(adjust || {}) };
  if (Object.keys(table).length) out[k] = table;
  else delete out[k];
  return out;
}

export function withoutElementAdjust(adjust, W, H, key) {
  const k = `${W}x${H}`;
  if (!adjust?.[k]) return adjust || {};
  const table = { ...adjust[k] };
  delete table[key];
  const out = { ...adjust };
  if (Object.keys(table).length) out[k] = table;
  else delete out[k];
  return out;
}

export function countAdjusted(adjust, W, H) {
  return Object.keys(adjust?.[`${W}x${H}`] || {}).length;
}

const round = (n) => Math.round(n * 10000) / 10000;
