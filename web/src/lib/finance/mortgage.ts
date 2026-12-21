import { loan, MAX_MONTHS, yearlySummary, type YearSummary } from './loan';
import { round2 } from './money';

export type MortgageInput = {
  homePrice: number;
  downPayment: number; // amount, not percent
  annualRate: number; // percent
  years: number;
  propertyTaxPerYear: number;
  insurancePerYear: number;
  hoaPerMonth: number;
};

export type Mortgage = {
  loanAmount: number;
  downPercent: number;
  principalAndInterest: number;
  tax: number;
  insurance: number;
  hoa: number;
  totalMonthly: number;
  totalInterest: number;
  totalLoanPaid: number;
  years: YearSummary[];
};

/** Returns an error message, or null when the numbers can be used. */
export function checkMortgage(i: MortgageInput): string | null {
  if (!(i.homePrice > 0)) return 'Enter the home price.';
  if (i.downPayment < 0 || i.propertyTaxPerYear < 0 || i.insurancePerYear < 0 || i.hoaPerMonth < 0) return 'Amounts cannot be negative.';
  if (i.downPayment >= i.homePrice) return 'The down payment must be less than the home price.';
  if (i.annualRate < 0 || i.annualRate > 50) return 'The interest rate must be between 0% and 50%.';
  if (!(i.years >= 1) || Math.round(i.years * 12) > MAX_MONTHS) return `The loan term must be between 1 and ${MAX_MONTHS / 12} years.`;
  return null;
}

/** Monthly cost of a mortgage: repayment plus property tax, insurance and any HOA fee. */
export function mortgage(i: MortgageInput): Mortgage {
  const loanAmount = round2(i.homePrice - i.downPayment);
  const months = Math.round(i.years * 12);
  const l = loan(loanAmount, i.annualRate, months);
  const tax = round2(i.propertyTaxPerYear / 12);
  const insurance = round2(i.insurancePerYear / 12);
  const hoa = round2(i.hoaPerMonth);
  return {
    loanAmount,
    downPercent: round2((i.downPayment / i.homePrice) * 100),
    principalAndInterest: l.monthly,
    tax,
    insurance,
    hoa,
    totalMonthly: round2(l.monthly + tax + insurance + hoa),
    totalInterest: l.totalInterest,
    totalLoanPaid: l.totalPayment,
    years: yearlySummary(l.rows),
  };
}
