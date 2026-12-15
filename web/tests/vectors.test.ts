import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatBytes, savedPercent, outputName } from '@/lib/image/format';
import { convertNote, formatLabel } from '@/lib/image/convert';
import { applyPercent, percentChange, percentOf, whatPercent } from '@/lib/calc/percentage';
import { countText } from '@/lib/text/count';
import { computeDimensions, validateOutput, fitWithin } from '@/lib/image/resize-math';

type Case = { name: string; input: Record<string, unknown>; expected: Record<string, unknown> };
const load = (slug: string): Case[] =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../tools-spec/vectors/${slug}.json`, import.meta.url)), 'utf8')).cases;

function run(c: Case) {
  const i = c.input as {
    fn: string; bytes: number; original: never; compressed: number; name: string; mime: string;
    suffix: string; box: never; width: number; height: number;
  };
  switch (i.fn) {
    case 'formatBytes': return { text: formatBytes(i.bytes) };
    case 'savedPercent': return { percent: savedPercent(i.original as number, i.compressed) };
    case 'outputName': return { text: outputName(i.name, i.mime, i.suffix) };
    case 'computeDimensions': return computeDimensions(c.input as unknown as Parameters<typeof computeDimensions>[0]);
    case 'fitWithin': return fitWithin(i.original, i.box);
    case 'convertNote': return { text: convertNote(c.input.from as string, c.input.to as string) };
    case 'formatLabel': return { text: formatLabel(i.mime) };
    case 'percentOf': return { result: percentOf(c.input.percent as number, c.input.value as number) };
    case 'whatPercent': return { result: whatPercent(c.input.part as number, c.input.whole as number) };
    case 'percentChange': return { result: percentChange(c.input.from as number, c.input.to as number) };
    case 'applyPercent': return { result: applyPercent(c.input.value as number, c.input.percent as number, c.input.direction as 'increase' | 'decrease') };
    case 'countText': return countText(c.input.text as string);
    case 'validateOutput': return { ok: validateOutput(i.width, i.height).ok };
    default: throw new Error(`unknown fn ${i.fn}`);
  }
}

for (const slug of ['image-compressor', 'image-resizer', 'image-converter', 'percentage-calculator', 'word-counter']) {
  describe(`shared vectors: ${slug}`, () => {
    for (const c of load(slug)) it(c.name, () => expect(run(c)).toEqual(c.expected));
  });
}
