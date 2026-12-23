import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loan } from '@/lib/finance/loan';
import { apr, carLoanAmount, payment, run } from '@/lib/finance/loanplus';

describe('loan tools', () => {
  it('matches the existing loan calculator', () => {
    const a = run(200000, 6.5, payment(200000, 6.5, 360), 360)!;
    const b = loan(200000, 6.5, 360);
    expect(a.months).toBe(360);
    expect(a.totalInterest).toBe(b.totalInterest);
    expect(a.rows.at(-1)!.balance).toBe(0);
  });
  it('works without interest', () => {
    expect(payment(1200, 0, 12)).toBe(100);
    expect(run(1200, 0, 100)!.months).toBe(12);
  });
  it('pays off sooner with extra money', () => {
    const base = payment(30000, 6, 120);
    const fast = run(30000, 6, base + 50, 120)!;
    expect(fast.months).toBeLessThan(120);
    expect(fast.totalInterest).toBeLessThan(run(30000, 6, base, 120)!.totalInterest);
  });
  it('refuses a payment that never clears the debt', () => {
    expect(run(10000, 12, 100)).toBeNull();
  });
  it('finds the APR', () => {
    const p = run(10000, 12, payment(10000, 12, 36), 36)!.rows.map((r) => r.payment);
    expect(apr(10000, p)).toBeCloseTo(12, 2);
    expect(apr(9700, p)!).toBeGreaterThan(14);
    expect(apr(0, p)).toBeNull();
  });
  it('adds tax and fees to a car loan', () => {
    expect(carLoanAmount(30000, 3000, 5000, 7, 500)).toBe(24250);
  });
});

describe('shared test cases of the loan calculators', () => {
  for (const slug of ['auto-loan', 'payment', 'amortization', 'personal-loan', 'business-loan', 'student-loan']) {
    const { cases } = JSON.parse(readFileSync(`../tools-spec/vectors/${slug}-calculator.json`, 'utf8')) as { cases: { name: string; input: { args: [number, number, number] }; expected: { result: number } }[] };
    it.each(cases)(`${slug}: $name`, ({ input, expected }) => expect(payment(...input.args)).toBe(expected.result));
  }
});

describe('one-time repayments and car tax bases', () => {
  it('reduces principal and interest with a lump-sum payment', () => {
    const monthly = payment(12000,5,60);
    const base = run(12000,5,monthly,60)!;
    const adjusted = run(12000,5,monthly,60,1000,6)!;
    expect(adjusted.months).toBeLessThan(base.months);
    expect(adjusted.totalInterest).toBeLessThan(base.totalInterest);
    expect(adjusted.rows[5].payment).toBeCloseTo(monthly+1000);
  });
  it('supports sales tax on price before or after trade-in', () => {
    expect(carLoanAmount(30000,3000,5000,7,500,false)).toBe(24600);
  });
});
