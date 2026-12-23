// Verse reference parsing + lookup.
//
// Lookup order:
//   1. built-in curated library (English KJV + Telugu + Hindi, instant and offline)
//   2. optional online sources (see VERSE_SOURCES) - English via bible-api.com by default
//   3. graceful failure: the caller keeps the current text so the user can type it manually
//
// To plug in your own Telugu / Hindi API, push a source onto VERSE_SOURCES:
//   VERSE_SOURCES.push({ id: 'mine', fetch: async (ref, { signal }) => ({ te: '...', hi: '...' }) });

import { VERSES, BOOK_NAMES } from './verses.data.js';

const BOOKS = [
  ['Genesis', 'gen', 'ge', 'gn'], ['Exodus', 'exo', 'ex', 'exod'], ['Leviticus', 'lev', 'le', 'lv'],
  ['Numbers', 'num', 'nu', 'nm', 'nb'], ['Deuteronomy', 'deut', 'dt', 'de'], ['Joshua', 'josh', 'jos', 'jsh'],
  ['Judges', 'judg', 'jdg', 'jg'], ['Ruth', 'rut', 'ru'], ['1 Samuel', '1sam', '1sa', '1s'], ['2 Samuel', '2sam', '2sa', '2s'],
  ['1 Kings', '1kgs', '1ki', '1k'], ['2 Kings', '2kgs', '2ki', '2k'], ['1 Chronicles', '1chr', '1ch'], ['2 Chronicles', '2chr', '2ch'],
  ['Ezra', 'ezr'], ['Nehemiah', 'neh', 'ne'], ['Esther', 'est', 'esth'], ['Job', 'jb'],
  ['Psalm', 'psalms', 'ps', 'psa', 'pslm', 'psm'], ['Proverbs', 'prov', 'pro', 'prv', 'pr'], ['Ecclesiastes', 'eccl', 'ecc', 'eccles'],
  ['Song of Solomon', 'song', 'sos', 'songofsongs', 'songofsolomon', 'sng'], ['Isaiah', 'isa', 'is'], ['Jeremiah', 'jer', 'je'],
  ['Lamentations', 'lam', 'la'], ['Ezekiel', 'ezek', 'eze', 'ezk'], ['Daniel', 'dan', 'da', 'dn'], ['Hosea', 'hos', 'ho'],
  ['Joel', 'joe', 'jl'], ['Amos', 'amo', 'am'], ['Obadiah', 'obad', 'oba', 'ob'], ['Jonah', 'jon', 'jnh'], ['Micah', 'mic', 'mi'],
  ['Nahum', 'nah', 'na'], ['Habakkuk', 'hab'], ['Zephaniah', 'zeph', 'zep'], ['Haggai', 'hag'], ['Zechariah', 'zech', 'zec'],
  ['Malachi', 'mal'], ['Matthew', 'matt', 'mat', 'mt'], ['Mark', 'mrk', 'mar', 'mk'], ['Luke', 'luk', 'lk'], ['John', 'joh', 'jhn', 'jn'],
  ['Acts', 'act', 'ac'], ['Romans', 'rom', 'ro', 'rm'], ['1 Corinthians', '1cor', '1co'], ['2 Corinthians', '2cor', '2co'],
  ['Galatians', 'gal', 'ga'], ['Ephesians', 'eph', 'ep'], ['Philippians', 'phil', 'php', 'pp'], ['Colossians', 'col'],
  ['1 Thessalonians', '1thess', '1th'], ['2 Thessalonians', '2thess', '2th'], ['1 Timothy', '1tim', '1ti'], ['2 Timothy', '2tim', '2ti'],
  ['Titus', 'tit'], ['Philemon', 'philem', 'phm'], ['Hebrews', 'heb'], ['James', 'jas', 'jm'], ['1 Peter', '1pet', '1pe', '1pt'],
  ['2 Peter', '2pet', '2pe', '2pt'], ['1 John', '1jn', '1jo', '1joh'], ['2 John', '2jn', '2jo'], ['3 John', '3jn', '3jo'],
  ['Jude', 'jud'], ['Revelation', 'rev', 're', 'rv', 'revelations'],
];

const squash = (s) => s.toLowerCase().replace(/[\s.]+/g, '');
const ALIAS = new Map();
BOOKS.forEach(([name, ...aliases]) => {
  ALIAS.set(squash(name), name);
  aliases.forEach((a) => ALIAS.set(squash(a), name));
});
Object.entries(BOOK_NAMES).forEach(([name, v]) => {
  ['te', 'hi'].forEach((l) => ALIAS.set(squash(v[l]), name));
});

export function parseReference(input) {
  const s = String(input || '').trim().replace(/[–—]/g, '-').replace(/\s+/g, ' ');
  const m = s.match(/^((?:[1-3]\s*)?[\p{L}\p{M}][\p{L}\p{M}. ]*?)\s*(\d{1,3})\s*[:.]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/u);
  if (!m) return null;
  const book = ALIAS.get(squash(m[1]));
  if (!book) return null;
  const verse = m[4] && +m[4] > +m[3] ? `${m[3]}-${m[4]}` : m[3];
  return { book, chapter: +m[2], verse, id: `${book} ${m[2]}:${verse}` };
}

export function labelFor(book, chapter, verse, lang) {
  if (lang === 'en') return `${book} ${chapter}:${verse}`;
  const n = BOOK_NAMES[book]?.[lang];
  return n ? `${n} ${chapter}:${verse}` : '';
}

export function labelsFor(v) {
  return {
    en: labelFor(v.book, v.chapter, v.verse, 'en'),
    te: labelFor(v.book, v.chapter, v.verse, 'te'),
    hi: labelFor(v.book, v.chapter, v.verse, 'hi'),
  };
}

export const VERSE_SOURCES = [
  {
    id: 'bible-api.com (English, KJV)',
    async fetch(ref, { signal }) {
      const url = `https://bible-api.com/${encodeURIComponent(ref.id)}?translation=kjv`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = String(data.text || '').replace(/\s+/g, ' ').trim();
      if (!text) throw new Error('empty');
      return { en: text };
    },
  },
];

async function withTimeout(ms, fn) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fn({ signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

/**
 * @returns {Promise<{ok:true, source:'builtin'|'online', ref, texts, labels, missing:string[]} |
 *                   {ok:false, reason:'parse'|'notfound', ref?}>}
 */
export async function lookupVerse(input) {
  const ref = parseReference(input);
  if (!ref) return { ok: false, reason: 'parse' };

  const hit = VERSES.find((v) => v.id.toLowerCase() === ref.id.toLowerCase());
  if (hit) {
    return {
      ok: true,
      source: 'builtin',
      ref: { ...ref, id: hit.id },
      texts: { en: hit.en, te: hit.te, hi: hit.hi },
      labels: labelsFor(hit),
      missing: [],
    };
  }

  const texts = {};
  await Promise.all(
    VERSE_SOURCES.map(async (src) => {
      try {
        const got = await withTimeout(7000, (o) => src.fetch(ref, o));
        Object.entries(got || {}).forEach(([l, t]) => {
          if (t && !texts[l]) texts[l] = t;
        });
      } catch {
        /* offline / blocked / not found: fall through to manual editing */
      }
    }),
  );
  if (!Object.keys(texts).length) return { ok: false, reason: 'notfound', ref };
  const labels = {
    en: labelFor(ref.book, ref.chapter, ref.verse, 'en'),
    te: labelFor(ref.book, ref.chapter, ref.verse, 'te'),
    hi: labelFor(ref.book, ref.chapter, ref.verse, 'hi'),
  };
  return {
    ok: true,
    source: 'online',
    ref,
    texts: { en: texts.en || '', te: texts.te || '', hi: texts.hi || '' },
    labels,
    missing: ['en', 'te', 'hi'].filter((l) => !texts[l]),
  };
}
