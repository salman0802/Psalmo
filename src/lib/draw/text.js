// Canvas text helpers: grapheme-safe wrapping (Telugu / Devanagari), balanced lines,
// cached measuring, and font stacks that fall back per-glyph to the right script font.

let segmenter = null;
function graphemes(str) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    segmenter = segmenter || new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

export const isIndic = (s) => /[ऀ-ॿఀ-౿]/.test(s || '');

/** Fonts that are not web fonts (they only exist if the device has them) and what to use when they are missing. */
export const SYSTEM_FONTS = { Gautami: 'Noto Sans Telugu', 'Nirmala UI': 'Noto Sans Telugu', 'Potti Sreeramulu': 'Noto Sans Telugu' };

/**
 * Font stack. The browser picks the first family that has each glyph, so order decides who draws what:
 * a Telugu / Hindi font is placed AFTER the English font, which means it only ever draws its own script
 * (Telugu / Devanagari letters) while Latin letters, digits and punctuation come from the English font.
 */
export function stack(primary, fonts) {
  const indic = !!primary && (primary === fonts?.te || primary === fonts?.hi);
  const list = [indic ? fonts?.en : null, primary, fonts?.te, fonts?.hi, fonts?.en, fonts?.heading].filter(Boolean);
  const out = [];
  list.forEach((f) => {
    if (out.includes(f)) return;
    out.push(f);
    const sub = SYSTEM_FONTS[f];
    if (sub && !out.includes(sub)) out.push(sub);
  });
  return out.map((f) => `"${f}"`).join(', ') + ', "Noto Serif Telugu", "Noto Serif Devanagari", serif';
}

export function setLetterSpacing(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

/* measure cache: layout runs many times while sliders move, so words are measured once per font */
const cache = new Map();
export function clearMeasureCache() {
  cache.clear();
}
function mw(ctx, str) {
  const key = `${ctx.font}|${str}`;
  let v = cache.get(key);
  if (v === undefined) {
    v = ctx.measureText(str).width;
    if (cache.size > 40000) cache.clear();
    cache.set(key, v);
  }
  return v;
}
export const measure = mw;

function breakLongWord(ctx, word, maxW) {
  const out = [];
  let cur = '';
  for (const g of graphemes(word)) {
    if (cur && ctx.measureText(cur + g).width > maxW) {
      out.push(cur);
      cur = g;
    } else cur += g;
  }
  if (cur) out.push(cur);
  return out;
}

/** Greedy wrap honouring explicit newlines. ctx.font must already be set. */
export function wrap(ctx, text, maxW) {
  const lines = [];
  const space = mw(ctx, ' ');
  String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push('');
        return;
      }
      let line = '';
      let lineW = 0;
      words.forEach((word) => {
        const ww = mw(ctx, word);
        if (!line) {
          if (ww <= maxW) {
            line = word;
            lineW = ww;
            return;
          }
        } else if (lineW + space + ww <= maxW) {
          line += ` ${word}`;
          lineW += space + ww;
          return;
        } else {
          lines.push(line);
          line = '';
          lineW = 0;
          if (ww <= maxW) {
            line = word;
            lineW = ww;
            return;
          }
        }
        const parts = breakLongWord(ctx, word, maxW);
        parts.slice(0, -1).forEach((p) => lines.push(p));
        line = parts[parts.length - 1] || '';
        lineW = mw(ctx, line);
      });
      if (line) lines.push(line);
    });
  return lines;
}

/** Wrap, then narrow the measure until the line count would change - avoids lonely last words. */
export function wrapBalanced(ctx, text, maxW) {
  const base = wrap(ctx, text, maxW);
  if (base.length < 2 || base.length > 16) return base;
  let lo = maxW * 0.5;
  let hi = maxW;
  let best = base;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const test = wrap(ctx, text, mid);
    if (test.length <= base.length) {
      best = test;
      hi = mid;
    } else lo = mid;
  }
  return best;
}

/** Shrink a single-line font until it fits maxW. Leaves ctx.font set. Returns the final size. */
export function fitLine(ctx, text, weight, size, family, maxW, minScale = 0.5) {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (s > size * minScale && ctx.measureText(text).width > maxW) {
    s -= size * 0.03;
    ctx.font = `${weight} ${s}px ${family}`;
  }
  return s;
}
