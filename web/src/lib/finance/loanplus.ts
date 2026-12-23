import { round2 } from './money';
import type { LoanRow } from './loan';

export const LOAN_MONTHS_MAX = 600;

/** The equal monthly payment that clears `principal` in `months`. */
export function payment(principal: number, annualRate: number, months: number): number {
  const r = annualRate / 1200;
  return round2(r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months));
}

export type Run = { rows: LoanRow[]; months: number; totalInterest: number; totalPaid: number };

/**
 * Pays `monthly` until the balance is zero. With `lastMonth`, whatever is left is paid in that month.
 * Returns null when the payment does not cover the interest, or would take more than 100 years.
 */
export function run(principal: number, annualRate: number, monthly: number, lastMonth?: number, lumpSum = 0, lumpMonth = 1): Run | null {
  const r = annualRate / 1200;
  let balance = principal;
  const rows: LoanRow[] = [];
  while (balance > 0) {
    if (rows.length >= 1200) return null;
    const month = rows.length + 1;
    const interest = round2(balance * r);
    const scheduled = monthly + (month === lumpMonth ? lumpSum : 0);
    if (scheduled <= interest) return null;
    let paid = round2(scheduled - interest);
    if (paid >= balance || month === lastMonth) paid = balance;
    balance = round2(balance - paid);
    rows.push({ month, payment: round2(paid + interest), interest, principal: paid, balance });
  }
  const sum = (f: (x: LoanRow) => number) => round2(rows.reduce((s, x) => s + f(x), 0));
  return { rows, months: rows.length, totalInterest: sum((x) => x.interest), totalPaid: sum((x) => x.payment) };
}

/** The yearly rate (%) that makes the payments worth `received` today: the APR when fees are taken from a loan. */
export function apr(received: number, payments: number[]): number | null {
  if (received <= 0 || payments.reduce((s, p) => s + p, 0) < received) return null;
  const value = (m: number) => payments.reduce((s, p, i) => s + p / (1 + m) ** (i + 1), 0);
  let lo = 0, hi = 1;
  if (value(hi) > received) return null;
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (value(mid) > received) lo = mid; else hi = mid; }
  return lo * 1200;
}

/** Amount borrowed for a car. Sales tax is charged on the price after the trade-in. */
export const carLoanAmount = (price: number, down: number, tradeIn: number, taxPct: number, fees: number, taxAfterTrade = true) =>
  round2(price + (Math.max(price - (taxAfterTrade ? tradeIn : 0), 0) * taxPct) / 100 + fees - down - tradeIn);
