const lines = (t: string) => t.replace(/\r\n?/g, '\n').split('\n');

// ---------- Remove duplicate lines ----------
export type DedupeOptions = { caseSensitive: boolean; trim: boolean; removeEmpty: boolean };
export type DedupeResult = { text: string; removed: number; kept: number };

/** Keeps the first copy of every line. Comparison can ignore case and surrounding spaces; the kept line is left as typed. */
export function removeDuplicateLines(text: string, o: DedupeOptions): DedupeResult {
  const seen = new Set<string>();
  const out: string[] = [];
  let removed = 0;
  for (const line of lines(text)) {
    if (o.removeEmpty && line.trim() === '') { removed++; continue; }
    let key = o.trim ? line.trim() : line;
    if (!o.caseSensitive) key = key.toLowerCase();
    if (seen.has(key)) { removed++; continue; }
    seen.add(key);
    out.push(line);
  }
  return { text: out.join('\n'), removed, kept: out.length };
}

// ---------- Remove extra spaces ----------
export type SpaceOptions = { collapse: boolean; trimLines: boolean; limitBlankLines: boolean; fixSpecialSpaces: boolean };
export type SpaceResult = { text: string; removedChars: number };

/** Special spaces (no-break, thin, zero width and so on) become normal spaces or disappear. */
const SPECIAL_SPACES = /[   -   　]/g;
const ZERO_WIDTH = /[​-‍⁠﻿]/g;

export function removeExtraSpaces(text: string, o: SpaceOptions): SpaceResult {
  let t = text.replace(/\r\n?/g, '\n');
  if (o.fixSpecialSpaces) t = t.replace(SPECIAL_SPACES, ' ').replace(ZERO_WIDTH, '');
  let ls = t.split('\n');
  if (o.collapse) ls = ls.map((l) => l.replace(/[ \t]{2,}/g, ' '));
  if (o.trimLines) ls = ls.map((l) => l.replace(/^[ \t]+|[ \t]+$/g, ''));
  if (o.limitBlankLines) {
    const kept: string[] = [];
    for (const l of ls) if (!(l.trim() === '' && kept.length > 0 && kept[kept.length - 1].trim() === '')) kept.push(l);
    ls = kept;
  }
  const out = ls.join('\n');
  return { text: out, removedChars: Math.max(0, text.length - out.length) };
}

// ---------- Reverse text ----------
export type ReverseMode = 'characters' | 'words' | 'letters' | 'lines';

/** Splits into what a person sees as single characters (so accents and emoji stay in one piece). */
export function graphemes(s: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  }
  return [...s];
}
const reverseChars = (s: string) => graphemes(s).reverse().join('');

export function reverseText(text: string, mode: ReverseMode): string {
  const t = text.replace(/\r\n?/g, '\n');
  if (mode === 'characters') return reverseChars(t);
  if (mode === 'lines') return t.split('\n').reverse().join('\n');
  if (mode === 'words') return t.split('\n').map((l) => (l.trim() === '' ? '' : l.trim().split(/\s+/).reverse().join(' '))).join('\n');
  return t.split('\n').map((l) => l.split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : reverseChars(w))).join('')).join('\n');
}

// ---------- Sort text ----------
export type SortBy = 'alpha' | 'natural' | 'number' | 'length' | 'random';
export type SortOptions = { by: SortBy; descending: boolean; caseSensitive: boolean; removeEmpty: boolean };

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const asNumber = (l: string): number | null => { const s = l.trim().replace(/,/g, ''); return NUMBER.test(s) ? Number(s) : null; };

/** Splits into text and number chunks: "item10" becomes ["item", 10]. */
const chunks = (s: string): (string | number)[] => s.split(/(\d+)/).filter((x) => x !== '').map((x) => (/^\d+$/.test(x) ? Number(x) : x));
function naturalCompare(a: string, b: string): number {
  const ca = chunks(a), cb = chunks(b);
  for (let i = 0; i < Math.min(ca.length, cb.length); i++) {
    const x = ca[i], y = cb[i];
    if (x === y) continue;
    if (typeof x === 'number' && typeof y === 'number') return x < y ? -1 : 1;
    if (typeof x === 'number') return -1;
    if (typeof y === 'number') return 1;
    return x < y ? -1 : 1;
  }
  return ca.length - cb.length;
}

function randomInt(n: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % n;
}

/** Sorts lines by character code (not by language rules), keeping equal lines in their original order. */
export function sortLines(text: string, o: SortOptions): string {
  let ls = lines(text);
  if (o.removeEmpty) ls = ls.filter((l) => l.trim() !== '');
  if (o.by === 'random') {
    for (let i = ls.length - 1; i > 0; i--) { const j = randomInt(i + 1); [ls[i], ls[j]] = [ls[j], ls[i]]; }
    return ls.join('\n');
  }
  const key = (l: string) => (o.caseSensitive ? l : l.toLowerCase());
  const items = ls.map((l, i) => ({ l, i, n: asNumber(l) }));
  const dir = o.descending ? -1 : 1;
  items.sort((a, b) => {
    let c = 0;
    if (o.by === 'number') {
      if (a.n === null && b.n === null) return a.i - b.i; // not numbers: stay at the end, in order
      if (a.n === null) return 1;
      if (b.n === null) return -1;
      c = a.n === b.n ? 0 : a.n < b.n ? -1 : 1;
    } else if (o.by === 'length') c = a.l.length - b.l.length;
    else if (o.by === 'natural') c = naturalCompare(key(a.l), key(b.l));
    else { const x = key(a.l), y = key(b.l); c = x === y ? 0 : x < y ? -1 : 1; }
    return c !== 0 ? c * dir : a.i - b.i;
  });
  return items.map((x) => x.l).join('\n');
}

// ---------- Find and replace ----------
export type FindOptions = { matchCase: boolean; wholeWord: boolean; regex: boolean };
export type FindResult = { ok: true; text: string; count: number } | { ok: false; error: string };
export const MAX_FIND_CHARS = 2_000_000;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function findAndReplace(text: string, find: string, replace: string, o: FindOptions): FindResult {
  if (find === '') return { ok: true, text, count: 0 };
  if (text.length > MAX_FIND_CHARS) return { ok: false, error: 'The text is too long. Use 2 million characters or fewer.' };
  let re: RegExp;
  try {
    let src = o.regex ? find : escapeRe(find);
    if (o.wholeWord) src = `\\b(?:${src})\\b`;
    re = new RegExp(src, o.matchCase ? 'gu' : 'giu');
  } catch {
    return { ok: false, error: 'This is not a valid regular expression.' };
  }
  let count = 0;
  const out = text.replace(re, (...args) => {
    count++;
    const m = args[0] as string;
    if (!o.regex) return replace;
    // Support $1, $&, $$ the same way String.replace does.
    const groups = args.slice(1, args.findIndex((x) => typeof x === 'number'));
    return replace.replace(/\$(\$|&|\d{1,2})/g, (_s, g: string) => (g === '$' ? '$' : g === '&' ? m : groups[Number(g) - 1] ?? ''));
  });
  return { ok: true, text: out, count };
}

// ---------- Lorem ipsum ----------
const WORDS = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ' +
  'enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit ' +
  'voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum').split(' ');
export const LOREM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

/** Small seeded random number generator (mulberry32), so the same seed always gives the same text. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';
export const LOREM_MAX: Record<LoremUnit, number> = { paragraphs: 100, sentences: 500, words: 5000 };

export function generateLorem(unit: LoremUnit, count: number, startWithLorem: boolean, seed: number): string {
  const rnd = seededRandom(seed);
  const word = () => WORDS[Math.floor(rnd() * WORDS.length)];
  const sentence = (): string => {
    const n = 6 + Math.floor(rnd() * 9);
    const w = Array.from({ length: n }, word);
    if (n >= 9) w[Math.floor(n / 2)] += ',';
    const s = w.join(' ');
    return s[0].toUpperCase() + s.slice(1) + '.';
  };
  if (unit === 'words') {
    const w: string[] = startWithLorem ? WORDS.slice(0, 5) : [];
    while (w.length < count) w.push(word());
    return w.slice(0, count).join(' ');
  }
  if (unit === 'sentences') {
    const s: string[] = startWithLorem ? [LOREM_START] : [];
    while (s.length < count) s.push(sentence());
    return s.slice(0, count).join(' ');
  }
  const paras: string[] = [];
  for (let p = 0; p < count; p++) {
    const n = 3 + Math.floor(rnd() * 5);
    const s: string[] = p === 0 && startWithLorem ? [LOREM_START] : [];
    while (s.length < n) s.push(sentence());
    paras.push(s.join(' '));
  }
  return paras.join('\n\n');
}

// ---------- Text diff ----------
export type DiffOp = { type: 'same' | 'added' | 'removed'; text: string };
export type DiffResult = { ops: DiffOp[]; added: number; removed: number; same: number };
export type DiffOptions = { ignoreCase: boolean; ignoreSpace: boolean };
export const MAX_DIFF_LINES = 3000;

/** Line by line comparison using the longest common subsequence, so the fewest lines are marked as changed. */
export function diffLines(a: string, b: string, o: DiffOptions): DiffResult | { error: string } {
  const A = a === '' ? [] : lines(a), B = b === '' ? [] : lines(b);
  if (A.length > MAX_DIFF_LINES || B.length > MAX_DIFF_LINES) return { error: `Each text can have up to ${MAX_DIFF_LINES} lines.` };
  const norm = (l: string) => { let s = l; if (o.ignoreSpace) s = s.trim().replace(/\s+/g, ' '); if (o.ignoreCase) s = s.toLowerCase(); return s; };
  const na = A.map(norm), nb = B.map(norm);
  let start = 0;
  while (start < na.length && start < nb.length && na[start] === nb[start]) start++;
  let endA = na.length, endB = nb.length;
  while (endA > start && endB > start && na[endA - 1] === nb[endB - 1]) { endA--; endB--; }
  const n = endA - start, m = endB - start;
  const w = m + 1;
  const L = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    L[i * w + j] = na[start + i] === nb[start + j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
  }
  const ops: DiffOp[] = [];
  for (let k = 0; k < start; k++) ops.push({ type: 'same', text: B[k] });
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && na[start + i] === nb[start + j]) { ops.push({ type: 'same', text: B[start + j] }); i++; j++; }
    else if (i < n && (j >= m || L[(i + 1) * w + j] >= L[i * w + j + 1])) { ops.push({ type: 'removed', text: A[start + i] }); i++; }
    else { ops.push({ type: 'added', text: B[start + j] }); j++; }
  }
  for (let k = endB; k < B.length; k++) ops.push({ type: 'same', text: B[k] });
  const count = (t: DiffOp['type']) => ops.filter((x) => x.type === t).length;
  return { ops, added: count('added'), removed: count('removed'), same: count('same') };
}

/** Marks which words differ between two lines, for highlighting a changed line. */
export function diffWords(a: string, b: string): { removed: { text: string; changed: boolean }[]; added: { text: string; changed: boolean }[] } {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
  const n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ra: { text: string; changed: boolean }[] = [], rb: { text: string; changed: boolean }[] = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { ra.push({ text: A[i], changed: false }); rb.push({ text: B[j], changed: false }); i++; j++; }
    else if (i < n && (j >= m || L[i + 1][j] >= L[i][j + 1])) { ra.push({ text: A[i], changed: true }); i++; }
    else { rb.push({ text: B[j], changed: true }); j++; }
  }
  return { removed: ra, added: rb };
}
