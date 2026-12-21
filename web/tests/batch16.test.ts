import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACTIVITY, calories, checkCalories } from '@/lib/calc/calories';
import { checkDueDate, dueDate } from '@/lib/dates/duedate';
import { durationMs, formatCountdown, formatStopwatch, lapTimes } from '@/lib/dates/clock';
import { colorFormats, parseColor } from '@/lib/dev/colorconv';
import { formatBytes, outputName } from '@/lib/image/format';
import { LANGUAGES, countWords, languageOf, evenOutLight, ocrSize, removeCjkSpaces, textFileName, tidyText } from '@/lib/image/ocr';
import { digest, sameHash, type Algorithm } from '@/lib/security/hash';
import { formatTime, passwordStrength } from '@/lib/security/strength';
import { decodeText, encodeText, type Base } from '@/lib/text/binary';
import { amountToWords, CURRENCIES, numberToWords } from '@/lib/text/numwords';
import { convertRoman, fromRoman, toRoman } from '@/lib/text/roman';
import { slugify } from '@/lib/text/slug';

type Case = { name: string; input: Record<string, unknown> & { fn: string }; expected: Record<string, unknown> };
const load = (slug: string): Case[] => JSON.parse(readFileSync(`../tools-spec/vectors/${slug}.json`, 'utf8')).cases;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

async function run(c: Case['input']): Promise<Record<string, unknown>> {
  const i = c as Any;
  switch (c.fn) {
    case 'digest': return { hash: await digest(i.text, i.algorithm as Algorithm) };
    case 'sameHash': return { same: sameHash(i.a, i.b) };
    case 'dueDate': return { ...dueDate(i.lmp, i.cycle, i.today) };
    case 'checkDueDate': return { error: checkDueDate(i.lmp, i.cycle, i.today) };
    case 'calories': return { ...calories(i) };
    case 'checkCalories': return { error: checkCalories(i) };
    case 'durationMs': return { ms: durationMs(i.h, i.m, i.s) };
    case 'formatCountdown': return { text: formatCountdown(i.ms) };
    case 'formatStopwatch': return { text: formatStopwatch(i.ms) };
    case 'lapTimes': return { laps: lapTimes(i.splits) };
    case 'colorFormats': { const rgb = parseColor(i.text); return rgb ? { valid: true, ...colorFormats(rgb) } : { valid: false }; }
    case 'outputName': return { name: outputName(i.name, i.mime, '') };
    case 'formatBytes': return { text: formatBytes(i.bytes) };
    case 'numberToWords': { const r = numberToWords(i.input, { british: i.british }); return r.ok ? { words: r.words } : { error: r.error }; }
    case 'amountToWords': { const r = amountToWords(i.input, CURRENCIES[i.currency as keyof typeof CURRENCIES], { british: i.british }); return r.ok ? { words: r.words } : { error: r.error }; }
    case 'toRoman': return { roman: toRoman(i.n) };
    case 'fromRoman': return { n: fromRoman(i.text) };
    case 'convertRoman': return { ...convertRoman(i.input) };
    case 'roundTrip': {
      if (i.text !== undefined) { const d = decodeText(encodeText(i.text, i.base as Base), i.base as Base); return { ok: d.ok && d.text === i.text }; }
      for (let n = 1; n <= 3999; n++) if (fromRoman(toRoman(n)!) !== n) return { ok: false };
      return { ok: true };
    }
    case 'passwordStrength': { const r = passwordStrength(i.password); return r ? { score: r.score, label: r.label, checks: r.checks } : { result: null }; }
    case 'formatTime': return { text: formatTime(i.seconds) };
    case 'encodeText': return { out: encodeText(i.text, i.base) };
    case 'decodeText': return { ...decodeText(i.input, i.base) };
    case 'slugify': return { slug: slugify(i.text, { separator: i.separator, lowercase: i.lowercase, maxLength: i.maxLength, removeStopWords: i.removeStopWords }) };
    case 'tidyText': return { text: tidyText(i.text) };
    case 'countWords': return { n: countWords(i.text) };
    case 'ocrSize': return { ...ocrSize(i.w, i.h) };
    case 'textFileName': return { name: textFileName(i.name) };
    case 'languageOf': { const l = languageOf(i.code); return { label: l.label, rtl: l.rtl ?? null }; }
    case 'removeCjkSpaces': return { text: removeCjkSpaces(i.text) };
    default: throw new Error(`unknown fn ${c.fn}`);
  }
}

const SLUGS = ['hash-generator', 'due-date-calculator', 'calorie-calculator', 'online-timer', 'stopwatch', 'color-converter', 'avif-to-jpg', 'number-to-words', 'roman-numeral-converter', 'password-strength-checker', 'text-to-binary', 'slug-generator', 'image-to-text'];
for (const slug of SLUGS) {
  describe(slug, () => {
    const cases = load(slug);
    it('has enough cases', () => expect(cases.length).toBeGreaterThanOrEqual(5));
    for (const c of cases) {
      it(c.name, async () => {
        const got = await run(c.input);
        for (const [k, want] of Object.entries(c.expected)) expect(got[k], `${c.name}: ${k}`).toEqual(want);
      });
    }
  });
}

describe('OCR languages', () => {
  it('have unique codes', () => expect(new Set(LANGUAGES.map((l) => l.code)).size).toBe(LANGUAGES.length));
  it('match the files the build copies', () => {
    const script = readFileSync('../scripts/copy-ocr-assets.mjs', 'utf8');
    const list = /const LANGS = \[(.*?)\]/.exec(script)![1].split(',').map((x) => x.trim().replace(/'/g, ''));
    expect([...list].sort()).toEqual(LANGUAGES.map((l) => l.code).sort());
  });
});

describe('evenOutLight', () => {
  // A 60 x 20 picture: dark text strokes (columns 5, 15, 25...) on paper that fades from light to dark going right, like a shadow.
  const W = 60, H = 20;
  const make = () => {
    const d = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const paper = 230 - x * 2.5; // 230 on the left, about 82 on the right
      const ink = x % 10 === 5 ? paper * 0.45 : paper;
      const i = (y * W + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = ink; d[i + 3] = 255;
    }
    return d;
  };
  it('turns every stroke black and all the paper white, even in the shadow', () => {
    const d = make();
    evenOutLight(d, W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) expect(d[(y * W + x) * 4], `x=${x}`).toBe(x % 10 === 5 ? 0 : 255);
  });
  it('leaves a blank page white', () => {
    const d = new Uint8ClampedArray(W * H * 4).fill(200);
    evenOutLight(d, W, H);
    expect(new Set(Array.from(d.filter((_, i) => i % 4 !== 3)))).toEqual(new Set([255]));
  });
  it('keeps the picture size and makes it opaque', () => {
    const d = make(); d.fill(10, 3, 4);
    evenOutLight(d, W, H);
    expect(d.length).toBe(W * H * 4);
    expect(d[3]).toBe(255);
  });
});

describe('activity levels', () => {
  it('rise in order', () => expect(ACTIVITY.map((a) => a.factor)).toEqual([...ACTIVITY.map((a) => a.factor)].sort((a, b) => a - b)));
});
