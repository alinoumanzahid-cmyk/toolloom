import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseNumbers, stats } from '@/lib/calc/stats';
import { calculate, parseFraction, type Op } from '@/lib/calc/fraction';
import { checkMarkup, fromMargin, fromMarkup, fromPrice } from '@/lib/calc/markup';
import { cagr, checkCagr, futureValue } from '@/lib/finance/cagr';
import { checkPace, formatDuration, pace, predictTime } from '@/lib/calc/pace';
import { csvToJson, detectDelimiter, jsonToCsv, parseCsv, type Delimiter } from '@/lib/dev/csv';
import { group, parseInBase, toBase } from '@/lib/dev/base';
import { fromMorse, morseTimings, toMorse } from '@/lib/text/morse';
import { STYLES, fancy } from '@/lib/text/fancy';
import { describeDice, flipCoins, parseDice, roll } from '@/lib/gen/dice';
import { outputSize, svgSize, withNamespace } from '@/lib/image/svg';

type Case = { name: string; input: Record<string, unknown> & { fn: string }; expected: Record<string, unknown> };
const load = (slug: string): Case[] => JSON.parse(readFileSync(`../tools-spec/vectors/${slug}.json`, 'utf8')).cases;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?\'!/()&:;=+-_"$@';

function run(c: Case['input']): Record<string, unknown> {
  const i = c as Any;
  switch (c.fn) {
    case 'stats': { const p = parseNumbers(i.text); if (!p.ok) throw new Error(p.error); return { ...stats(p.numbers) }; }
    case 'parseNumbers': return { ...parseNumbers(i.text) };
    case 'calc': {
      const a = parseFraction(i.a), b = parseFraction(i.b);
      if (!a.ok || !b.ok) throw new Error('bad fraction');
      return { ...calculate(a.value, i.op as Op, b.value) };
    }
    case 'parse': {
      if (currentSlug === 'dice-roller') {
        const r = parseDice(i.text);
        return r.ok ? { ok: true, ...r.spec } : { ...r };
      }
      const r = parseFraction(i.text);
      return r.ok ? { ok: true, n: r.value.n, d: r.value.d } : { ...r };
    }
    case 'fromMarkup': return { ...fromMarkup(i.a, i.b) };
    case 'fromPrice': return { ...fromPrice(i.a, i.b) };
    case 'fromMargin': return { ...fromMargin(i.a, i.b) };
    case 'check':
      if ('mode' in i) return { error: checkMarkup(i.mode, i.a, i.b) };
      if ('distance' in i) return { error: checkPace(i.distance, i.seconds) };
      return { error: checkCagr(i.start, i.end, i.years) };
    case 'cagr': return { ...cagr(i.start, i.end, i.years) };
    case 'futureValue': return { value: futureValue(i.start, i.rate, i.years) };
    case 'pace': { const r = pace(i.km, i.seconds); return { ...r, perKmText: formatDuration(r.perKm), perMileText: formatDuration(r.perMile) }; }
    case 'predict': { const t = predictTime(i.seconds, i.from, i.to); return { time: t, text: formatDuration(t) }; }
    case 'format': return { text: formatDuration(i.seconds) };
    case 'csvToJson': return { ...csvToJson(i.text, { header: i.header, types: i.types }) };
    case 'detect': return { delimiter: detectDelimiter(i.text) };
    case 'jsonToCsv': return { ...jsonToCsv(i.text, (i.delimiter ?? ',') as Delimiter) };
    case 'jsonToCsvStarts': { const r = jsonToCsv(i.text); return { starts: !r.ok ? r.error.slice(0, 'This is not valid JSON:'.length) : '' }; }
    case 'convert': {
      const p = parseInBase(i.text, i.from);
      return p.ok ? { out: toBase(p.value, i.to) } : { ...p };
    }
    case 'group': return { out: group(i.text, i.base) };
    case 'toMorse': return { ...toMorse(i.text) };
    case 'fromMorse': return { ...fromMorse(i.code) };
    case 'timings': return { beeps: morseTimings(i.morse, i.wpm) };
    case 'fancy': return { out: fancy(i.text, i.style) };
    case 'styles': { const k = STYLES.map((s) => s.key); return { unique: new Set(k).size === k.length, atLeast: k.length }; }
    case 'roll': {
      const pick = i.mode === 'max' ? (n: number) => n - 1 : () => 0;
      const r = roll({ count: i.count, sides: i.sides, modifier: i.modifier }, pick);
      return { rolls: r.rolls, sum: r.sum, total: r.total };
    }
    case 'rollMany': {
      const seen = new Set<number>(); let inRange = true;
      for (let n = 0; n < 600; n++) { const r = roll({ count: 1, sides: 6, modifier: 0 }); if (r.total < 1 || r.total > 6) inRange = false; seen.add(r.total); }
      return { inRange, sawEveryFace: seen.size === 6 };
    }
    case 'describe': return { text: describeDice({ count: i.count, sides: i.sides, modifier: i.modifier }) };
    case 'coins': return { list: flipCoins(3, () => (i.mode === 'heads' ? 0 : 1)) };
    case 'svgSize': return { ...svgSize(i.text) };
    case 'outputSize': return { result: outputSize(i.w, i.h, i.scale), ...(outputSize(i.w, i.h, i.scale) ?? {}) };
    case 'namespace': return { text: withNamespace(i.text) };
    case 'roundTrip': {
      if (i.text !== undefined) {
        const csv = jsonToCsv(i.text);
        if (!csv.ok) return { same: false };
        const back = csvToJson(csv.csv, { types: false });
        return { same: back.ok && JSON.stringify(JSON.parse(back.json)) === JSON.stringify(JSON.parse(i.text)) };
      }
      for (const ch of LETTERS) { const m = toMorse(ch).text; const d = fromMorse(m); if (!d.ok || d.text !== ch) return { ok: false }; }
      return { ok: true };
    }
    default: throw new Error(`unknown fn ${c.fn}`);
  }
}

let currentSlug = '';
function same(got: unknown, want: unknown, label: string) {
  if (typeof want === 'number' && typeof got === 'number') expect(got, label).toBeCloseTo(want, 6);
  else if (Array.isArray(want)) { expect(Array.isArray(got), label).toBe(true); (want as unknown[]).forEach((w, k) => same((got as unknown[])[k], w, `${label}[${k}]`)); expect((got as unknown[]).length, label).toBe(want.length); }
  else if (want && typeof want === 'object') for (const [k, w] of Object.entries(want)) same((got as Any)?.[k], w, `${label}.${k}`);
  else expect(got, label).toEqual(want);
}

const SLUGS = ['average-calculator', 'fraction-calculator', 'markup-calculator', 'cagr-calculator', 'pace-calculator', 'csv-to-json', 'json-to-csv', 'number-base-converter', 'morse-code-translator', 'fancy-text-generator', 'dice-roller', 'svg-to-png'];
for (const slug of SLUGS) {
  describe(slug, () => {
    const cases = load(slug);
    it('has enough cases', () => expect(cases.length).toBeGreaterThanOrEqual(5));
    for (const c of cases) {
      it(c.name, () => {
        currentSlug = slug;
        const got = run(c.input);
        for (const [k, want] of Object.entries(c.expected)) same(got[k], want, `${c.name}: ${k}`);
      });
    }
  });
}

describe('CSV parser', () => {
  it('reads an empty quoted value as a value', () => {
    const r = parseCsv('a,b\n"",1');
    expect(r.ok && r.rows).toEqual([['a', 'b'], ['', '1']]);
  });
  it('ignores a trailing blank line', () => {
    const r = parseCsv('a\n1\n\n');
    expect(r.ok && r.rows).toEqual([['a'], ['1']]);
  });
});

describe('dice are fair', () => {
  it('uses every side across many rolls of d20', () => {
    const seen = new Set<number>();
    for (let n = 0; n < 4000; n++) seen.add(roll({ count: 1, sides: 20, modifier: 0 }).total);
    expect(seen.size).toBe(20);
  });
});
