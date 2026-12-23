import { VERSES } from './verses.data.js';
import { labelsFor } from './bible.js';

export const SIZES = [
  { id: 'story', label: 'WhatsApp Status / Story', short: 'Story', ratio: '9:16', w: 1080, h: 1920 },
  { id: 'square', label: 'Instagram Square', short: 'Square', ratio: '1:1', w: 1080, h: 1080 },
  { id: 'portrait', label: 'Instagram Portrait', short: 'Portrait', ratio: '4:5', w: 1080, h: 1350 },
  { id: 'wide', label: 'Facebook / YouTube Thumbnail', short: 'Wide', ratio: '16:9', w: 1920, h: 1080 },
];
export const SIZE_MAP = Object.fromEntries(SIZES.map((s) => [s.id, s]));

export const FONT_OPTIONS = {
  en: [
    'Playfair Display', 'Cinzel', 'Poppins', 'Montserrat', 'Oswald', 'Dancing Script', 'Cormorant Garamond', 'Abril Fatface',
    'Bebas Neue', 'Righteous', 'Caveat', 'Permanent Marker',
    'Lora', 'Merriweather', 'Libre Baskerville', 'DM Serif Display', 'Raleway', 'Lato', 'Josefin Sans',
    'Great Vibes', 'Pacifico', 'Satisfy', 'Lobster', 'Anton', 'Archivo Black',
  ],
  // Telugu fonts only ever draw Telugu letters (see stack() in draw/text.js); the first eleven are the requested set, in order
  te: [
    'Noto Sans Telugu', 'Anek Telugu', 'Mandali', 'Ramabhadra', 'Potti Sreeramulu', 'Gautami', 'Nirmala UI', 'Baloo Tammudu 2',
    'Tiro Telugu', 'NTR', 'Sree Krushnadevaraya',
    'Noto Serif Telugu', 'Hind Guntur', 'Gurajada', 'Peddana', 'Suranna', 'Timmana', 'Ramaraja', 'Tenali Ramakrishna',
    'Dhurjati', 'Gidugu', 'Lakki Reddy', 'Mallanna', 'Ponnala', 'Ravi Prakash', 'Suravaram', 'Sirivennela',
  ],
  hi: ['Noto Serif Devanagari', 'Noto Sans Devanagari', 'Hind', 'Rozha One'],
  heading: [
    'Playfair Display', 'Cinzel', 'Poppins', 'Montserrat', 'Oswald', 'Cormorant Garamond', 'Abril Fatface', 'Bebas Neue', 'Righteous', 'Caveat', 'Permanent Marker',
    'Lora', 'Merriweather', 'Libre Baskerville', 'DM Serif Display', 'Raleway', 'Lato', 'Josefin Sans',
    'Great Vibes', 'Pacifico', 'Satisfy', 'Lobster', 'Anton', 'Archivo Black',
  ],
};

/** Names shown in the font picker when they differ from the font's family name. */
export const FONT_LABELS = { 'Sree Krushnadevaraya': 'Sree Krishnadevaraya' };

export const LANG_META = {
  en: { key: 'en', label: 'English', native: 'English', sample: 'Aa' },
  te: { key: 'te', label: 'Telugu', native: 'తెలుగు', sample: 'అ' },
  hi: { key: 'hi', label: 'Hindi', native: 'हिन्दी', sample: 'अ' },
};

export const FRAMES = [
  { id: 'circle', label: 'Circle' },
  { id: 'arch', label: 'Arch' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'rect', label: 'Square' },
];

export const BG_STYLES = [
  { id: 'template', label: 'Template' },
  { id: 'radial', label: 'Radial' },
  { id: 'linear', label: 'Linear' },
  { id: 'solid', label: 'Solid' },
];

export const LAYOUTS = [
  { id: 'auto', label: 'Auto' },
  { id: 'stack', label: 'Centred' },
  { id: 'side', label: 'Side' },
];

export const GREETING_PRESETS = [
  'Good Morning',
  'శుభోదయం',
  'सुप्रभात',
  'Blessed Sunday',
  'Happy Birthday',
  'జన్మదిన శుభాకాంక్షలు',
  'Merry Christmas',
  'క్రిస్మస్ శుభాకాంక్షలు',
  'Happy New Year',
  'Praise the Lord',
  'ప్రభువును స్తుతించండి',
  'Good Friday',
  "Today's Promise",
  'Daily Promise',
  "Today's God's Word",
  'ఈరోజు దేవుని వాగ్దానం',
  'నేటి వాగ్దానం',
  'आज का वचन',
];

export const DATE_PRESETS = ['Sunday Service', 'Special Meeting', 'Fasting Prayer', 'Youth Camp', 'Revival Meetings'];

export function todayISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const john316 = VERSES.find((v) => v.id === 'John 3:16');

/** First-load design: John 3:16 in English + Telugu on the Golden Dawn template. */
export function makeDefaultConfig() {
  return {
    sizeId: 'story',
    templateId: 'mn-paddy',
    layoutMode: 'auto',
    bgStyle: 'template',
    ornaments: true,
    motifs: true,
    colors: { bg1: null, bg2: null, accent: null, text: null },
    fonts: { en: null, te: null, hi: null, heading: null },
    verseScale: 1,
    shine: 0.8, // sparkle / bloom / gloss layers, 0..1
    vivid: 0.7, // colour boost for the template's own colours, 0..1
    adjust: {}, // moved / resized items: { '<W>x<H>': { key: { dx, dy, s } } }

    reference: 'John 3:16',
    langs: { en: true, te: true, hi: false },
    texts: { en: john316.en, te: john316.te, hi: john316.hi },
    labels: labelsFor(john316),
    showRef: true,

    showPhoto: true,
    frame: null, // null = the template's own default
    goldBorder: true,
    photoAdj: { zoom: 1, x: 0, y: 0 },
    showName: true,
    name: 'Ps. Samuel Raj',
    showRole: true,
    role: 'Senior Pastor',

    showChurch: true,
    church: 'Grace Gospel Church, Hyderabad',
    showDate: true,
    dateMode: 'picker',
    date: todayISO(),
    dateFormat: 'short',
    dateText: 'Sunday Service',
    showGreeting: true,
    greeting: 'Good Morning',

    // poster-style extras
    emphasis: true, // auto-highlight a key word (or use *stars* around words yourself)
    showArt: true,
    artAdj: { zoom: 1, x: 0, y: 0 },
    artDim: 0,
    showLogo: true,
    showContact: true,
    contact: '+91 98765 43210 · @gracegospel',
    showSocial: true,
  };
}

/** Keys that make up a reusable "design" (saved as My Templates). Photo, verse and name are not saved. */
export const DESIGN_KEYS = [
  'sizeId', 'templateId', 'layoutMode', 'bgStyle', 'ornaments', 'motifs', 'colors', 'fonts', 'verseScale', 'adjust',
  'langs', 'showRef', 'showPhoto', 'frame', 'goldBorder', 'showName', 'showRole',
  'showChurch', 'church', 'showDate', 'dateMode', 'dateFormat', 'showGreeting', 'greeting',
  'emphasis', 'shine', 'vivid', 'showArt', 'artDim', 'showLogo', 'showContact', 'contact', 'showSocial',
];

export function pickDesign(cfg) {
  const out = {};
  DESIGN_KEYS.forEach((k) => {
    out[k] = JSON.parse(JSON.stringify(cfg[k] ?? null));
  });
  return out;
}

/** Merge a possibly-partial / older config onto the defaults (never throws on bad data). */
export function mergeConfig(base, over) {
  const out = { ...base };
  if (!over || typeof over !== 'object') return out;
  Object.keys(base).forEach((k) => {
    if (!(k in over)) return;
    const b = base[k];
    const o = over[k];
    if (k === 'adjust') out[k] = o && typeof o === 'object' ? o : {}; // never blend two layouts
    else if (b && typeof b === 'object' && !Array.isArray(b)) {
      out[k] = { ...b, ...(o && typeof o === 'object' ? o : {}) };
    } else if (o !== undefined) out[k] = o;
  });
  return out;
}
