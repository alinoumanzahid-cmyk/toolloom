import { round2 } from './money';

export type CashBackRow = { spend: number; ratePct: number };

/** Yearly cash back from monthly spending, after the card's yearly fee. */
export function cashBack(rows: CashBackRow[], annualFee: number, bonus: number) {
  const monthlySpend = rows.reduce((sum, r) => sum + r.spend, 0);
  const monthly = rows.reduce((sum, r) => sum + (r.spend * r.ratePct) / 100, 0);
  const yearly = monthly * 12;
  const net = yearly - annualFee;
  return {
    monthly: round2(monthly),
    yearly: round2(yearly),
    net: round2(net),
    firstYear: round2(net + bonus),
    effectivePct: monthlySpend > 0 ? (net / (monthlySpend * 12)) * 100 : 0,
    /** Monthly spend, in the same mix, at which cash back pays for the fee. Null when nothing is earned. */
    breakEvenSpend: monthly > 0 ? round2(annualFee / 12 / (monthly / monthlySpend)) : null,
  };
}

export const DENOMINATIONS: Record<string, { notes: number[]; coins: number[] }> = {
  USD: { notes: [100, 50, 20, 10, 5, 2, 1], coins: [1, 0.5, 0.25, 0.1, 0.05, 0.01] },
  EUR: { notes: [500, 200, 100, 50, 20, 10, 5], coins: [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01] },
  GBP: { notes: [50, 20, 10, 5], coins: [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01] },
  PKR: { notes: [5000, 1000, 500, 100, 75, 50, 20, 10], coins: [10, 5, 2, 1] },
  INR: { notes: [500, 200, 100, 50, 20, 10], coins: [20, 10, 5, 2, 1] },
  CAD: { notes: [100, 50, 20, 10, 5], coins: [2, 1, 0.25, 0.1, 0.05] },
  AUD: { notes: [100, 50, 20, 10, 5], coins: [2, 1, 0.5, 0.2, 0.1, 0.05] },
  AED: { notes: [1000, 500, 200, 100, 50, 20, 10, 5], coins: [1, 0.5, 0.25] },
  SAR: { notes: [500, 200, 100, 50, 20, 10, 5], coins: [2, 1, 0.5, 0.25, 0.1, 0.05, 0.01] },
  JPY: { notes: [10000, 5000, 2000, 1000], coins: [500, 100, 50, 10, 5, 1] },
};

/** Adds up counted notes and coins, working in cents so that coins never drift. */
export function countMoney(items: { value: number; count: number; coin: boolean }[]) {
  let cents = 0, notes = 0, coins = 0;
  for (const item of items) {
    cents += Math.round(item.value * 100) * item.count;
    if (item.coin) coins += item.count; else notes += item.count;
  }
  return { total: cents / 100, notes, coins };
}

export const SCALE_UNITS = { units: 1, thousand: 1e3, lakh: 1e5, million: 1e6, crore: 1e7, billion: 1e9, trillion: 1e12 } as const;
export type ScaleUnit = keyof typeof SCALE_UNITS;

export const convertScale = (value: number, from: ScaleUnit, to: ScaleUnit): number =>
  Number(((value * SCALE_UNITS[from]) / SCALE_UNITS[to]).toPrecision(15));

export const SQFT_PER_SQM = 10.763910416709722;

export function areaPrice(price: number, area: number, unit: 'sqft' | 'sqm') {
  const sqft = unit === 'sqft' ? area : area * SQFT_PER_SQM;
  return { perSqft: price / sqft, perSqm: (price / sqft) * SQFT_PER_SQM };
}
