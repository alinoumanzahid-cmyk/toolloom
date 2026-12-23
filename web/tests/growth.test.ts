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
  project: (a) => f.forexProjection(a[0], a[1], a[2], a[3], a[4], Boolean(a[5])).at(-1)!.balance,
};

describe('shared test cases of the growth calculators', () => {
  for (const slug of ['daily-compound-interest', 'apy', 'money-market-account', 'sip', 'stock-average', 'forex-compounding']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8'));
    it.each(cases as { name: string; input: { fn: string; args: number[] }; expected: { result: number } }[])(`${slug}: $name`, (c) => {
      expect(run[c.input.fn](c.input.args)).toBeCloseTo(c.expected.result, 2);
    });
  }
});

describe('forex projection cash flows', () => {
  it('matches the existing fixed-return calculation', () => {
    const rows = f.forexProjection(1000, 5, 12, 0, 1, false);
    expect(rows.at(-1)!.balance).toBeCloseTo(1795.856326, 6);
  });
  it('accounts for contribution timing and losses', () => {
    const end = f.forexProjection(1000, -10, 2, 100, 1, false);
    const start = f.forexProjection(1000, -10, 2, 100, 1, true);
    expect(end.at(-1)).toMatchObject({ balance: 1000, contributed: 1200, gain: -100 });
    expect(start.at(-1)!.balance).toBeCloseTo(981);
    expect(start.at(-1)!.contributed).toBe(1200);
  });
  it('supports deposits every second period', () => {
    const rows = f.forexProjection(1000, 0, 4, 50, 2, false);
    expect(rows.map(row => row.contribution)).toEqual([0, 50, 0, 50]);
    expect(rows.at(-1)!.balance).toBe(1100);
  });
});
