import { payment } from './loanplus';
import { round2 } from './money';

/** Finds x where f(x) = 0 between lo and hi, or null when the ends do not straddle zero. */
function solve(f: (x: number) => number, lo: number, hi: number): number | null {
  let a = f(lo);
  const b = f(hi);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  if (a === 0) return lo;
  if (b === 0) return hi;
  if (a > 0 === b > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2, v = f(mid);
    if (Number.isNaN(v)) return null;
    if (v > 0 === a > 0) { lo = mid; a = v; } else hi = mid;
  }
  return (lo + hi) / 2;
}

// Time value of money. i is the rate per period (not %), payments are made at the end of each period.
const growth = (i: number, n: number) => (1 + i) ** n;
const annuity = (i: number, n: number) => (i === 0 ? n : (growth(i, n) - 1) / i);
export const futureValue = (pv: number, pmt: number, i: number, n: number, beginning = false) => pv * growth(i, n) + pmt * annuity(i, n) * (beginning ? 1 + i : 1);
export const presentValue = (fv: number, pmt: number, i: number, n: number, beginning = false) => (fv - pmt * annuity(i, n) * (beginning ? 1 + i : 1)) / growth(i, n);
export const periodPayment = (fv: number, pv: number, i: number, n: number, beginning = false) => (fv - pv * growth(i, n)) / (annuity(i, n) * (beginning ? 1 + i : 1));
export function periodCount(fv: number, pv: number, pmt: number, i: number, beginning = false): number | null {
  if (fv === pv) return 0;
  const effectivePayment = beginning ? pmt * (1 + i) : pmt;
  const n = i === 0 ? (fv - pv) / pmt : Math.log((fv * i + effectivePayment) / (pv * i + effectivePayment)) / Math.log1p(i);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
export const periodRate = (fv: number, pv: number, pmt: number, n: number, beginning = false): number | null => solve((i) => futureValue(pv, pmt, i, n, beginning) - fv, 0, 1);

/** The yearly rate (%) of a loan, from what was borrowed and what is paid each month. */
export function loanRate(amount: number, monthly: number, months: number): number | null {
  if (amount <= 0 || monthly < 0 || !Number.isInteger(months) || months <= 0 || monthly * months < amount) return null;
  if (monthly * months === amount) return 0;
  const r = solve((m) => (m === 0 ? monthly * months : (monthly * (1 - (1 + m) ** -months)) / m) - amount, 0, 1);
  return r === null ? null : r * 1200;
}

export const simpleInterest = (principal: number, ratePct: number, years: number) => round2((principal * ratePct * years) / 100);

/** APR of a loan where some fees are added to the loan and some are paid at the start. */
export function loanApr(amount: number, ratePct: number, months: number, addedFees: number, paidFees: number) {
  const monthly = payment(amount + addedFees, ratePct, months);
  const rate = paidFees >= amount ? null : loanRate(amount - paidFees, monthly, months);
  return { monthly, apr: rate, totalPaid: round2(monthly * months + paidFees) };
}

/** Value today of a series of cash flows; the first one is now, the rest one period apart. */
export const npv = (rate: number, flows: number[]) => flows.reduce((s, c, k) => s + c / (1 + rate) ** k, 0);

/** Internal rate of return (%), or null when the cash flows never break even. */
export function irr(flows: number[]): number | null {
  if (flows.length < 2 || !flows.some((c) => c > 0) || !flows.some((c) => c < 0)) return null;
  // Scan upwards so the rate closest to everyday values is found first.
  const points = [-0.99, -0.75, -0.5, -0.25, -0.1, 0, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1, 2, 5, 10];
  for (let k = 1; k < points.length; k++) {
    const r = solve((x) => npv(x, flows), points[k - 1], points[k]);
    if (r !== null) return r * 100;
  }
  return null;
}

export function bondPrice(face: number, couponPct: number, yieldPct: number, years: number, perYear: number): number {
  const n = Math.round(years * perYear), y = yieldPct / 100 / perYear, coupon = (face * couponPct) / 100 / perYear;
  return coupon * (y === 0 ? n : (1 - (1 + y) ** -n) / y) + face * (1 + y) ** -n;
}
export function bondYield(face: number, couponPct: number, price: number, years: number, perYear: number): number | null {
  return solve((y) => bondPrice(face, couponPct, y, years, perYear) - price, -0.99 * perYear * 100, 1000);
}

export function cashFlowSignChanges(flows: number[]): number {
  const nonzero = flows.filter(value => value !== 0);
  return nonzero.filter((value, index) => index > 0 && Math.sign(value) !== Math.sign(nonzero[index - 1])).length;
}
