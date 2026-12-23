import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as f from '@/lib/finance/invest';

const run: Record<string, (args: never[]) => number> = {
  futureValue: (a) => f.futureValue(...(a as unknown as [number, number, number, number])),
  loanRate: (a) => f.loanRate(...(a as unknown as [number, number, number]))!,
  simpleInterest: (a) => f.simpleInterest(...(a as unknown as [number, number, number])),
  loanApr: (a) => f.loanApr(...(a as unknown as [number, number, number, number, number])).apr!,
  irr: (a) => f.irr(a[0] as unknown as number[])!,
  bondPrice: (a) => f.bondPrice(...(a as unknown as [number, number, number, number, number])),
};

describe('shared test cases of the finance calculators', () => {
  for (const slug of ['finance', 'interest-rate', 'simple-interest', 'apr', 'irr', 'bond']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8')) as { cases: { name: string; input: { fn: string; args: never[] }; expected: { result: number } }[] };
    it.each(cases)(`${slug}: $name`, ({ input, expected }) => expect(run[input.fn](input.args)).toBeCloseTo(expected.result, 4));
  }
});

describe('finance maths', () => {
  it('solves back what it computes', () => {
    const fv = f.futureValue(10000, 200, 0.005, 120);
    expect(f.presentValue(fv, 200, 0.005, 120)).toBeCloseTo(10000, 6);
    expect(f.periodPayment(fv, 10000, 0.005, 120)).toBeCloseTo(200, 6);
    expect(f.periodCount(fv, 10000, 200, 0.005)).toBeCloseTo(120, 6);
    expect(f.periodRate(fv, 10000, 200, 120)).toBeCloseTo(0.005, 8);
    expect(f.bondYield(1000, 5, f.bondPrice(1000, 5, 6, 10, 2), 10, 2)).toBeCloseTo(6, 6);
  });
  it('says when there is no answer', () => {
    expect(f.loanRate(10000, 100, 12)).toBeNull();
    expect(f.irr([100, 200])).toBeNull();
    expect(f.periodCount(100, 1000, 0, 0.05)).toBeNull();
  });
});

describe('finance calculation enhancements', () => {
  it('supports beginning-of-period payments in forward and inverse calculations', () => {
    expect(f.futureValue(0,100,0.01,2,true)).toBeCloseTo(203.01);
    expect(f.periodPayment(203.01,0,0.01,2,true)).toBeCloseTo(100);
    expect(f.presentValue(203.01,100,0.01,2,true)).toBeCloseTo(0);
  });
  it('identifies multiple changes of sign in cash flows', () => {
    expect(f.cashFlowSignChanges([-100,0,230,-132])).toBe(2);
  });
  it('rejects loans with invalid proceeds', () => {
    expect(f.loanApr(1000,5,12,0,1000).apr).toBeNull();
  });
});
