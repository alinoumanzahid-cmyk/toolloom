const TABLE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.',
};
const REVERSE = Object.fromEntries(Object.entries(TABLE).map(([k, v]) => [v, k]));

export type MorseOut = { text: string; unknown: string[] };

export function toMorse(input: string): MorseOut {
  const unknown: string[] = [];
  const words = input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().split(/\s+/).filter(Boolean);
  const text = words.map((w) => [...w].map((ch) => {
    if (TABLE[ch]) return TABLE[ch];
    if (!unknown.includes(ch)) unknown.push(ch);
    return null;
  }).filter((x): x is string => x !== null).join(' ')).filter(Boolean).join(' / ');
  return { text, unknown };
}

export type MorseIn = { ok: true; text: string } | { ok: false; error: string };

/** Reads Morse written with dots and dashes. Letters are separated by spaces and words by / or two or more spaces. */
export function fromMorse(code: string): MorseIn {
  const clean = code.replace(/[·•]/g, '.').replace(/[–—−_]/g, '-').trim();
  if (!clean) return { ok: true, text: '' };
  const words = clean.split(/\s*\/\s*|\s{2,}|\n+/).filter(Boolean);
  const out: string[] = [];
  for (const w of words) {
    let word = '';
    for (const sym of w.split(/\s+/).filter(Boolean)) {
      if (!/^[.-]+$/.test(sym)) return { ok: false, error: `"${sym}" is not Morse code. Use dots, dashes, spaces and /.` };
      if (!REVERSE[sym]) return { ok: false, error: `"${sym}" is not a known Morse letter.` };
      word += REVERSE[sym];
    }
    out.push(word);
  }
  return { ok: true, text: out.join(' ') };
}

export type Beep = { on: boolean; ms: number };

/** The on and off times for playing Morse. One unit is 1200 / words-per-minute milliseconds. */
export function morseTimings(morse: string, wpm: number): Beep[] {
  const unit = 1200 / wpm;
  const out: Beep[] = [];
  const gap = (u: number) => { if (out.length && !out[out.length - 1].on) out[out.length - 1].ms += u * unit; else if (out.length) out.push({ on: false, ms: u * unit }); };
  for (const word of morse.split('/').map((w) => w.trim()).filter(Boolean)) {
    if (out.length) gap(7);
    word.split(/\s+/).forEach((letter, li) => {
      if (li) gap(3);
      [...letter].forEach((s, si) => { if (si) gap(1); out.push({ on: true, ms: (s === '.' ? 1 : 3) * unit }); });
    });
  }
  return out;
}
