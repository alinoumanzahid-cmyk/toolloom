import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as pay from '@/lib/finance/pay';

describe('pay calculations', () => {
  it('splits a year into pay periods', () => {
    expect(pay.hourlyToSalary(25, 40, 52, 5)).toEqual({ yearly: 52000, monthly: 4333.33, semiMonthly: 2166.67, biweekly: 2000, weekly: 1000, daily: 200 });
    expect(pay.hourlyToSalary(20, 40, 52, 5, 5).yearly).toBe(49400);
  });
  it('gives no worked rate when every paid hour is time off', () => expect(pay.salaryToHourly(52000, 40, 1, 5, 5).worked).toBeNull());
  it('shows the change after inflation and accepts each way of giving a raise', () => {
    expect(pay.payRaise(50000, 5, 'percent', 3).real).toBeCloseTo(1.9417, 4);
    expect(pay.payRaise(20, 1.5, 'amount').percent).toBeCloseTo(7.5, 8);
    expect(pay.payRaise(50000, 52500, 'newPay').increase).toBe(2500);
  });
});

const calc: Record<string, (a: number[]) => number> = {
  tosalary: (a) => pay.hourlyToSalary(a[0], a[1], a[2], a[3]).yearly,
  tohourly: (a) => { const r = pay.salaryToHourly(a[0], a[1], a[2], a[3], a[4]); return a[4] ? r.worked! : r.hourly; },
  overtime: (a) => pay.overtime(a[0], a[1], a[2], a[3], a[4]).total,
  half: (a) => pay.timeAndAHalf(a[0], a[1]).pay,
  raise: (a) => pay.payRaise(a[0], a[1], 'percent').next,
};

for (const slug of ['hourly-to-salary-calculator', 'salary-to-hourly-calculator', 'overtime-calculator', 'time-and-a-half-calculator', 'pay-raise-calculator']) {
  const { cases } = JSON.parse(readFileSync(fileURLToPath(new URL(`../../tools-spec/vectors/${slug}.json`, import.meta.url)), 'utf8')) as { cases: { name: string; input: { fn: string; args: number[] }; expected: { result: number } }[] };
  describe(`shared vectors: ${slug}`, () => {
    for (const c of cases) it(c.name, () => expect(calc[c.input.fn](c.input.args)).toBe(c.expected.result));
  });
}
