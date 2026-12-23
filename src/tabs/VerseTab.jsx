import { useState } from 'react';
import { Search, Loader2, CircleCheck, CircleAlert, Info, Undo2 } from 'lucide-react';
import { VERSES } from '../lib/verses.data.js';
import { lookupVerse } from '../lib/bible.js';
import { LANG_META } from '../lib/constants.js';
import { Section, Btn, Chip, CheckRow, Switch, TextInput, TextArea, Field, cx } from '../components/ui.jsx';

const ORDER = ['en', 'te', 'hi'];
const NATIVE_FONT = { en: '', te: 'indic', hi: 'indic' };

export default function VerseTab({ cfg, update }) {
  const [status, setStatus] = useState(null); // {kind, msg}
  const [busy, setBusy] = useState(false);

  async function fetchVerse(input) {
    const q = (input ?? cfg.reference).trim();
    if (!q) return;
    setBusy(true);
    setStatus(null);
    const res = await lookupVerse(q);
    setBusy(false);
    if (!res.ok) {
      setStatus(
        res.reason === 'parse'
          ? { kind: 'error', msg: 'Try a reference like "John 3:16", "Psalm 23:1" or "Philippians 4:13".' }
          : { kind: 'error', msg: `"${res.ref.id}" isn't in the built-in library and couldn't be fetched online. You can type or paste the verse below.` },
      );
      return;
    }
    update((c) => ({
      reference: res.ref.id,
      texts: { ...c.texts, ...res.texts },
      labels: { ...c.labels, ...res.labels },
      langs: res.source === 'online' && !c.langs.en && !res.missing.includes('en') ? { ...c.langs, en: true } : c.langs,
    }));
    if (res.source === 'builtin') {
      setStatus({ kind: 'ok', msg: `${res.ref.id} loaded from the built-in library (English, Telugu, Hindi).` });
    } else if (res.missing.length) {
      const names = res.missing.map((l) => LANG_META[l].label).join(' & ');
      setStatus({ kind: 'warn', msg: `Fetched ${res.ref.id} in English. ${names} text isn't available offline for this verse - type or paste it below.` });
    } else {
      setStatus({ kind: 'ok', msg: `Fetched ${res.ref.id} online.` });
    }
  }

  function toggleLang(l, on) {
    const next = { ...cfg.langs, [l]: on };
    if (!ORDER.some((k) => next[k])) return; // always keep at least one language
    update({ langs: next });
  }

  const onlyOne = ORDER.filter((l) => cfg.langs[l]).length === 1;

  return (
    <div className="space-y-6 p-4">
      <Section title="Find a verse">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            fetchVerse();
          }}
        >
          <TextInput
            value={cfg.reference}
            onChange={(e) => update({ reference: e.target.value })}
            placeholder="e.g. John 3:16"
            aria-label="Verse reference"
            enterKeyHint="search"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
          />
          <Btn type="submit" icon={busy ? Loader2 : Search} className="shrink-0" disabled={busy}>
            {busy ? 'Fetching' : 'Fetch Verse'}
          </Btn>
        </form>
        {status && (
          <div
            role="status"
            className={cx(
              'flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed',
              status.kind === 'ok' && 'bg-emerald-500/10 text-emerald-200',
              status.kind === 'warn' && 'bg-amber-500/10 text-amber-200',
              status.kind === 'error' && 'bg-red-500/10 text-red-200',
            )}
          >
            {status.kind === 'ok' ? <CircleCheck size={16} className="mt-px shrink-0" /> : status.kind === 'warn' ? <Info size={16} className="mt-px shrink-0" /> : <CircleAlert size={16} className="mt-px shrink-0" />}
            <span>{status.msg}</span>
          </div>
        )}
        <div>
          <div className="mb-1.5 text-xs font-medium text-mute">Popular verses · {VERSES.length} built in (works offline)</div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {VERSES.map((v) => (
              <Chip
                key={v.id}
                active={cfg.reference === v.id}
                onClick={() => {
                  update({ reference: v.id });
                  fetchVerse(v.id);
                }}
              >
                {v.id}
              </Chip>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Languages" hint="Show one, two or all three. They stack neatly on the poster.">
        <div className="space-y-2">
          {ORDER.map((l) => (
            <CheckRow
              key={l}
              checked={cfg.langs[l]}
              onChange={(on) => toggleLang(l, on)}
              label={LANG_META[l].label}
              native={LANG_META[l].native}
              fontClass={NATIVE_FONT[l]}
              disabled={onlyOne && cfg.langs[l]}
            />
          ))}
        </div>
      </Section>

      <Section title="Verse text" hint="Edit freely. Line breaks are kept on the poster.">
        <div className="space-y-4">
          {ORDER.filter((l) => cfg.langs[l]).map((l) => (
            <div key={l} className="space-y-2">
              <Field label={`${LANG_META[l].label} (${LANG_META[l].native})`}>
                <TextArea
                  indic={l !== 'en'}
                  lang={l}
                  value={cfg.texts[l]}
                  onChange={(e) => update((c) => ({ texts: { ...c.texts, [l]: e.target.value } }))}
                  placeholder={l === 'en' ? 'Type or paste the verse in English…' : l === 'te' ? 'వచనాన్ని ఇక్కడ టైప్ చేయండి…' : 'यहाँ वचन लिखें…'}
                  rows={4}
                />
              </Field>
              <Field label={`Reference label (${LANG_META[l].label})`}>
                <TextInput
                  indic={l !== 'en'}
                  lang={l}
                  value={cfg.labels[l]}
                  onChange={(e) => update((c) => ({ labels: { ...c.labels, [l]: e.target.value } }))}
                  placeholder={l === 'en' ? 'John 3:16' : l === 'te' ? 'యోహాను 3:16' : 'यूहन्ना 3:16'}
                />
              </Field>
            </div>
          ))}
        </div>
        <Btn
          variant="ghost"
          icon={Undo2}
          className="w-full"
          onClick={() => fetchVerse(cfg.reference)}
          title="Reload the original text for this reference"
        >
          Restore original text for “{cfg.reference || 'reference'}”
        </Btn>
      </Section>

      <Switch checked={cfg.showRef} onChange={(v) => update({ showRef: v })} label="Show verse reference" sub="e.g. John 3:16 · యోహాను 3:16" />
      <Switch checked={cfg.emphasis} onChange={(v) => update({ emphasis: v })} label="Highlight a key word" sub="Poster styles colour one word for impact. Choose your own by wrapping words in *stars*." />
    </div>
  );
}
