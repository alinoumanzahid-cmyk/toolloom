import { round2 } from './money';

export type LoanRow = { month: number; payment: number; interest: number; principal: number; balance: number };

export type Loan = {
  monthly: number;
  totalPayment: number;
  totalInterest: number;
  rows: LoanRow[];
};

export const MAX_MONTHS = 600;

/** Equal monthly payments. The last payment is adjusted so the balance ends at exactly zero. */
export function loan(principal: number, annualRate: number, months: number): Loan {
  const r = annualRate / 12 / 100;
  const monthly = r === 0 ? round2(principal / months) : round2((principal * r * (1 + r) ** months) / ((1 + r) ** months - 1));
  let balance = principal;
  const rows: LoanRow[] = [];
  for (let i = 1; i <= months; i++) {
    const interest = round2(balance * r);
    const last = i === months;
    const principalPaid = last ? balance : round2(monthly - interest);
    const payment = last ? round2(principalPaid + interest) : monthly;
    balance = round2(balance - principalPaid);
    rows.push({ month: i, payment, interest, principal: principalPaid, balance });
  }
  return {
    monthly,
    totalPayment: round2(rows.reduce((s, x) => s + x.payment, 0)),
    totalInterest: round2(rows.reduce((s, x) => s + x.interest, 0)),
    rows,
  };
}

export type YearSummary = { year: number; payment: number; interest: number; principal: number; balance: number };

export function yearlySummary(rows: LoanRow[]): YearSummary[] {
  const out: YearSummary[] = [];
  for (const r of rows) {
    const year = Math.ceil(r.month / 12);
    let y = out[year - 1];
    if (!y) out[year - 1] = y = { year, payment: 0, interest: 0, principal: 0, balance: 0 };
    y.payment = round2(y.payment + r.payment);
    y.interest = round2(y.interest + r.interest);
    y.principal = round2(y.principal + r.principal);
    y.balance = r.balance;
  }
  return out;
}
