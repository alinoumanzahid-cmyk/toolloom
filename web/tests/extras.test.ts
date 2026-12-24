import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { areaPrice, cashBack, convertScale, countMoney, DENOMINATIONS, type ScaleUnit } from '@/lib/finance/extras';
import { run } from '@/lib/finance/loanplus';

describe('cash back', () => {
  it('takes the yearly fee off and adds a first-year bonus', () => {
    const r = cashBack([{ spend: 500, ratePct: 3 }, { spend: 1000, ratePct: 1 }], 95, 200);
    expect(r).toMatchObject({ monthly: 25, yearly: 300, net: 205, firstYear: 405, breakEvenSpend: 475 });
    expect(r.effectivePct).toBeCloseTo(1.1389, 4);
  });
  it('has no break-even when nothing is earned', () => expect(cashBack([{ spend: 100, ratePct: 0 }], 10, 0).breakEvenSpend).toBeNull());
});

describe('money counter', () => {
  it('adds notes and coins exactly', () => {
    expect(countMoney([{ value: 100, count: 3, coin: false }, { value: 20, count: 5, coin: false }, { value: 0.25, count: 8, coin: true }]))
      .toEqual({ total: 402, notes: 8, coins: 8 });
    expect(countMoney([{ value: 0.1, count: 3, coin: true }]).total).toBe(0.3);
  });
  it('lists each denomination once, largest first', () => {
    for (const { notes, coins } of Object.values(DENOMINATIONS)) {
      for (const list of [notes, coins]) expect(list).toEqual([...new Set(list)].sort((a, b) => b - a));
    }
  });
});

describe('number scales', () => {
  it('converts between international and South Asian units', () => {
    expect(convertScale(1, 'billion', 'million')).toBe(1000);
    expect(convertScale(2.5, 'million', 'billion')).toBe(0.0025);
    expect(convertScale(150, 'lakh', 'million')).toBe(15);
    expect(convertScale(1, 'crore', 'million')).toBe(10);
  });
});

describe('price per area', () => {
  it('works in square feet and square metres', () => {
    expect(areaPrice(300000, 1500, 'sqft').perSqft).toBe(200);
    expect(areaPrice(300000, 1500, 'sqft').perSqm).toBeCloseTo(2152.78, 2);
    expect(areaPrice(300000, 100, 'sqm').perSqm).toBeCloseTo(3000, 8);
  });
});

const run_: Record<string, (a: never[]) => number> = {
  cashback: (a: number[]) => cashBack([{ spend: a[0], ratePct: a[1] }, { spend: a[2], ratePct: a[3] }], a[4], 0).net,
  payoff: (a: number[]) => run(a[0], a[1], a[2])!.months,
  count: (a: number[]) => countMoney(a.flatMap((v, i) => (i % 2 ? [] : [{ value: v, count: a[i + 1], coin: false }]))).total,
  scale: (a: unknown[]) => convertScale(a[0] as number, a[1] as ScaleUnit, a[2] as ScaleUnit),
  persqft: (a: number[]) => Math.round(areaPrice(a[0], a[1], 'sqft').perSqft * 100) / 100,
};

for (const slug of ['cash-back-calculator', 'loan-payoff-calculator', 'money-counter-calculator', 'million-to-billion-converter', 'price-per-square-foot-calculator']) {
  const { cases } = JSON.parse(readFileSync(fileURLToPath(new URL(`../../tools-spec/vectors/${slug}.json`, import.meta.url)), 'utf8')) as { cases: { name: string; input: { fn: string; args: never[] }; expected: { result: number } }[] };
  describe(`shared vectors: ${slug}`, () => {
    for (const c of cases) it(c.name, () => expect(run_[c.input.fn](c.input.args)).toBe(c.expected.result));
  });
}
