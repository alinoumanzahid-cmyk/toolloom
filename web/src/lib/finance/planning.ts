import { payment } from './loanplus';
import { round2 } from './money';

export type Method = 'straight' | 'declining200' | 'declining150' | 'syd';

/** Yearly depreciation. Declining balance switches to straight line when that is larger, and never goes below salvage. */
export function depreciation(cost: number, salvage: number, life: number, method: Method) {
  const rows: { year: number; expense: number; accumulated: number; value: number }[] = [];
  let value = cost;
  for (let year = 1; year <= life; year++) {
    const left = life - year + 1;
    let expense: number;
    if (method === 'straight') expense = (cost - salvage) / life;
    else if (method === 'syd') expense = ((cost - salvage) * left) / ((life * (life + 1)) / 2);
    else expense = Math.max((value * (method === 'declining200' ? 2 : 1.5)) / life, (value - salvage) / left);
    expense = year === life ? round2(value - salvage) : Math.min(round2(expense), round2(value - salvage));
    value = round2(value - expense);
    rows.push({ year, expense, accumulated: round2(cost - value), value });
  }
  return rows;
}

export const NEEDS = ['housing', 'utilities', 'food', 'transport', 'health', 'debt'] as const;
export const WANTS = ['fun', 'other'] as const;

/** Monthly budget compared with the 50 / 30 / 20 guide. */
export function budget(income: number, spend: Record<string, number>) {
  const sum = (keys: readonly string[]) => keys.reduce((t, k) => t + (spend[k] ?? 0), 0);
  const needs = sum(NEEDS), wants = sum(WANTS), saving = spend.saving ?? 0;
  const share = (x: number) => (income > 0 ? (x / income) * 100 : 0);
  return { needs, wants, saving, spent: round2(needs + wants + saving), left: round2(income - needs - wants - saving), needsPct: share(needs), wantsPct: share(wants), savePct: share(Math.max(0, income - needs - wants)) };
}

/** Cash back with the normal rate against the low rate with no cash back. */
export function cashBackOrLowRate(price: number, down: number, cashBack: number, normalPct: number, lowPct: number, months: number) {
  const side = (amount: number, rate: number) => {
    const monthly = payment(amount, rate, months);
    return { amount: round2(amount), monthly, total: round2(monthly * months + down) };
  };
  const cash = side(Math.max(0, price - down - cashBack), normalPct), low = side(Math.max(0, price - down), lowPct);
  return { cash, low, saving: round2(Math.abs(cash.total - low.total)), better: cash.total <= low.total ? ('cash' as const) : ('low' as const) };
}

/** The level payment a sum can pay for a number of periods, made at the end of each. */
export const annuityPayment = (sum: number, ratePct: number, perYear: number, years: number) => payment(sum, (ratePct * 12) / perYear, Math.round(years * perYear));

/** How many periods a fixed payout lasts, or null when the growth alone covers it forever. */
export function payoutPeriods(sum: number, ratePct: number, perYear: number, amount: number): number | null {
  const i = ratePct / 100 / perYear;
  if (i === 0) return sum / amount;
  return amount <= sum * i ? null : -Math.log(1 - (sum * i) / amount) / Math.log(1 + i);
}

/**
 * Roth IRA against an ordinary taxed account. Deposits come at the end of each year. The Roth grows
 * untaxed; the other account pays tax on each year's gain.
 */
export function rothIra(balance: number, yearly: number, ratePct: number, years: number, taxPct: number) {
  let roth = balance, taxed = balance;
  const r = ratePct / 100;
  for (let y = 0; y < years; y++) {
    roth = roth * (1 + r) + yearly;
    taxed = taxed * (1 + r * (1 - taxPct / 100)) + yearly;
  }
  return { roth: round2(roth), taxed: round2(taxed), paidIn: round2(balance + yearly * years), advantage: round2(roth - taxed) };
}
