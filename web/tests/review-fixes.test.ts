import { describe, expect, it } from 'vitest';
import { csvHeadings } from '@/lib/csv-headings';
import { depositProjection, monthsToDouble, savingsPlan, yearlyRows } from '@/lib/finance/growth';
import { formatAccountMoney } from '@/lib/finance/money';
import { ebayProfit } from '@/lib/finance/seller';

describe('review fixes', () => {
  it('charges the eBay ad fee on the whole sale, shipping and tax included', () => {
    const r = ebayProfit({ price: 40, shipCharged: 5, taxPct: 10, fvfPct: 13.6, tierAbove: 7500, tierPct: 2.35, perOrderLow: 0.3, perOrderHigh: 0.4, adPct: 10, itemCost: 15, shipCost: 5 });
    expect(r.buyerTotal).toBe(49.5);
    expect(r.ads).toBe(4.95);
    expect(r.profit).toBe(12.92);
  });
  it('shows yen without decimals and other currencies with two', () => {
    expect(formatAccountMoney(1234.56, 'en', 'JPY')).toBe('¥1,235');
    expect(formatAccountMoney(1234.5, 'en', 'USD')).toBe('$1,234.50');
  });
  it('translates CSV headings and falls back to English', () => {
    expect(csvHeadings('de', 'month', 'balance')).toEqual(['Monat', 'Saldo']);
    expect(csvHeadings('xx', 'month')).toEqual(['Month']);
  });
});

describe('compound interest plan', () => {
  const base = { start: 1000, apyPct: 5, months: 120, deposit: 100, depositEvery: 1, withdrawal: 0, withdrawalEvery: 1, beginning: false, yearlyIncreasePct: 0 };
  it('matches the plain projection when there are no withdrawals', () => {
    expect(savingsPlan(base).at(-1)!.balance).toBeCloseTo(depositProjection(1000, 5, 120, 100, 1, false).at(-1)!.balance, 6);
  });
  it('raises the deposit each year and never withdraws more than there is', () => {
    const up = savingsPlan({ ...base, apyPct: 0, start: 0, months: 24, yearlyIncreasePct: 10 });
    expect(up.at(-1)!.contributed).toBeCloseTo(2520, 6);
    const out = savingsPlan({ ...base, apyPct: 0, start: 250, months: 4, deposit: 0, withdrawal: 100 });
    expect(out.map((r) => r.payout)).toEqual([100, 100, 50, 0]);
    expect(yearlyRows(up).map((r) => r.contribution)).toEqual([1200, expect.closeTo(1320, 6)]);
    expect(monthsToDouble(0)).toBeNull();
  });
});
