import { describe, it, expect } from 'vitest';
import { dateDifference, weekdaysBetween } from '@/lib/dates/diff';
import { parseDate, type YMD } from '@/lib/dates/age';
import { charStats, limitStatus } from '@/lib/text/chars';
import { priceFromMargin, priceFromMarkup, profit } from '@/lib/finance/profit';

const D = (s: string): YMD => parseDate(s)!;

describe('date difference', () => {
  it('weekdays match a day-by-day count across many ranges', () => {
    for (let i = 0; i < 60; i++) {
      const a = D('2026-01-01');
      const start = Date.UTC(2026, 0, 1); const end = new Date(start + i * 86400000);
      const to = { y: end.getUTCFullYear(), m: end.getUTCMonth() + 1, d: end.getUTCDate() };
      let n = 0;
      for (let t = start; t < end.getTime(); t += 86400000) { const w = new Date(t).getUTCDay(); if (w !== 0 && w !== 6) n++; }
      expect(weekdaysBetween(a, to)).toBe(n);
    }
  });
  it('same day is zero and order is swapped', () => {
    expect(dateDifference(D('2026-03-03'), D('2026-03-03')).totalDays).toBe(0);
    const r = dateDifference(D('2026-12-15'), D('2026-12-01'));
    expect(r.swapped).toBe(true);
    expect(r.totalDays).toBe(14);
  });
});

describe('character counter', () => {
  it('counts emoji and accents once', () => {
    expect(charStats('é😀').characters).toBe(2);
    expect(charStats('é😀').letters).toBe(1);
  });
  it('handles huge input', () => expect(charStats('a '.repeat(200000)).characters).toBe(400000));
  it('limit status', () => expect(limitStatus(5, 3)).toEqual({ remaining: -2, over: true }));
});

describe('profit margin', () => {
  it('margin and markup are consistent', () => {
    for (const cost of [10, 25.5, 99.99]) for (const m of [5, 33, 70]) {
      const { price } = priceFromMargin(cost, m);
      expect(profit(cost, price).margin!).toBeCloseTo(m, 0);
    }
  });
  it('markup of 100% doubles the price', () => expect(priceFromMarkup(40, 100).price).toBe(80));
  it('handles zeros', () => {
    expect(profit(0, 0)).toEqual({ profit: 0, margin: null, markup: null });
  });
});
