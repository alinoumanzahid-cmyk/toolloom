// Fancy text uses real Unicode letters from other blocks (maths alphabets, circled letters and so on). They are not fonts.
const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO = 'abcdefghijklmnopqrstuvwxyz';
const cp = (n: number) => String.fromCodePoint(n);

/** A maths-alphabet style: where capitals, small letters and digits start, plus letters Unicode placed elsewhere. */
function maths(upper: number, lower: number, digit: number | null, holes: Record<string, string> = {}) {
  return (ch: string): string => {
    if (holes[ch]) return holes[ch];
    const u = UP.indexOf(ch), l = LO.indexOf(ch), d = '0123456789'.indexOf(ch);
    if (u >= 0) return cp(upper + u);
    if (l >= 0) return cp(lower + l);
    if (d >= 0 && digit !== null) return cp(digit + d);
    return ch;
  };
}
const combine = (mark: string) => (ch: string) => (/\s/.test(ch) ? ch : ch + mark);

const CIRCLED_D = ['⓪', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
const SMALL_CAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';
const FLIP = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ', '8': '8', '9': '6', '0': '0', '.': '˙', ',': "'", '?': '¿', '!': '¡', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '&': '⅋', _: '‾' } as Record<string, string>;

type Style = { key: string; label: string; map: (ch: string) => string; reverse?: boolean };

export const STYLES: Style[] = [
  { key: 'bold', label: 'Bold', map: maths(0x1d400, 0x1d41a, 0x1d7ce) },
  { key: 'italic', label: 'Italic', map: maths(0x1d434, 0x1d44e, null, { h: 'ℎ' }) },
  { key: 'bold-italic', label: 'Bold italic', map: maths(0x1d468, 0x1d482, null) },
  { key: 'script', label: 'Script', map: maths(0x1d49c, 0x1d4b6, null, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }) },
  { key: 'bold-script', label: 'Bold script', map: maths(0x1d4d0, 0x1d4ea, null) },
  { key: 'fraktur', label: 'Fraktur', map: maths(0x1d504, 0x1d51e, null, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }) },
  { key: 'bold-fraktur', label: 'Bold fraktur', map: maths(0x1d56c, 0x1d586, null) },
  { key: 'double-struck', label: 'Double-struck', map: maths(0x1d538, 0x1d552, 0x1d7d8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }) },
  { key: 'sans', label: 'Sans-serif', map: maths(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { key: 'sans-bold', label: 'Sans-serif bold', map: maths(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { key: 'sans-italic', label: 'Sans-serif italic', map: maths(0x1d608, 0x1d622, null) },
  { key: 'monospace', label: 'Monospace', map: maths(0x1d670, 0x1d68a, 0x1d7f6) },
  { key: 'circled', label: 'Circled', map: (ch) => { const u = UP.indexOf(ch), l = LO.indexOf(ch), d = '0123456789'.indexOf(ch); return u >= 0 ? cp(0x24b6 + u) : l >= 0 ? cp(0x24d0 + l) : d >= 0 ? CIRCLED_D[d] : ch; } },
  { key: 'squared', label: 'Squared', map: (ch) => { const i = UP.indexOf(ch.toUpperCase()); return i >= 0 ? cp(0x1f130 + i) : ch; } },
  { key: 'small-caps', label: 'Small caps', map: (ch) => { const i = LO.indexOf(ch.toLowerCase()); return i >= 0 ? [...SMALL_CAPS][i] : ch; } },
  { key: 'upside-down', label: 'Upside down', map: (ch) => FLIP[ch.toLowerCase()] ?? ch, reverse: true },
  { key: 'strike', label: 'Strikethrough', map: combine('\u0336') },
  { key: 'underline', label: 'Underline', map: combine('\u0332') },
  { key: 'wide', label: 'Wide', map: (ch) => (ch === ' ' ? '\u3000' : ch >= '!' && ch <= '~' ? cp(ch.charCodeAt(0) + 0xfee0) : ch) },
];

export function fancy(text: string, key: string): string {
  const s = STYLES.find((x) => x.key === key);
  if (!s) return text;
  const chars = [...text];
  return (s.reverse ? chars.reverse() : chars).map(s.map).join('');
}
