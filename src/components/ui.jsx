import { Check } from 'lucide-react';

export const cx = (...a) => a.filter(Boolean).join(' ');

export function Section({ title, hint, right, children }) {
  return (
    <section className="space-y-2.5">
      {(title || right) && (
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-gold-300">{title}</h3>
            {hint && <p className="mt-0.5 text-xs leading-snug text-mute">{hint}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Switch({ checked, onChange, label, sub, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-ink-850 px-3.5 py-2 text-left outline-none ring-gold-400/60 transition active:bg-ink-800 focus-visible:ring-2 disabled:opacity-40"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-cream">{label}</span>
        {sub && <span className="block text-xs leading-snug text-mute">{sub}</span>}
      </span>
      <span className={cx('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-gold-400' : 'bg-ink-600')}>
        <span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </span>
    </button>
  );
}

export function CheckRow({ checked, onChange, label, native, disabled, fontClass }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left outline-none ring-gold-400/60 transition focus-visible:ring-2',
        checked ? 'border-gold-400/70 bg-gold-400/10' : 'border-ink-700 bg-ink-850',
      )}
    >
      <span
        className={cx(
          'grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition',
          checked ? 'border-gold-400 bg-gold-400 text-ink-950' : 'border-ink-500 text-transparent',
        )}
      >
        <Check size={16} strokeWidth={3} />
      </span>
      <span className="text-sm font-medium text-cream">{label}</span>
      {native && <span className={cx('ml-auto text-sm text-gold-300', fontClass)}>{native}</span>}
    </button>
  );
}

export function Chip({ active, onClick, children, className, style, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={style}
      aria-pressed={!!active}
      className={cx(
        'inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-3.5 text-sm font-medium outline-none ring-gold-400/60 transition focus-visible:ring-2',
        active ? 'border-gold-400 bg-gold-400/15 text-gold-200' : 'border-ink-700 bg-ink-850 text-cream active:bg-ink-800',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Segmented({ value, onChange, options, className }) {
  return (
    <div className={cx('grid gap-1 rounded-xl bg-ink-850 p-1', className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            'min-h-11 rounded-lg px-2 text-sm font-medium outline-none ring-gold-400/60 transition focus-visible:ring-2',
            value === o.id ? 'bg-gold-400 text-ink-950' : 'text-mute active:bg-ink-800',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, format, hint, disabled }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={cx('rounded-xl bg-ink-850 px-3.5 pb-0.5 pt-2.5', disabled && 'opacity-45')}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-xs text-gold-300">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        className="ks"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        style={{ '--fill': `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="-mt-1 pb-2 text-xs text-mute">{hint}</p>}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-mute">{label}</span>
      {children}
      {hint && <span className="block text-xs text-mute">{hint}</span>}
    </label>
  );
}

const inputCls =
  'w-full min-h-12 rounded-xl border border-ink-700 bg-ink-850 px-3.5 text-base text-cream placeholder:text-ink-500 outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30 disabled:opacity-50';

export function TextInput({ indic, className, ...props }) {
  return <input className={cx(inputCls, indic && 'indic', className)} {...props} />;
}

export function TextArea({ indic, className, ...props }) {
  return <textarea className={cx(inputCls, 'min-h-28 resize-y py-2.5 leading-relaxed', indic && 'indic', className)} {...props} />;
}

const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold outline-none ring-gold-400/60 transition focus-visible:ring-2 disabled:opacity-50 active:scale-[0.98]';
const variants = {
  primary: 'bg-gradient-to-b from-gold-300 to-gold-500 text-ink-950 shadow-lg shadow-gold-500/20',
  subtle: 'border border-ink-600 bg-ink-800 text-cream active:bg-ink-700',
  ghost: 'text-mute active:bg-ink-800',
  danger: 'bg-red-500/90 text-white',
  outlineDanger: 'border border-red-400/60 text-red-300 active:bg-red-500/15',
};

export function Btn({ variant = 'primary', icon: Icon, children, className, ...props }) {
  return (
    <button type="button" className={cx(btnBase, variants[variant], className)} {...props}>
      {Icon && <Icon size={18} strokeWidth={2.2} />}
      {children}
    </button>
  );
}

export function ColorField({ label, value, custom, onChange, onReset }) {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-xl bg-ink-850 px-3 py-2">
      <label className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[10px] ring-2 ring-ink-600">
        <input
          type="color"
          className="swatch absolute -inset-1 h-12 w-12"
          value={value}
          aria-label={label}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs uppercase text-mute">{custom ? value : 'Template default'}</div>
      </div>
      {custom && (
        <button type="button" onClick={onReset} className="min-h-11 rounded-lg px-2.5 text-xs font-medium text-gold-300 active:bg-ink-800">
          Reset
        </button>
      )}
    </div>
  );
}
