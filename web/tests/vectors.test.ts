import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatBytes, savedPercent, outputName } from '@/lib/image/format';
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
    case 'validateOutput': return { ok: validateOutput(i.width, i.height).ok };
    default: throw new Error(`unknown fn ${i.fn}`);
  }
}

for (const slug of ['image-compressor', 'image-resizer']) {
  describe(`shared vectors: ${slug}`, () => {
    for (const c of load(slug)) it(c.name, () => expect(run(c)).toEqual(c.expected));
  });
}
