import { round2 } from './money';

/** Balance after `periods`, with interest added each period and deposits made at the end of each period. */
export function futureValue(start: number, deposit: number, ratePct: number, years: number, perYear = 12): number {
  const n = Math.round(years * perYear), i = ratePct / 100 / perYear;
  const grow = (1 + i) ** n;
  return round2(start * grow + (i === 0 ? deposit * n : (deposit * (grow - 1)) / i));
}

/** The monthly deposit that reaches `goal`; 0 when the starting money gets there by itself. */
export function goalDeposit(goal: number, start: number, ratePct: number, years: number): number {
  return requiredDeposit(goal, start, ratePct / 12, Math.round(years * 12), false);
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

/** Smallest whole-cent contribution that reaches a target at the chosen period boundary. */
export function requiredDeposit(goal: number, start: number, periodRatePct: number, periods: number, beginning: boolean): number {
  const rate = periodRatePct / 100;
  const power = Math.exp(periods * Math.log1p(rate));
  const gap = goal - start * power;
  if (gap <= 0) return 0;
  const annuity = rate === 0 ? periods : Math.expm1(periods * Math.log1p(rate)) / rate;
  return Math.ceil((gap / (annuity * (beginning ? 1 + rate : 1))) * 100 - 1e-8) / 100;
}

export type WithdrawalPlan = {
  status: 'depleted' | 'indefinite' | 'beyond';
  months: number | null;
  rows: import('./growth').GrowthPeriod[];
};

export function withdrawalPlan(start: number, amount: number, monthlyRatePct: number, beginning: boolean): WithdrawalPlan {
  const rate = monthlyRatePct / 100;
  const threshold = Math.max(0, beginning ? start * rate / (1 + rate) : start * rate);
  const indefinite = amount === 0 || (rate >= 0 && amount <= threshold);
  let balance = start;
  let total = 0;
  const rows: WithdrawalPlan['rows'] = [];
  if (start === 0) return { status: 'depleted', months: 0, rows };
  for (let period = 1; period <= 1200; period++) {
    let payout = 0;
    if (beginning) {
      payout = Math.min(amount, balance);
      balance -= payout;
    }
    const gain = balance * rate;
    balance += gain;
    if (!beginning) {
      payout = Math.min(amount, balance);
      balance -= payout;
    }
    total += payout;
    rows.push({ period, contribution: 0, gain, contributed: start, balance, payout, paidOut: total });
    if (balance <= 0.005 && !indefinite) return { status: 'depleted', months: period, rows };
    if (!Number.isFinite(balance) || balance > 1e15) break;
  }
  return { status: indefinite ? 'indefinite' : 'beyond', months: null, rows };
}
