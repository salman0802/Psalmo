import { useEffect, useRef } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { drawCover } from '../lib/draw/frame.js';
import { Btn, cx } from './ui.jsx';

/** Thumbnail + "Choose picture" button + remove, for artwork and logo uploads. */
export default function PicturePicker({ image, onPick, onRemove, chooseLabel = 'Choose picture', removeLabel = 'Remove', round = false, ariaLabel }) {
  const inputRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    if (image) drawCover(ctx, image, 0, 0, c.width, c.height, 1, 0, 0);
  }, [image]);

  return (
    <div className="flex items-center gap-3 rounded-xl bg-ink-850 p-3">
      <div className={cx('grid h-16 w-16 shrink-0 place-items-center overflow-hidden border border-ink-600 bg-ink-800', round ? 'rounded-full' : 'rounded-xl')}>
        {image ? <canvas ref={canvasRef} width="128" height="128" className="h-full w-full" /> : <ImagePlus size={22} className="text-ink-500" />}
      </div>
      <div className="grid min-w-0 flex-1 gap-2">
        <Btn variant="primary" icon={ImagePlus} onClick={() => inputRef.current?.click()}>
          {chooseLabel}
        </Btn>
        {image && (
          <Btn variant="ghost" icon={Trash2} className="!min-h-10 text-red-300" onClick={onRemove}>
            {removeLabel}
          </Btn>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={ariaLabel || chooseLabel}
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
