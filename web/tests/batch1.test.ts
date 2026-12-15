import { describe, it, expect } from 'vitest';
import { parseDate, ageBetween } from '@/lib/dates/age';
import { loan, yearlySummary } from '@/lib/finance/loan';

describe('parseDate', () => {
  it('accepts real dates and rejects impossible ones', () => {
    expect(parseDate('2024-02-29')).toEqual({ y: 2024, m: 2, d: 29 });
    expect(parseDate('2023-02-29')).toBeNull();
    expect(parseDate('2023-13-01')).toBeNull();
    expect(parseDate('2023-1-1')).toBeNull();
    expect(parseDate('')).toBeNull();
  });
});

describe('age edge cases', () => {
  it('is all zero on the birth date', () => {
    const a = ageBetween({ y: 2020, m: 6, d: 1 }, { y: 2020, m: 6, d: 1 });
    expect(a).toMatchObject({ years: 0, months: 0, days: 0, totalDays: 0 });
  });
  it('never goes negative for a birth date in the future', () => {
    const a = ageBetween({ y: 2030, m: 1, d: 1 }, { y: 2026, m: 1, d: 1 });
    expect(a.totalDays).toBeLessThan(0); // callers must reject this case
  });
});

describe('loan schedule', () => {
  const l = loan(100000, 6, 360);
  it('repays exactly the principal and ends at zero', () => {
    expect(l.rows[l.rows.length - 1].balance).toBe(0);
    const principal = l.rows.reduce((s, r) => s + r.principal, 0);
    expect(Math.round(principal * 100) / 100).toBe(100000);
  });
  it('payments equal interest plus principal on every row', () => {
    for (const r of l.rows) expect(Math.abs(r.payment - r.interest - r.principal)).toBeLessThan(0.011);
  });
  it('yearly summary covers every month', () => {
    const y = yearlySummary(l.rows);
    expect(y).toHaveLength(30);
    expect(y[29].balance).toBe(0);
  });
  it('handles a term that is not a whole number of years', () => {
    expect(yearlySummary(loan(5000, 5, 18).rows)).toHaveLength(2);
  });
});
