import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { payment } from '@/lib/finance/loanplus';
import * as f from '@/lib/finance/planning';

const run: Record<string, (a: never[]) => number> = {
  firstYear: (a) => f.depreciation(...(a as unknown as [number, number, number, f.Method]))[0].expense,
  left: (a) => {
    const [income, spend] = a as unknown as [number, number[]];
    return f.budget(income, Object.fromEntries([...f.NEEDS, ...f.WANTS, 'saving'].map((k, i) => [k, spend[i]]))).left;
  },
  payment: (a) => payment(...(a as unknown as [number, number, number])),
  annuity: (a) => f.annuityPayment(...(a as unknown as [number, number, number, number])),
  roth: (a) => {
    const [balance, yearly, rate, years] = a as unknown as [number, number, number, number];
    return f.rothIra(balance, yearly, rate, years, 22).roth;
  },
};

describe('shared test cases of the planning calculators', () => {
  for (const slug of ['depreciation', 'budget', 'cash-back-or-low-interest', 'annuity-payout', 'roth-ira']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8')) as { cases: { name: string; input: { fn: string; args: never[] }; expected: { result: number } }[] };
    it.each(cases)(`${slug}: $name`, ({ input, expected }) => expect(run[input.fn](input.args)).toBeCloseTo(expected.result, 2));
  }
});

describe('planning maths', () => {
  it('depreciates down to the salvage value with every method', () => {
    for (const m of ['straight', 'declining200', 'declining150', 'syd'] as f.Method[]) {
      for (const [cost, salvage, life] of [[10000, 1000, 5], [999.99, 0, 7], [5000, 4000, 10]]) {
        const rows = f.depreciation(cost, salvage, life, m);
        expect(rows.at(-1)!.value).toBeCloseTo(salvage, 2);
        expect(rows.every((r) => r.expense >= 0)).toBe(true);
      }
    }
  });
  it('knows when a payout never runs out', () => {
    expect(f.payoutPeriods(500000, 5, 12, 2000)).toBeNull();
    expect(f.payoutPeriods(500000, 5, 12, 2922.95)).toBeCloseTo(300, 0);
  });
});

describe('planning options', () => {
  it('includes financed fees in each offer', () => {
    const baseline = f.cashBackOrLowRate(30000,3000,2000,7,1.9,60);
    const fees = f.cashBackOrLowRate(30000,3000,2000,7,1.9,60,500,100);
    expect(fees.cash.total).toBeGreaterThan(baseline.cash.total);
    expect(fees.low.amount).toBe(27100);
  });
  it('accounts for a final partial annuity payout', () => {
    expect(f.payoutDetails(1000,0,12,300)).toEqual({full:3,partial:100,total:1000});
    const details = f.payoutDetails(500000,5,12,3000)!;
    expect(details.full).toBe(285);
    expect(details.partial).toBeGreaterThan(0);
    expect(details.partial).toBeLessThan(3000);
  });
  it('grows earlier contributions for longer', () => {
    expect(f.rothIra(10000,6000,7,1,22,true).roth).toBe(17120);
    expect(f.rothIra(10000,6000,7,1,22).roth).toBe(16700);
  });
});
