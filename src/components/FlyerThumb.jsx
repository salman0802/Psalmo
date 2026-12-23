import { useEffect, useRef } from 'react';
import { renderFlyer } from '../lib/draw/render.js';

/** Small live preview of a design, rendered with the very same renderer as the main canvas. */
export default function FlyerThumb({ cfg, assets, size, fontTick, delay = 0, longSide = 320 }) {
  const ref = useRef(null);
  const key = JSON.stringify(cfg);

  useEffect(() => {
    const c = ref.current;
    if (!c) return undefined;
    const pv = Math.min(1, longSide / Math.max(size.w, size.h));
    let raf = 0;
    const t = setTimeout(() => {
      raf = requestAnimationFrame(() => {
        c.width = Math.round(size.w * pv);
        c.height = Math.round(size.h * pv);
        const ctx = c.getContext('2d');
        ctx.setTransform(pv, 0, 0, pv, 0, 0);
        try {
          renderFlyer(ctx, cfg, assets, size.w, size.h);
        } catch (e) {
          console.error('thumbnail render failed', e);
        }
      });
    }, 80 + delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, assets?.photo, size.id, fontTick, longSide, delay]);

  return <canvas ref={ref} className="max-h-full max-w-full rounded-[3px]" style={{ width: 'auto', height: 'auto' }} />;
}
