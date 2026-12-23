import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as f from '@/lib/finance/savings';

const run: Record<string, (a: number[]) => number | null> = {
  required: (a) => f.requiredDeposit(a[0], a[1], a[2], a[3], Boolean(a[4])),
  withdrawPlan: (a) => f.withdrawalPlan(a[0], a[1], a[2], Boolean(a[3])).months,
  future: (a) => f.futureValue(a[0], a[1], a[2], a[3]),
  fv: (a) => f.futureValue(a[0], a[1], a[2], a[3], a[4]),
  deposit: (a) => f.goalDeposit(a[0], a[1], a[2], a[3]),
  lasts: (a) => f.withdrawal(a[0], a[1], a[2]).months,
  until: (a) => f.monthsToGoal(a[0], a[1], a[2], a[3]),
  today: (a) => f.todaysMoney(a[0], a[1], a[2]),
};

describe('shared test cases of the savings calculators', () => {
  for (const slug of ['savings', 'savings-goal', 'savings-withdrawal', 'how-long-to-save', 'future-value', 'investment']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8'));
    it.each(cases as { name: string; input: { fn: string; args: number[] }; expected: { result: number } }[])(`${slug}: $name`, (c) => {
      expect(run[c.input.fn](c.input.args)).toBeCloseTo(c.expected.result, 2);
    });
  }
  it('says when money never runs out or a goal is out of reach', () => {
    expect(f.withdrawal(100000, 300, 4).months).toBeNull();
    expect(f.monthsToGoal(1000, 0, 0, 5)).toBeNull();
  });
});

describe('goal deposits and withdrawal timing', () => {
  it('rounds a minimum monthly contribution up to the cent', () => {
    expect(f.requiredDeposit(1000, 0, 0, 3, false)).toBe(333.34);
    expect(f.requiredDeposit(1200, 0, 1, 12, true)).toBeLessThan(f.requiredDeposit(1200, 0, 1, 12, false));
  });
  it('distinguishes finite plans beyond 100 years from indefinite plans', () => {
    expect(f.withdrawalPlan(100000, 333.34, 4 / 12, false).status).toBe('beyond');
    expect(f.withdrawalPlan(100000, 300, 4 / 12, false).status).toBe('indefinite');
    expect(f.withdrawalPlan(1000, 100, 0, true).months).toBe(10);
  });
});
