import { round2 } from './money';

/** Balance after `periods`, with interest added each period and deposits made at the end of each period. */
export function futureValue(start: number, deposit: number, ratePct: number, years: number, perYear = 12): number {
  const n = Math.round(years * perYear), i = ratePct / 100 / perYear;
  const grow = (1 + i) ** n;
  return round2(start * grow + (i === 0 ? deposit * n : (deposit * (grow - 1)) / i));
}

/** The monthly deposit that reaches `goal`; 0 when the starting money gets there by itself. */
export function goalDeposit(goal: number, start: number, ratePct: number, years: number): number {
  const n = Math.round(years * 12), i = ratePct / 100 / 12;
  const grow = (1 + i) ** n;
  const short = goal - start * grow;
  if (short <= 0) return 0;
  return round2(i === 0 ? short / n : (short * i) / (grow - 1));
}

/** Months until the balance reaches `goal`, or null if it takes more than 100 years. */
export function monthsToGoal(goal: number, start: number, monthly: number, ratePct: number): number | null {
  const i = ratePct / 100 / 12;
  let balance = start;
  for (let m = 0; m <= 1200; m++) {
    if (balance >= goal - 0.005) return m;
    balance = balance * (1 + i) + monthly;
  }
  return null;
}

/** How long withdrawals of `monthly` last. months is null when the money never runs out. */
export function withdrawal(balance: number, monthly: number, ratePct: number): { months: number | null; total: number | null } {
  const i = ratePct / 100 / 12;
  if (monthly <= balance * i) return { months: null, total: null };
  let left = balance, total = 0;
  for (let m = 1; m <= 1200; m++) {
    left *= 1 + i;
    const take = Math.min(monthly, left);
    left -= take;
    total += take;
    if (left <= 0.005) return { months: m, total: round2(total) };
  }
  return { months: null, total: null };
}

/** A value expressed in today's money. */
export const todaysMoney = (value: number, inflationPct: number, years: number): number => round2(value / (1 + inflationPct / 100) ** years);
