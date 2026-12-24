import { describe, expect, it } from 'vitest';
import { csvHeadings } from '@/lib/csv-headings';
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
