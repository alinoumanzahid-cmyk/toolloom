import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as f from '@/lib/finance/growth';

const run: Record<string, (a: number[]) => number> = {
  reverseApy: (a) => f.aprFromApy(a[0], a[1]),
  depositProjection: (a) => f.depositProjection(a[0], a[1], a[2], a[3], a[4], Boolean(a[5])).at(-1)!.balance,
  reinvest: (a) => f.growthProjection(a[0], a[1], a[2], a[3], a[4], Boolean(a[5]), a[6]).at(-1)!.balance,
  sipProjection: (a) => f.sipProjection(a[0], a[1], a[2], a[3], a[4], Boolean(a[5]), a[6]).at(-1)!.balance,
  costAverage: (a) => f.stockPosition(Array.from({length: a.length / 3}, (_, i) => ({shares:a[i*3], price:a[i*3+1], fee:a[i*3+2]})), 0)!.average,
  breakEven: (a) => f.stockPosition(Array.from({length: (a.length-1)/3}, (_, i) => ({shares:a[i*3+1], price:a[i*3+2], fee:a[i*3+3]})), a[0])!.breakEven,
  daily: (a) => f.dailyCompound(a[0], a[1], a[2]),
  apy: (a) => f.apy(a[0], a[1]),
  mma: (a) => f.mmaBalance(a[0], a[1], a[2], a[3]),
  sip: (a) => f.sipValue(a[0], a[1], a[2]),
  average: (a) => f.stockAverage(Array.from({ length: a.length / 2 }, (_, i) => ({ shares: a[i * 2], price: a[i * 2 + 1] })))!.average,
  grow: (a) => f.compounding(a[0], a[1], a[2])[a[2] - 1],
  project: (a) => f.growthProjection(a[0], a[1], a[2], a[3], a[4], Boolean(a[5])).at(-1)!.balance,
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
    const rows = f.growthProjection(1000, 5, 12, 0, 1, false);
    expect(rows.at(-1)!.balance).toBeCloseTo(1795.856326, 6);
  });
  it('accounts for contribution timing and losses', () => {
    const end = f.growthProjection(1000, -10, 2, 100, 1, false);
    const start = f.growthProjection(1000, -10, 2, 100, 1, true);
    expect(end.at(-1)).toMatchObject({ balance: 1000, contributed: 1200, gain: -100 });
    expect(start.at(-1)!.balance).toBeCloseTo(981);
    expect(start.at(-1)!.contributed).toBe(1200);
  });
  it('supports deposits every second period', () => {
    const rows = f.growthProjection(1000, 0, 4, 50, 2, false);
    expect(rows.map(row => row.contribution)).toEqual([0, 50, 0, 50]);
    expect(rows.at(-1)!.balance).toBe(1100);
  });
});

describe('deposit account projections', () => {
  it('converts APY back to the original nominal rate', () => {
    expect(f.aprFromApy(f.apy(5, 365), 365)).toBeCloseTo(5, 9);
    expect(f.aprFromApy(12, 12)).toBeCloseTo(11.3866, 4);
    expect(f.aprFromApy(0, 12)).toBe(0);
  });
  it('reproduces the previous MMA result with equivalent monthly yield', () => {
    expect(f.depositProjection(10000, 4, 60, 200, 1, false).at(-1)!.balance).toBeCloseTo(25402.33, 2);
  });
  it('handles quarterly contributions over a partial year', () => {
    const rows = f.depositProjection(10000, 0, 6, 200, 3, false);
    expect(rows.map(row => row.contribution)).toEqual([0, 0, 200, 0, 0, 200]);
    expect(rows.at(-1)!.balance).toBe(10400);
  });
});

describe('daily compounding calendars and payouts', () => {
  it('skips weekend calendar days and retains calendar day numbers', () => {
    expect(f.compoundDays(4, '2026-12-18', true)).toEqual([1, 4]);
    expect(f.compoundDays(4, '', false)).toEqual([1, 2, 3, 4]);
    expect(f.compoundDays(2, '2026-12-19', true)).toEqual([]);
  });
  it('pays out the unreinvested share of positive earnings', () => {
    const rows = f.growthProjection(1000, 10, 2, 0, 1, false, 50);
    expect(rows[0]).toMatchObject({ balance: 1050, payout: 50, paidOut: 50 });
    expect(rows[1].balance).toBeCloseTo(1102.5);
    expect(rows[1].paidOut).toBeCloseTo(102.5);
    expect(f.growthProjection(1000, -10, 1, 0, 1, false, 0)[0]).toMatchObject({balance: 900, payout: 0});
  });
});

describe('SIP step-up projections and fee-inclusive stock costs', () => {
  it('raises periodic SIP investments once per year', () => {
    const rows = f.sipProjection(0, 0, 24, 100, 1, true, 10);
    expect(rows[11].contribution).toBe(100);
    expect(rows[12].contribution).toBeCloseTo(110);
    expect(rows.at(-1)!.balance).toBeCloseTo(2520);
    expect(f.sipProjection(0, 1, 120, 5000, 1, true, 0).at(-1)!.balance).toBeCloseTo(1161695.38, 2);
  });
  it('includes acquisition and estimated disposal fees', () => {
    const position = f.stockPosition([{shares:100,price:50,fee:10},{shares:50,price:40,fee:20}],15)!;
    expect(position.cost).toBe(7030);
    expect(position.average).toBeCloseTo(46.866666);
    expect(position.breakEven).toBeCloseTo(46.966666);
    expect(position.shares * 60 - position.cost - 15).toBe(1955);
  });
});
