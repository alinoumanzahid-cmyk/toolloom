import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combinedGpa, gpa, neededOnFinal } from '@/lib/calc/gpa';
import { tipSplit } from '@/lib/calc/tip';
import { decodeJwt, expiryState } from '@/lib/dev/jwt';
import { fromParts, isoUtc, parseTimestamp, relativeTime } from '@/lib/dev/timestamp';
import { checkMortgage, mortgage } from '@/lib/finance/mortgage';
import { MAX_ENTRIES, parseEntries, randomIndex, sliceAt, spinTarget } from '@/lib/gen/picker';
import { numberOrigin, pageLabel, type NumberFormat, type NumberPosition } from '@/lib/pdf/numbers';
import { isUnchanged, moveItem, removeItem, reverseOrder } from '@/lib/pdf/order';
import { signaturePlacement, signatureSize } from '@/lib/pdf/sign';
import { hasAnyText, joinPages, piecesToText } from '@/lib/pdf/text';
import { ffmpegArgs, inputName, type FfmpegOptions, type FfmpegTarget } from '@/lib/video/ffmpeg';

type Case = { name: string; input: Record<string, unknown> & { fn: string }; expected: Record<string, unknown> };
const load = (slug: string): Case[] => JSON.parse(readFileSync(`../tools-spec/vectors/${slug}.json`, 'utf8')).cases;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

function run(c: Case['input']): Record<string, unknown> {
  const i = c as Any;
  switch (c.fn) {
    case 'mortgage': return { ...mortgage(i) };
    case 'checkMortgage': return { error: checkMortgage(i) };
    case 'tipSplit': return { ...tipSplit(i.bill, i.tipPercent, i.people, i.roundUp) };
    case 'gpa': { const r = gpa(i.courses); return { gpa: r ? r.gpa : null, credits: r?.credits }; }
    case 'combinedGpa': return { gpa: combinedGpa(i.currentGpa, i.currentCredits, i.courses) };
    case 'neededOnFinal': return { needed: neededOnFinal(i.current, i.target, i.weight) };
    case 'parseEntries': { const t = i.count ? Array.from({ length: i.count }, (_, k) => `n${k}`).join('\n') : i.text; const e = parseEntries(t); return { entries: e, length: e.length }; }
    case 'sliceAt': return { slice: sliceAt(i.rotation, i.count) };
    case 'spinTarget': return { target: spinTarget(i.current, i.count, i.winner, i.turns) };
    case 'spinRoundTrip': return { slice: sliceAt(spinTarget(i.current, i.count, i.winner, i.turns), i.count) };
    case 'randomIndex': { const seen = new Set<number>(); for (let k = 0; k < 400; k++) seen.add(randomIndex(i.n)); return { inRange: [...seen].every((v) => v >= 0 && v < i.n) && seen.size === i.n }; }
    case 'parseTimestamp': { const r = parseTimestamp(i.input); return { iso: r ? isoUtc(r.date) : null, unit: r?.unit }; }
    case 'fromParts': { const d = fromParts({ y: i.y, mo: i.mo, d: i.d, h: i.h, mi: i.mi, s: i.s }, i.utc); return { ms: d ? d.getTime() : null }; }
    case 'relativeTime': return { text: relativeTime(new Date(i.date), new Date(i.now)) };
    case 'decodeJwt': { const r = decodeJwt(i.token); if (!r.ok) return { ok: false, error: r.error }; const t = (k: string) => r.jwt.times.find((x) => x.claim === k)?.date.toISOString(); return { ok: true, alg: r.jwt.header.alg, sub: r.jwt.payload.sub, iat: t('iat'), exp: t('exp'), signature: r.jwt.signature }; }
    case 'expiryState': { const r = decodeJwt(i.token); if (!r.ok) throw new Error(r.error); return { state: expiryState(r.jwt, new Date(i.now)) }; }
    case 'pageLabel': return { text: pageLabel(i.format as NumberFormat, i.n, i.total) };
    case 'numberOrigin': return { ...numberOrigin(i.position as NumberPosition, i.pageW, i.pageH, i.textW, i.size, i.margin) };
    case 'moveItem': return { list: moveItem(i.list, i.from, i.to) };
    case 'reverseOrder': return { list: reverseOrder(i.list) };
    case 'removeItem': return { list: removeItem(i.list, i.index) };
    case 'isUnchanged': return { unchanged: isUnchanged(i.order, i.pageCount) };
    case 'piecesToText': return { text: piecesToText(i.items) };
    case 'joinPages': return { text: joinPages(i.pages, i.headings) };
    case 'hasAnyText': return { hasText: hasAnyText(i.pages) };
    case 'signaturePlacement': return { ...signaturePlacement(i.clickX, i.clickY, i.previewW, i.previewH, i.pageW, i.pageH, i.sigW, i.sigH) };
    case 'signatureSize': return { ...signatureSize(i.pageW, i.imgW, i.imgH, i.percent) };
    case 'ffmpegArgs': return { args: ffmpegArgs(i.target as FfmpegTarget, i.input, false, (i.options ?? {}) as FfmpegOptions) };
    case 'inputName': return { name: inputName(i.file) };
    default: throw new Error(`unknown fn ${c.fn}`);
  }
}

function check(c: Case) {
  const got = run(c.input);
  for (const [k, want] of Object.entries(c.expected)) {
    if (k === 'has') { expect((got.args as string[]).join(' ')).toContain(String(want)); continue; }
    const v = got[k];
    if (typeof want === 'number' && typeof v === 'number') expect(v).toBeCloseTo(want, 6);
    else expect(v, `${c.name}: ${k}`).toEqual(want);
  }
}

const SLUGS = ['mortgage-calculator', 'tip-calculator', 'gpa-calculator', 'random-picker-wheel', 'unix-timestamp-converter', 'jwt-decoder', 'add-page-numbers-to-pdf', 'reorder-pdf-pages', 'pdf-to-text', 'sign-pdf', 'mp4-to-mp3', 'video-compressor'];
for (const slug of SLUGS) {
  describe(slug, () => {
    const cases = load(slug);
    it('has enough cases', () => expect(cases.length).toBeGreaterThanOrEqual(5));
    for (const c of cases) it(c.name, () => check(c));
  });
}

describe('picker limits', () => {
  it('caps entries', () => expect(MAX_ENTRIES).toBe(100));
});
