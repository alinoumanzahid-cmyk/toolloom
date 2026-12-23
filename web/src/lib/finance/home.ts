import { payment, run } from './loanplus';
import { round2 } from './money';

/** The loan a monthly payment can carry. */
export function loanFromPayment(monthly: number, ratePct: number, months: number): number {
  const r = ratePct / 1200;
  return r === 0 ? monthly * months : (monthly * (1 - (1 + r) ** -months)) / r;
}

export type AffordInput = { income: number; debts: number; down: number; ratePct: number; years: number; taxPct: number; insurance: number; housingPct: number; totalPct: number; hoa?: number };

/**
 * The dearest home the two debt-to-income limits allow. Property tax is a yearly percentage of the
 * price and insurance a yearly amount, so the price appears on both sides and is solved for.
 */
export function affordability(a: AffordInput) {
  const budget = Math.min((a.income / 12) * (a.housingPct / 100), (a.income / 12) * (a.totalPct / 100) - a.debts);
  const months = Math.round(a.years * 12);
  const perUnit = loanFromPayment(1, a.ratePct, months); // loan per 1 of monthly payment
  const free = budget - a.insurance / 12 - (a.hoa ?? 0);
  // budget = (price - down) / perUnit + price * taxPct / 1200 + insurance / 12
  const price = (free + a.down / perUnit) / (1 / perUnit + a.taxPct / 1200);
  if (!(free > 0) || !(price > a.down)) return null;
  const loan = price - a.down;
  return { price: round2(price), loan: round2(loan), monthly: round2(budget), principalInterest: payment(loan, a.ratePct, months) };
}

export function rentBudget(income: number, debts: number, pct: number, utilities = 0) {
  const monthly = income / 12;
  return { rent: round2(Math.max(0, Math.min((monthly * pct) / 100, monthly - debts) - utilities)), share: pct };
}

export type PropertyInput = { price: number; down: number; closing: number; ratePct: number; years: number; rent: number; vacancyPct: number; expenses: number };

/** Returns of a rental property. Rent and expenses are monthly. */
export function rental(p: PropertyInput) {
  const loan = Math.max(0, p.price - p.down);
  const mortgage = loan > 0 ? payment(loan, p.ratePct, Math.round(p.years * 12)) : 0;
  const noi = (p.rent * (1 - p.vacancyPct / 100) - p.expenses) * 12;
  const cashFlow = noi - mortgage * 12;
  const invested = p.down + p.closing;
  return {
    mortgage,
    noi: round2(noi),
    cashFlow: round2(cashFlow),
    capRate: (noi / p.price) * 100,
    cashOnCash: invested > 0 ? (cashFlow / invested) * 100 : null,
    breakEvenRent: p.vacancyPct < 100 ? (p.expenses + mortgage) / (1 - p.vacancyPct / 100) : null,
  };
}

/** A car (or equipment) lease: depreciation plus a finance charge on the money factor (APR / 2400). */
export function lease(price: number, down: number, residual: number, ratePct: number, months: number, taxPct: number, upfrontFees = 0) {
  const cap = price - down;
  const depreciation = (cap - residual) / months;
  const finance = (cap + residual) * (ratePct / 2400);
  const monthly = (depreciation + finance) * (1 + taxPct / 100);
  return { monthly: round2(monthly), depreciation: round2(depreciation), finance: round2(finance), total: round2(round2(monthly) * months + down + upfrontFees) };
}

/** Paying off a card balance at a fixed monthly amount, or the amount needed to finish in `months`. */
export const cardPayoff = (balance: number, ratePct: number, monthly: number) => run(balance, ratePct, monthly);

export type Debt = { balance: number; ratePct: number; monthly: number };

export function consolidate(debts: Debt[], ratePct: number, months: number, feePct: number, financeFee = true) {
  let total = 0, oldMonthly = 0, oldInterest = 0, oldMonths = 0;
  for (const d of debts) {
    const r = run(d.balance, d.ratePct, d.monthly);
    if (!r) return null; // a payment that never clears that debt
    total += d.balance; oldMonthly += d.monthly; oldInterest += r.totalInterest; oldMonths = Math.max(oldMonths, r.months);
  }
  const fee = round2((total * feePct) / 100);
  const financed = total + (financeFee ? fee : 0);
  const monthly = payment(financed, ratePct, months);
  const r = run(financed, ratePct, monthly, months);
  if (!r) return null;
  const newCost = round2(r.totalInterest + fee);
  return { total: round2(total), fee, oldMonthly: round2(oldMonthly), oldInterest: round2(oldInterest), oldMonths, monthly, newCost, saving: round2(oldInterest - newCost), rows: r.rows, totalPaid: r.totalPaid + (financeFee ? 0 : fee) };
}
