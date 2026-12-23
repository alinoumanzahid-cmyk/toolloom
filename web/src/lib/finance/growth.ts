import { round2 } from './money';

export const dailyCompound = (start: number, ratePct: number, days: number): number => round2(start * (1 + ratePct / 100 / 365) ** days);

/** Annual percentage yield, in %, of a yearly rate added `perYear` times a year. */
export const apy = (ratePct: number, perYear: number): number => Math.expm1(perYear * Math.log1p(ratePct / 100 / perYear)) * 100;

/** Money market balance when the bank quotes an APY; deposits are made at the end of each month. */
export function mmaBalance(start: number, monthly: number, apyPct: number, years: number): number {
  const n = Math.round(years * 12), i = (1 + apyPct / 100) ** (1 / 12) - 1;
  const grow = (1 + i) ** n;
  return round2(start * grow + (i === 0 ? monthly * n : (monthly * (grow - 1)) / i));
}

/** Systematic investment plan: the same amount at the start of each month. */
export function sipValue(monthly: number, ratePct: number, years: number): number {
  const n = Math.round(years * 12), i = ratePct / 100 / 12;
  return round2(i === 0 ? monthly * n : ((monthly * ((1 + i) ** n - 1)) / i) * (1 + i));
}

export function stockAverage(lots: { shares: number; price: number }[]): { shares: number; cost: number; average: number } | null {
  const shares = lots.reduce((t, l) => t + l.shares, 0);
  if (shares <= 0) return null;
  const cost = lots.reduce((t, l) => t + l.shares * l.price, 0);
  return { shares: Math.round(shares * 1e6) / 1e6, cost: round2(cost), average: round2(cost / shares) };
}

/** Balance after each period when the whole balance earns the same return every period. */
export const compounding = (start: number, gainPct: number, periods: number): number[] =>
  Array.from({ length: periods }, (_, k) => round2(start * (1 + gainPct / 100) ** (k + 1)));

export type GrowthPeriod = {
  period: number;
  contribution: number;
  gain: number;
  contributed: number;
  balance: number;
  payout: number;
  paidOut: number;
};

/** Fixed-return projection. Contributions occur every interval, before or after that period's return. */
export function growthProjection(
  start: number, gainPct: number, periods: number, contribution: number, interval: number, beginning: boolean, reinvestPct = 100, annualStepPct = 0,
): GrowthPeriod[] {
  let balance = start;
  let contributed = start;
  let paidOut = 0;
  const rate = gainPct / 100;

  return Array.from({ length: periods }, (_, index) => {
    const period = index + 1;
    const deposit = (beginning ? index : period) % interval === 0
      ? contribution * (1 + annualStepPct / 100) ** Math.floor(index / 12) : 0;
    const gain = (balance + (beginning ? deposit : 0)) * rate;
    const payout = Math.max(0, gain) * (1 - reinvestPct / 100);
    contributed += deposit;
    paidOut += payout;
    balance += deposit + gain - payout;
    return { period, contribution: deposit, gain, contributed, balance, payout, paidOut };
  });
}

/** Nominal annual rate corresponding to an effective annual yield. */
export const aprFromApy = (apyPct: number, perYear: number): number =>
  Math.expm1(Math.log1p(apyPct / 100) / perYear) * perYear * 100;

/** Account growth using an effective annual yield and deposits on exact month boundaries. */
export function depositProjection(
  start: number, apyPct: number, months: number, contribution: number, interval: number, beginning: boolean,
): GrowthPeriod[] {
  const monthlyRate = Math.expm1(Math.log1p(apyPct / 100) / 12) * 100;
  return growthProjection(start, monthlyRate, months, contribution, interval, beginning);
}

/** Calendar day numbers on which interest accrues. Weekday-only mode uses the supplied UTC date. */
export function compoundDays(days: number, startDate: string, weekdaysOnly: boolean): number[] {
  const dayNumbers = Array.from({ length: days }, (_, index) => index + 1);
  if (!weekdaysOnly) return dayNumbers;
  const start = new Date(startDate + 'T00:00:00Z').getTime();
  if (!Number.isFinite(start)) return [];
  return dayNumbers.filter(day => {
    const weekday = new Date(start + (day - 1) * 86400000).getUTCDay();
    return weekday !== 0 && weekday !== 6;
  });
}

/** Monthly investing with a fixed nominal annual return and optional annual step-up. */
export function sipProjection(
  initial: number, monthlyRatePct: number, months: number, deposit: number, interval: number,
  beginning: boolean, annualStepPct: number,
): GrowthPeriod[] {
  return growthProjection(initial, monthlyRatePct, months, deposit, interval, beginning, 100, annualStepPct);
}

export type StockLot = { shares: number; price: number; fee: number };

export function stockPosition(lots: StockLot[], sellFee: number) {
  const shares = lots.reduce((sum, lot) => sum + lot.shares, 0);
  const purchaseFees = lots.reduce((sum, lot) => sum + lot.fee, 0);
  const cost = lots.reduce((sum, lot) => sum + lot.shares * lot.price + lot.fee, 0);
  return shares > 0 ? { shares, purchaseFees, cost, average: cost / shares, breakEven: (cost + sellFee) / shares } : null;
}
