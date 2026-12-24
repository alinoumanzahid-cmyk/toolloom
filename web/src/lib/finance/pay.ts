import { round2 } from './money';

export type PayPeriods = { yearly: number; monthly: number; semiMonthly: number; biweekly: number; weekly: number; daily: number };

/** A year's pay shown for each usual pay period. */
export function payPeriods(yearly: number, weeks: number, days: number): PayPeriods {
  return {
    yearly: round2(yearly), monthly: round2(yearly / 12), semiMonthly: round2(yearly / 24),
    biweekly: round2((yearly / weeks) * 2), weekly: round2(yearly / weeks), daily: round2(yearly / (weeks * days)),
  };
}

/** Yearly pay from an hourly rate; overtime hours each week are paid at `multiplier` times the rate. */
export const hourlyToSalary = (rate: number, hours: number, weeks: number, days: number, overtimeHours = 0, multiplier = 1.5): PayPeriods =>
  payPeriods(rate * (hours + overtimeHours * multiplier) * weeks, weeks, days);

/**
 * Hourly pay from a salary. `hourly` uses all paid hours; `worked` uses only the hours actually worked once
 * paid days off are taken out.
 */
export function salaryToHourly(yearly: number, hours: number, weeks: number, days: number, daysOff: number) {
  const paidHours = hours * weeks;
  const workedHours = paidHours - daysOff * (hours / days);
  return { ...payPeriods(yearly, weeks, days), hourly: round2(yearly / paidHours), worked: workedHours > 0 ? round2(yearly / workedHours) : null };
}

/** One week's pay with overtime and double-time hours. */
export function overtime(rate: number, regularHours: number, overtimeHours: number, multiplier: number, doubleHours = 0) {
  const overtimeRate = round2(rate * multiplier);
  const regular = round2(rate * regularHours);
  const overtimePay = round2(overtimeRate * overtimeHours);
  const doublePay = round2(rate * 2 * doubleHours);
  return { overtimeRate, regular, overtimePay, doublePay, total: round2(regular + overtimePay + doublePay) };
}

export function timeAndAHalf(rate: number, hours: number) {
  const half = round2(rate * 1.5);
  return { half, double: round2(rate * 2), pay: round2(half * hours), extra: round2((half - rate) * hours) };
}

export type RaiseBy = 'percent' | 'amount' | 'newPay';

/** A raise on any pay figure. `real` is the percentage change after inflation. */
export function payRaise(current: number, value: number, by: RaiseBy, inflationPct = 0) {
  const next = by === 'percent' ? current * (1 + value / 100) : by === 'amount' ? current + value : value;
  const percent = (next / current - 1) * 100;
  return { next: round2(next), increase: round2(next - current), percent, real: ((1 + percent / 100) / (1 + inflationPct / 100) - 1) * 100 };
}
