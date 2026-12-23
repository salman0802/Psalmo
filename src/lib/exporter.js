// High-resolution PNG export, download and Web Share.

import { fontRequests, renderFlyer } from './draw/render.js';
import { clearMeasureCache } from './draw/text.js';

/** Make sure every web font (and the glyph subsets for the text actually used) is loaded. */
export async function ensureFonts(cfg) {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.all(fontRequests(cfg).map((r) => document.fonts.load(r.spec, r.sample).catch(() => [])));
    await document.fonts.ready;
  } catch {
    /* fall back to system fonts */
  }
  clearMeasureCache();
}

export async function renderToCanvas(cfg, assets, size) {
  await ensureFonts(cfg);
  const canvas = document.createElement('canvas');
  canvas.width = size.w;
  canvas.height = size.h;
  renderFlyer(canvas.getContext('2d'), cfg, assets, size.w, size.h);
  return canvas;
}

export async function exportBlob(cfg, assets, size) {
  const canvas = await renderToCanvas(cfg, assets, size);
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create the image'))), 'image/png');
  });
}

export function fileNameFor(cfg, size) {
  const ref = (cfg.reference || cfg.labels?.en || 'verse')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `psalmo-${ref || 'verse'}-${size.id}-${size.w}x${size.h}.png`;
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function canShareFiles() {
  try {
    if (!navigator.share || !navigator.canShare) return false;
    return navigator.canShare({ files: [new File([new Blob(['x'])], 'x.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

/** @returns 'shared' | 'downloaded' | 'cancelled' */
export async function shareBlob(blob, name, title) {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: title || 'Psalmo', text: title || '' });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, name);
  return 'downloaded';
}

/** Load a user photo, downscale to <=1600px (saves memory on phones) and return a canvas. */
export async function loadPhoto(file, max = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * s));
    c.height = Math.max(1, Math.round(img.naturalHeight * s));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}
