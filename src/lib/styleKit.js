// Shared helpers for the Depth / Material / Vibe poster templates.

export const noop = () => {};

/**
 * A centred, single-column poster: tag, picture, date, verse, preacher. Used by several templates.
 * o: art ('circle'|'arch'|'rounded'|'rect'|null), artD (circle size), artY, tag (style), date ('circle'|'text'|
 *    'panel'), dateColor, nameColor..., verseTop
 * Tall and wide stack differently; square puts the preacher on a row at the bottom.
 */
export function centered(g, o = {}) {
  const { box, circ } = g;
  const art = o.art === undefined ? 'circle' : o.art;
  const tagStyle = o.tag || 'plain';
  const dateStyle = o.date || 'circle';
  const text = { color: o.textColor };
  const nameKey = o.nameColor ? { color: o.nameColor } : {};
  const churchKey = o.churchColor ? { color: o.churchColor } : {};
  const contactKey = o.contactColor ? { color: o.contactColor } : {};
  const roleKey = o.roleColor ? { roleColor: o.roleColor } : {};
  void text;
  const pick = (def) => {
    const a = o.artRect?.[g.cls];
    if (!a) return def;
    return art === 'circle' ? circ(a[0], a[1], a[2]) : box(a[0], a[1], a[2], a[3]);
  };

  if (g.tall) {
    const artRect = pick(art === 'circle' ? circ(0.5, o.artY ?? 0.17, o.artD ?? 0.3) : box(0.27, 0.1, 0.46, 0.2));
    return {
      tag: { ...box(0.1, 0.045, 0.8, 0.04), style: tagStyle, align: 'center', italic: true, color: o.tagColor || 'head' },
      ...(art ? { art: { shape: art, ...artRect } } : {}),
      date: dateStyle === 'text'
        ? { ...box(0.2, 0.315, 0.6, 0.03), style: 'text', align: 'center', color: o.dateColor || 'head' }
        : { ...circ(0.84, 0.1, 0.16), style: dateStyle },
      logo: circ(0.16, 0.1, 0.1),
      verse: { ...box(0.09, 0.355, 0.82, 0.34), align: 'center' },
      person: { shape: 'circle', ...circ(0.5, 0.775, 0.17) },
      name: { ...box(0.1, 0.835, 0.8, 0.04), align: 'center', ...nameKey, ...roleKey },
      church: { ...box(0.1, 0.877, 0.8, 0.035), align: 'center', maxLines: 1, ...churchKey },
      contact: { ...box(0.1, 0.917, 0.8, 0.028), align: 'center', icons: true, ...contactKey },
    };
  }
  if (g.wide) {
    const artRect = pick(art === 'circle' ? circ(0.2, 0.5, o.artDWide ?? 0.62) : box(0.06, 0.12, 0.28, 0.76));
    return {
      tag: { ...box(0.4, 0.08, 0.4, 0.08), style: tagStyle, align: 'left', italic: true, color: o.tagColor || 'head' },
      ...(art ? { art: { shape: art, ...artRect } } : {}),
      date: dateStyle === 'text'
        ? { ...box(0.4, 0.17, 0.4, 0.06), style: 'text', align: 'left', color: o.dateColor || 'head' }
        : { ...circ(0.9, 0.2, 0.22), style: dateStyle },
      logo: circ(0.94, 0.9, 0.1),
      verse: { ...box(0.4, 0.27, 0.56, 0.4), align: 'left' },
      person: { shape: 'circle', ...circ(0.46, 0.82, 0.2) },
      name: { ...box(0.54, 0.74, 0.4, 0.075), align: 'left', ...nameKey, ...roleKey },
      church: { ...box(0.54, 0.82, 0.4, 0.06), align: 'left', maxLines: 1, ...churchKey },
      contact: { ...box(0.54, 0.89, 0.4, 0.05), align: 'left', icons: true, ...contactKey },
    };
  }
  const artRect = pick(art === 'circle' ? circ(0.5, o.artYSq ?? 0.2, o.artDSq ?? 0.22) : box(0.38, 0.1, 0.24, 0.28));
  return {
    tag: { ...box(0.1, 0.035, 0.8, 0.06), style: tagStyle, align: 'center', italic: true, color: o.tagColor || 'head' },
    ...(art ? { art: { shape: art, ...artRect } } : {}),
    date: dateStyle === 'text'
      ? { ...box(0.2, 0.345, 0.6, 0.04), style: 'text', align: 'center', color: o.dateColor || 'head' }
      : { ...circ(0.85, 0.17, 0.18), style: dateStyle },
    logo: circ(0.15, 0.17, 0.11),
    verse: { ...box(0.09, 0.4, 0.82, 0.29), align: 'center' },
    person: { shape: 'circle', ...circ(0.17, 0.84, 0.19) },
    name: { ...box(0.3, 0.755, 0.62, 0.06), align: 'left', ...nameKey, ...roleKey },
    church: { ...box(0.3, 0.82, 0.62, 0.05), align: 'left', maxLines: 1, ...churchKey },
    contact: { ...box(0.3, 0.88, 0.62, 0.04), align: 'left', icons: true, ...contactKey },
  };
}

/** Floating isometric cube (three shaded faces) with a soft shadow - used as 3D decoration. */
export function isoCube(ctx, cx, cy, s, top, left, right) {
  const k = ctx.getTransform().a || 1;
  const hx = s * 0.866;
  const pts = {
    t: [cx, cy - s],
    tr: [cx + hx, cy - s / 2],
    br: [cx + hx, cy + s / 2],
    b: [cx, cy + s],
    bl: [cx - hx, cy + s / 2],
    tl: [cx - hx, cy - s / 2],
    c: [cx, cy],
  };
  const face = (a, b, c, d, fill) => {
    ctx.beginPath();
    ctx.moveTo(...pts[a]);
    ctx.lineTo(...pts[b]);
    ctx.lineTo(...pts[c]);
    ctx.lineTo(...pts[d]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,20,0.4)';
  ctx.shadowBlur = s * 0.45 * k;
  ctx.shadowOffsetY = s * 0.3 * k;
  face('tl', 't', 'tr', 'br', left);
  face('tl', 'tr', 'br', 'bl', left);
  ctx.restore();
  face('tl', 'c', 'b', 'bl', left);
  face('c', 'tr', 'br', 'b', right);
  face('t', 'tr', 'c', 'tl', top);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(1, s * 0.02);
  ctx.beginPath();
  ctx.moveTo(...pts.tl);
  ctx.lineTo(...pts.c);
  ctx.lineTo(...pts.tr);
  ctx.moveTo(...pts.c);
  ctx.lineTo(...pts.b);
  ctx.stroke();
}

/**
 * Two solid cards over a full-bleed scene: a verse card and a footer card with the preacher
 * (the solid-card cousin of the glass cardLayout). o: verse / foot (panel options), chip (tag + date
 * panel options), tag / date / pill (styles), art (art spec; default full-bleed)
 */
export function cardsLayout(g, o = {}) {
  const { box, circ } = g;
  const vp = o.verse || {};
  const fp = o.foot || {};
  const tag = o.tag || 'panel';
  const date = o.date || 'panel';
  const pill = o.pill || 'panelpill';
  const chip = o.chip ? { panel: o.chip } : {};
  const art = o.art === false ? undefined : o.art || { shape: 'full' };
  const ink = o.ink || {};
  if (g.tall) {
    return {
      art,
      panels: [{ ...box(0.06, 0.2, 0.88, 0.42), ...vp }, { ...box(0.06, 0.66, 0.88, 0.2), ...fp }],
      tag: { ...box(0.07, 0.055, 0.5, 0.04), style: tag, italic: true, ...chip, ...ink.tag },
      date: { ...box(0.76, 0.04, 0.17, 0.1), style: date, ...chip, ...ink.date },
      logo: circ(0.665, 0.095, 0.1),
      verse: { ...box(0.1, 0.225, 0.8, 0.37), align: 'center' },
      person: { shape: 'circle', ...circ(0.2, 0.76, 0.23) },
      name: { ...box(0.36, 0.705, 0.56, 0.045), align: 'left', ...ink.name },
      church: { ...box(0.36, 0.757, 0.56, 0.04), align: 'left', maxLines: 1, ...ink.church },
      contact: { ...box(0.36, 0.805, 0.56, 0.03), align: 'left', icons: true, ...ink.contact },
    };
  }
  if (g.wide) {
    return {
      art,
      panels: [{ ...box(0.04, 0.19, 0.92, 0.5), ...vp }, { ...box(0.04, 0.72, 0.92, 0.22), ...fp }],
      tag: { ...box(0.06, 0.05, 0.22, 0.09), style: tag, italic: true, ...chip, ...ink.tag },
      date: { ...box(0.31, 0.065, 0.26, 0.07), style: pill, ...chip, ...ink.date },
      logo: circ(0.93, 0.1, 0.1),
      verse: { ...box(0.09, 0.22, 0.82, 0.44), align: 'center' },
      person: { shape: 'circle', ...circ(0.3, 0.83, 0.17) },
      name: { ...box(0.38, 0.745, 0.4, 0.07), align: 'left', ...ink.name },
      church: { ...box(0.38, 0.82, 0.4, 0.06), align: 'left', maxLines: 1, ...ink.church },
      contact: { ...box(0.38, 0.89, 0.4, 0.05), align: 'left', icons: true, ...ink.contact },
    };
  }
  return {
    art,
    panels: [{ ...box(0.06, 0.2, 0.88, 0.44), ...vp }, { ...box(0.06, 0.7, 0.88, 0.24), ...fp }],
    tag: { ...box(0.06, 0.045, 0.46, 0.075), style: tag, italic: true, ...chip, ...ink.tag },
    date: { ...box(0.76, 0.03, 0.18, 0.15), style: date, ...chip, ...ink.date },
    logo: circ(0.64, 0.1, 0.11),
    verse: { ...box(0.1, 0.22, 0.8, 0.4), align: 'center' },
    person: { shape: 'circle', ...circ(0.18, 0.82, 0.19) },
    name: { ...box(0.32, 0.735, 0.6, 0.07), align: 'left', ...ink.name },
    church: { ...box(0.32, 0.805, 0.6, 0.06), align: 'left', maxLines: 1, ...ink.church },
    contact: { ...box(0.32, 0.87, 0.6, 0.045), align: 'left', icons: true, ...ink.contact },
  };
}

/** Square posters: drop the tag a little so it clears a frame drawn near the top edge. */
export function lowerTag(L, g, y = 0.07, h = 0.05) {
  if (g.square && L.tag) L.tag = { ...L.tag, y: g.H * y, h: g.H * h };
  return L;
}

/** Pull left-aligned footer text in from the right so it clears a stitched / nailed card edge. */
export function narrowFooter(L, k = 0.93) {
  ['name', 'church', 'contact'].forEach((key) => {
    if (L[key] && L[key].align === 'left') L[key] = { ...L[key], w: L[key].w * k };
  });
  return L;
}

/* ------------------------------------------------------------------ Morning & Daily + Material layouts */

/** Fraction of the poster height where the footer zone starts, per layout class. */
export const FOOT_TOP = { tall: 0.815, square: 0.735, wide: 0.77 };

/**
 * The verse is the star: a big greeting + date on top, the verse in the middle, and a small round photo with
 * the name, church and contacts as a footer row. Real social-poster proportions at every size.
 * o.variant: 'center' (greeting centred on top, verse centred) | 'left' (tag pill + date badge on the top edge, verse flush left)
 * o.tag: 'plain' (default, big lettering) | 'pill' | 'box';  o.date: 'pill' | 'circle' | 'text' | 'stamp'
 */
export function flyerLayout(g, o = {}) {
  const { box, circ } = g;
  const left = o.variant === 'left';
  const tagStyle = o.tag || (left ? 'pill' : 'plain');
  const dateStyle = o.date || (left ? 'circle' : 'pill');
  const tagC = { ...(o.tagColor ? { color: o.tagColor } : {}) };
  const foot = (p) => ({
    person: { shape: 'circle', ...circ(...p.person) },
    name: { ...box(...p.name), align: 'left', ...(o.script ? { script: true } : {}) },
    church: { ...box(...p.church), align: 'left', maxLines: 1 },
    contact: { ...box(...p.contact), align: 'left', icons: true },
  });
  const art = o.art === false ? {} : { art: o.art || { shape: 'full' } };
  const vAlign = left ? 'left' : 'center';
  if (g.tall) {
    return {
      ...art,
      tag: left ? { ...box(0.06, 0.05, 0.52, 0.04), style: tagStyle, italic: true, ...tagC } : { ...box(0.2, 0.045, 0.6, 0.075), style: tagStyle, align: 'center', ...tagC },
      date: left ? { ...circ(0.84, 0.085, 0.17), style: dateStyle } : { ...box(0.31, 0.128, 0.38, 0.032), style: dateStyle, align: 'center' },
      logo: left ? circ(0.64, 0.085, 0.1) : circ(0.1, 0.07, 0.11),
      verse: { ...box(0.07, left ? 0.18 : 0.21, 0.86, left ? 0.56 : 0.5), align: vAlign },
      ...foot({ person: [0.16, 0.895, 0.17], name: [0.3, 0.84, 0.65, 0.045], church: [0.3, 0.89, 0.65, 0.036], contact: [0.3, 0.934, 0.65, 0.03] }),
    };
  }
  if (g.wide) {
    return {
      ...art,
      tag: { ...box(0.06, 0.06, 0.46, left ? 0.1 : 0.15), style: tagStyle, align: 'left', ...(left ? { italic: true } : {}), ...tagC },
      date: left ? { ...circ(0.9, 0.2, 0.2), style: dateStyle } : { ...box(0.06, 0.225, 0.2, 0.07), style: dateStyle, align: 'left' },
      logo: circ(0.94, left ? 0.72 : 0.14, 0.13),
      verse: { ...box(0.06, 0.3, 0.88, 0.4), align: vAlign },
      ...foot({ person: [0.075, 0.865, 0.2], name: [0.16, 0.79, 0.5, 0.075], church: [0.16, 0.865, 0.5, 0.06], contact: [0.16, 0.93, 0.5, 0.05] }),
    };
  }
  return {
    ...art,
    tag: left ? { ...box(0.05, 0.045, 0.5, 0.07), style: tagStyle, italic: true, ...tagC } : { ...box(0.2, 0.03, 0.6, 0.11), style: tagStyle, align: 'center', ...tagC },
    date: left ? { ...circ(0.85, 0.13, 0.19), style: dateStyle } : { ...box(0.34, 0.15, 0.32, 0.058), style: dateStyle, align: 'center' },
    logo: left ? circ(0.64, 0.1, 0.11) : circ(0.1, 0.085, 0.12),
    verse: { ...box(0.07, left ? 0.23 : 0.25, 0.86, left ? 0.48 : 0.47), align: vAlign },
    ...foot({ person: [0.13, 0.865, 0.2], name: [0.26, 0.775, 0.68, 0.065], church: [0.26, 0.84, 0.68, 0.05], contact: [0.26, 0.9, 0.68, 0.045] }),
  };
}

/** A soft colour wash over the middle of the poster, so the verse stays readable on a bright picture. */
export function skyScrim(ctx, W, H, color = '0,0,0', alpha = 0.3, y0 = 0.1, y1 = 0.8) {
  const g = ctx.createLinearGradient(0, H * y0, 0, H * y1);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(0.35, `rgba(${color},${alpha})`);
  g.addColorStop(0.7, `rgba(${color},${alpha})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, H * y0, W, H * (y1 - y0));
  ctx.restore();
}

/** A soft colour band behind the footer row (draw it after any full-bleed scene so it sits on top). */
export function footScrim(ctx, W, H, plan, color = '0,0,0', alpha = 0.5) {
  const g = plan.g;
  const top = (g.tall ? FOOT_TOP.tall : g.wide ? FOOT_TOP.wide : FOOT_TOP.square) * H;
  const fade = H * 0.06;
  const grad = ctx.createLinearGradient(0, top - fade, 0, top + fade * 0.6);
  grad.addColorStop(0, `rgba(${color},0)`);
  grad.addColorStop(1, `rgba(${color},${alpha})`);
  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, top - fade, W, fade * 1.6);
  ctx.fillStyle = `rgba(${color},${alpha})`;
  ctx.fillRect(0, top + fade * 0.6, W, H - top - fade * 0.6);
  ctx.restore();
}
