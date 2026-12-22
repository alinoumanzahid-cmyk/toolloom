import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as f from '@/lib/finance/home';
import { payment } from '@/lib/finance/loanplus';

const run: Record<string, (a: number[]) => number> = {
  affordability: ([income, debts, down, ratePct, years, taxPct, insurance, housingPct, totalPct]) => f.affordability({ income, debts, down, ratePct, years, taxPct, insurance, housingPct, totalPct })!.price,
  rentBudget: ([income, debts, pct]) => f.rentBudget(income, debts, pct).rent,
  rentalNoi: ([rent, vacancyPct, expenses]) => f.rental({ price: 100000, down: 20000, closing: 0, ratePct: 5, years: 30, rent, vacancyPct, expenses }).noi,
  lease: ([price, down, residual, rate, months, tax]) => f.lease(price, down, residual, rate, months, tax).monthly,
  cardMonths: ([balance, rate, monthly]) => f.cardPayoff(balance, rate, monthly)!.months,
  payment: ([amount, rate, months]) => payment(amount, rate, months),
};

describe('shared test cases of the home and debt calculators', () => {
  for (const slug of ['house-affordability', 'rent', 'real-estate', 'lease', 'credit-card-payoff', 'debt-consolidation']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8')) as { cases: { name: string; input: { fn: string; args: number[] }; expected: { result: number } }[] };
    it.each(cases)(`${slug}: $name`, ({ input, expected }) => expect(run[input.fn](input.args)).toBeCloseTo(expected.result, 2));
  }
});

describe('home and debt maths', () => {
  it('says when there is no answer', () => {
    expect(f.affordability({ income: 10000, debts: 5000, down: 0, ratePct: 6, years: 30, taxPct: 1, insurance: 0, housingPct: 28, totalPct: 36 })).toBeNull();
    expect(f.cardPayoff(5000, 24, 50)).toBeNull();
    expect(f.consolidate([{ balance: 5000, ratePct: 24, monthly: 50 }], 10, 36, 0)).toBeNull();
  });
  it('counts the fee in the new loan', () => {
    const r = f.consolidate([{ balance: 6000, ratePct: 24, monthly: 200 }, { balance: 4000, ratePct: 20, monthly: 150 }, { balance: 2000, ratePct: 18, monthly: 80 }], 11, 36, 3)!;
    expect([r.total, r.fee, r.monthly, r.saving]).toEqual([12000, 360, 404.65, 2547.21]);
  });
});
