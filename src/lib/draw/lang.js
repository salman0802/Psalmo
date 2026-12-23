// Language constants and date formatting shared by the classic renderer and the poster renderer.

export const LANGS = ['en', 'te', 'hi'];

/** Relative size / line-height per script so English, Telugu and Hindi look equally weighty. */
export const LANG_STYLE = {
  en: { scale: 1, lh: 1.34 },
  te: { scale: 0.86, lh: 1.62 },
  hi: { scale: 0.9, lh: 1.52 },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MONTHS_TE = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'];
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

export function formatDate(cfg) {
  if (cfg.dateMode === 'custom') return (cfg.dateText || '').trim();
  if (!cfg.date) return '';
  const [y, m, d] = String(cfg.date).split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return '';
  if (cfg.dateFormat === 'long') return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
  if (cfg.dateFormat === 'weekday') return `${DAYS[dt.getDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/**
 * The date split into parts for badges: { day, mon, year, text } - or { custom: true, text } when the
 * user typed their own date text. The month follows the poster's main language.
 */
export function formatDateParts(cfg, lang = 'en') {
  if (cfg.dateMode === 'custom') {
    const t = (cfg.dateText || '').trim();
    return t ? { custom: true, text: t } : null;
  }
  if (!cfg.date) return null;
  const [y, m, d] = String(cfg.date).split('-').map(Number);
  if (!y || !m || !d) return null;
  const mon = lang === 'te' ? MONTHS_TE[m - 1] : lang === 'hi' ? MONTHS_HI[m - 1] : MONTHS[m - 1].toUpperCase();
  return { day: String(d), mon, year: String(y), text: `${d} ${mon} ${y}` };
}
