// Square descriptions refer to other squares as "29 (adharma)" (EN) or
// "२९ (अधर्म)" (MR). Players don't need the numbers: this strips them and, in
// English, adds the English word after the Sanskrit term:
//   "29 (adharma)"          -> "adharma (unrighteousness)"
//   "3 (krodha)-6 (moha)"   -> "krodha (anger) to moha (delusion)"
//   "(15 (nāga))"           -> "(nāga – fantasy)"
//   "25 (others sparked …)" -> "others sparked …"   (a note, not a term)
// The numbers follow the descriptions' own (classic Leela) board numbering, so
// the English words are keyed by those numbers, matched against the term.

const EN_TERMS = {
  1: ['janma', 'birth'], 2: ['māyā', 'illusion'], 3: ['krodha', 'anger'], 4: ['lobha', 'greed'],
  5: ['bhu-loka', 'physical plane'], 6: ['moha', 'delusion'], 7: ['mada', 'pride'], 8: ['mithyā', 'avarice'],
  9: ['kāma', 'desire'], 10: ['tapah', 'discipline'], 11: ['gandharva', 'entertainment'], 12: ['īrsya', 'envy'],
  13: ['antariksa', 'stuckness'], 14: ['bhuva-loka', 'lower astral plane'], 15: ['nāga', 'fantasy'],
  16: ['mātsarya', 'jealousy'], 17: ['dayā', 'empathy'], 18: ['harsa', 'joy'], 19: ['karma-yoga', 'responsibility'],
  20: ['dāna', 'charity'], 21: ['prāyaścitta', 'atonement'], 22: ['dharma', 'righteousness'],
  23: ['svarga-loka', 'heaven'], 24: ['kusangati', 'bad company'], 25: ['susanga', 'good company'],
  26: ['duhkham', 'sorrow'], 27: ['paramārtha', 'nobility'], 28: ['svadharma', 'own path'],
  29: ['adharma', 'unrighteousness'], 30: ['uttamagati', 'good tendencies'], 31: ['yaksa', 'sanctity'],
  32: ['mahaloka', 'balance'], 33: ['gandha', 'fragrance'], 34: ['rasa', 'taste'], 35: ['nāraka', 'hell'],
  36: ['svaccha', 'clear thinking'], 37: ['jñāna', 'self-knowledge'], 38: ['prāna', 'vital energy'],
  39: ['apāna', 'elimination'], 40: ['vyāna', 'circulation'], 41: ['janaloka', 'wisdom'], 42: ['agni', 'fire'],
  43: ['manusya', 'evolved being'], 44: ['avidyā', 'ignorance'], 45: ['suvidyā', 'direct knowledge'],
  46: ['viveka', 'discernment'], 47: ['sarasvatī', 'neutrality'], 48: ['yamunā', 'solar aspect'],
  49: ['ganga', 'lunar aspect'], 50: ['tapa-loka', 'purification'], 51: ['prthivī', 'earth'],
  52: ['himsā', 'justified hurt'], 53: ['jalam', 'water'], 54: ['bhakti', 'devotion'], 55: ['aham kāra', 'ego'],
  56: ['om', 'OM'], 57: ['vāyu', 'air'], 58: ['tejah', 'radiance'], 59: ['satya-loka', 'truth'],
  60: ['subuddhi', 'clear intellect'], 61: ['durbuddhi', 'clouded thinking'], 62: ['sukha', 'satisfaction'],
  63: ['tamah', 'inertia'], 64: ['prakrti', 'nature'], 65: ['uranta', 'dissolved ego'], 66: ['ānanda', 'bliss'],
  67: ['śiva', 'the destroyer'], 68: ['brahman', 'the Absolute'], 69: ['brahmā', 'the creator'],
  70: ['sattva', 'balance'], 71: ['raja', 'restlessness'], 72: ['tama', 'inertia'],
};

const DEV_DIGITS = '०१२३४५६७८९';
const toInt = (s) => parseInt(s.replace(/[०-९]/g, (d) => DEV_DIGITS.indexOf(d)), 10);

// A square number: 1–2 digits (ASCII or Devanagari), not part of a word like
// "C3"/"सी३". The preceding character is captured and put back (no lookbehind,
// so older iOS Safari can parse it).
const PRE = '(^|[^A-Za-z0-9\\u0900-\\u0965\\u0970-\\u097F])';
const NUM = '([0-9]{1,2}|[०-९]{1,2})';
// Its parenthesised term, allowing one level of nested parentheses inside.
const TERM = '\\(((?:[^()]|\\([^()]*\\))+?)\\)';

const englishFor = (num, term) => {
  const entry = EN_TERMS[num];
  if (!entry) return null;
  const [name, english] = entry;
  return term.toLowerCase().startsWith(name.toLowerCase()) ? english : null;
};

// "C3" / "सी३ (C3)" mean loka row 3: replace with that loka's name.
function lokaNames(html, lokasData) {
  const name = (n) => lokasData.find((l) => l.level === toInt(n))?.name || `C${n}`;
  return html
    .replace(/सी([०-९]) \(C\d\)/g, (_, n) => name(n))
    .replace(/(^|[^A-Za-z0-9])C([1-8])(?![0-9])/g, (_, pre, n) => `${pre}${name(n)}`);
}

// "[1] … [2] … [3] …" -> a numbered list, one point per line. A list ends at a
// " | " section break or a new bold heading ("<b>How to get unstuck?</b>").
const MARKER = /\[([0-9]|[०-९])\]\s*/g;
const LIST_END = / \| |<b>[^<]*\?<\/b>|<b>(?:Danger|Solution|Continue|धोका|उपाय)[^<]*<\/b>/;

function numberedLists(html, lang) {
  let out = '';
  let rest = html;
  for (;;) {
    const first = rest.search(/\[(1|१)\]/);
    if (first < 0) break;
    out += rest.slice(0, first);
    rest = rest.slice(first);
    const items = [];
    let expected = 1;
    for (;;) {
      MARKER.lastIndex = 0;
      const m = MARKER.exec(rest);
      if (!m || m.index !== 0 || toInt(m[1]) !== expected) break;
      rest = rest.slice(m[0].length);
      MARKER.lastIndex = 0;
      const next = MARKER.exec(rest);
      const nextIsItem = next && toInt(next[1]) === expected + 1;
      let end = nextIsItem ? next.index : rest.length;
      const stop = rest.slice(0, end).search(LIST_END);
      const stopped = stop > 0;
      if (stopped) end = stop;
      items.push(rest.slice(0, end).trim());
      rest = rest.slice(end).replace(/^ \| /, ' ');
      expected += 1;
      if (stopped || !nextIsItem) break;
    }
    out += `<ol class="sq-list${lang === 'mr' ? ' sq-list-mr' : ''}">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
  }
  return out + rest;
}

// The descriptions use classic Leela numbering; this board names some squares
// differently. Board square -> description number, matched by name.
const DESCRIPTION_FOR_SQUARE = {
  8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 15, 14: 14, // 13 नागलोक / fantasy, 14 भुवलोक / lower astral
  15: 16, 16: 17, 17: 18,
  18: 20, // दाना / dāna
  20: 25, // सुसंगती / susanga
  25: 31, // यक्ष / yaksa (also square 31)
};
export const descriptionKey = (square) => DESCRIPTION_FOR_SQUARE[square] ?? square;

export function formatSquareDetail(html, t) {
  if (!html) return html;
  return numberedLists(lokaNames(cleanSquareRefs(html, t.code), t.lokasData), t.code)
    // Section headings ("Why here?", "Solution:", "Eg:") start on a new line.
    .replace(/(\S)\s*(<b>[^<]*[?:]\s*<\/b>)/g, '$1<span class="sq-gap"></span>$2')
    // …except at the start of a list item or right after a list.
    .replace(/(<li>|<\/ol>)<span class="sq-gap"><\/span>/g, '$1')
    // "māyā (māyā – illusion)": the term was already written just before.
    .replace(/([^\s()]+) \(\1(?: – ([^()]+))?\)/g, (_, w, eng) => (eng ? `${w} (${eng})` : w));
}

export function cleanSquareRefs(html, lang) {
  if (!html) return html;
  const en = lang === 'en';
  const label = (num, term, nested) => {
    const english = en ? englishFor(toInt(num), term) : null;
    if (!english) return term;
    return nested ? `${term} – ${english}` : `${term} (${english})`;
  };
  return html
    // "(15 (nāga))" — a reference already in parentheses.
    .replace(new RegExp(`\\(${NUM} ${TERM}\\)`, 'g'), (_, n, t) => `(${label(n, t, true)})`)
    // "3 (krodha)-6 (moha)" — a range of squares.
    .replace(new RegExp(`${PRE}${NUM} ${TERM}\\s*-\\s*${NUM} ${TERM}`, 'g'),
      (_, pre, n1, t1, n2, t2) => `${pre}${label(n1, t1)} ${en ? 'to' : 'ते'} ${label(n2, t2)}`)
    // "29 (adharma)".
    .replace(new RegExp(`${PRE}${NUM} ${TERM}`, 'g'), (_, pre, n, t) => `${pre}${label(n, t)}`);
}
