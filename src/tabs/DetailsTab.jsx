import { Section, Switch, Chip, Segmented, Field, TextInput } from '../components/ui.jsx';
import PicturePicker from '../components/PicturePicker.jsx';
import { GREETING_PRESETS, DATE_PRESETS } from '../lib/constants.js';
import { formatDate } from '../lib/draw/render.js';

export default function DetailsTab({ cfg, update, logo, onPickLogo, onRemoveLogo }) {
  return (
    <div className="space-y-6 p-4">
      <Section title="Greeting / tag line" hint="The line at the top of the poster - on poster styles it becomes a tag such as “Today’s Promise”.">
        <Switch checked={cfg.showGreeting} onChange={(v) => update({ showGreeting: v })} label="Show greeting / tag line" />
        {cfg.showGreeting && (
          <>
            <Field label="Greeting text">
              <TextInput indic value={cfg.greeting} onChange={(e) => update({ greeting: e.target.value })} placeholder="Good Morning" maxLength={50} />
            </Field>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {GREETING_PRESETS.map((g) => (
                <Chip key={g} active={cfg.greeting === g} onClick={() => update({ greeting: g })} className={/[^\u0000-ɏ]/.test(g) ? 'indic' : ''}>
                  {g}
                </Chip>
              ))}
            </div>
          </>
        )}
      </Section>

      <Section title="Church">
        <Switch checked={cfg.showChurch} onChange={(v) => update({ showChurch: v })} label="Show church name" />
        {cfg.showChurch && (
          <Field label="Church name">
            <TextInput indic value={cfg.church} onChange={(e) => update({ church: e.target.value })} placeholder="Grace Gospel Church, Hyderabad" maxLength={80} />
          </Field>
        )}
      </Section>

      <Section title="Contact & social" hint="Phone, website or handle - shown in the footer of poster styles.">
        <Switch checked={cfg.showContact} onChange={(v) => update({ showContact: v })} label="Show contact line" />
        {cfg.showContact && (
          <>
            <Field label="Phone / website / handle">
              <TextInput value={cfg.contact} onChange={(e) => update({ contact: e.target.value })} placeholder="+91 98765 43210 · @gracegospel" maxLength={70} />
            </Field>
            <Switch checked={cfg.showSocial} onChange={(v) => update({ showSocial: v })} label="Show YouTube · Facebook · Instagram icons" />
          </>
        )}
      </Section>

      <Section title="Church logo" hint="Optional. Placed in a corner of poster styles.">
        <Switch checked={cfg.showLogo} onChange={(v) => update({ showLogo: v })} label="Show logo" />
        {cfg.showLogo && <PicturePicker image={logo} onPick={onPickLogo} onRemove={onRemoveLogo} chooseLabel="Choose logo" removeLabel="Remove logo" round ariaLabel="Choose a church logo from your gallery" />}
      </Section>

      <Section title="Date">
        <Switch checked={cfg.showDate} onChange={(v) => update({ showDate: v })} label="Show date" sub={cfg.showDate ? `Shows: ${formatDate(cfg) || '—'}` : undefined} />
        {cfg.showDate && (
          <>
            <Segmented
              value={cfg.dateMode}
              onChange={(v) => update({ dateMode: v })}
              options={[
                { id: 'picker', label: 'Pick a date' },
                { id: 'custom', label: 'Custom text' },
              ]}
            />
            {cfg.dateMode === 'picker' ? (
              <>
                <Field label="Date">
                  <TextInput type="date" value={cfg.date} onChange={(e) => update({ date: e.target.value })} />
                </Field>
                <Segmented
                  value={cfg.dateFormat}
                  onChange={(v) => update({ dateFormat: v })}
                  options={[
                    { id: 'short', label: '23 Dec 2026' },
                    { id: 'long', label: '23 December' },
                    { id: 'weekday', label: 'Wed, 23 Dec' },
                  ]}
                />
              </>
            ) : (
              <>
                <Field label="Custom text">
                  <TextInput indic value={cfg.dateText} onChange={(e) => update({ dateText: e.target.value })} placeholder="Sunday Service" maxLength={60} />
                </Field>
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                  {DATE_PRESETS.map((d) => (
                    <Chip key={d} active={cfg.dateText === d} onClick={() => update({ dateText: d })}>
                      {d}
                    </Chip>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Section>
    </div>
  );
}
