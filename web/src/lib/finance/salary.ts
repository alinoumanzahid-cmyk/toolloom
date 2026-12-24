import { round2 } from './money';

export type Period = 'hour' | 'day' | 'week' | 'fortnight' | 'month' | 'year';
export const PERIODS: { id: Period; label: string }[] = [
  { id: 'hour', label: 'Hour' }, { id: 'day', label: 'Day' }, { id: 'week', label: 'Week' },
  { id: 'fortnight', label: 'Fortnight (2 weeks)' }, { id: 'month', label: 'Month' }, { id: 'year', label: 'Year' },
];

export type SalaryResult = { hourly: number; daily: number; weekly: number; fortnightly: number; monthly: number; yearly: number };

/** Pay for one period turned into every other period. All three schedule values must be above zero. */
export function salary(amount: number, period: Period, hoursPerWeek: number, daysPerWeek: number, weeksPerYear: number, additionalAnnual = 0): SalaryResult {
  const annual = {
    hour: amount * hoursPerWeek * weeksPerYear,
    day: amount * daysPerWeek * weeksPerYear,
    week: amount * weeksPerYear,
    fortnight: amount * (weeksPerYear / 2),
    month: amount * 12,
    year: amount,
  }[period] + additionalAnnual;
  return {
    hourly: round2(annual / (hoursPerWeek * weeksPerYear)),
    daily: round2(annual / (daysPerWeek * weeksPerYear)),
    weekly: round2(annual / weeksPerYear),
    fortnightly: round2(annual / (weeksPerYear / 2)),
    monthly: round2(annual / 12),
    yearly: round2(annual),
  };
}

export type TakeHome = { tax: number; deductions: number; net: number; monthly: number; weekly: number };

/** Flat-rate estimate: yearly pay minus a tax percentage, a percentage of other deductions and a fixed yearly amount. */
export function takeHome(gross: number, taxPercent: number, deductionPercent: number, fixed: number): TakeHome {
  const net = gross * (1 - taxPercent / 100 - deductionPercent / 100) - fixed;
  return {
    tax: round2((gross * taxPercent) / 100),
    deductions: round2((gross * deductionPercent) / 100 + fixed),
    net: round2(net),
    monthly: round2(net / 12),
    weekly: round2(net / 52),
  };
}
