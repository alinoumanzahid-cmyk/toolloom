import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as f from '@/lib/finance/growth';

const run: Record<string, (a: number[]) => number> = {
  daily: (a) => f.dailyCompound(a[0], a[1], a[2]),
  apy: (a) => f.apy(a[0], a[1]),
  mma: (a) => f.mmaBalance(a[0], a[1], a[2], a[3]),
  sip: (a) => f.sipValue(a[0], a[1], a[2]),
  average: (a) => f.stockAverage(Array.from({ length: a.length / 2 }, (_, i) => ({ shares: a[i * 2], price: a[i * 2 + 1] })))!.average,
  grow: (a) => f.compounding(a[0], a[1], a[2])[a[2] - 1],
};

describe('shared test cases of the growth calculators', () => {
  for (const slug of ['daily-compound-interest', 'apy', 'money-market-account', 'sip', 'stock-average', 'forex-compounding']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8'));
    it.each(cases as { name: string; input: { fn: string; args: number[] }; expected: { result: number } }[])(`${slug}: $name`, (c) => {
      expect(run[c.input.fn](c.input.args)).toBeCloseTo(c.expected.result, 2);
    });
  }
});
