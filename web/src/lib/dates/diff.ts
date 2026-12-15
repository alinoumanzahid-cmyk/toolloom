import { ageBetween, daysBetween, type YMD } from './age';

export type DateDiff = {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  totalWeeks: number;
  remainderDays: number;
  weekdays: number;
  swapped: boolean;
};

const dow = (t: YMD): number => new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay();

/** Number of Monday-to-Friday days from `a` up to, but not including, `b`. */
export function weekdaysBetween(a: YMD, b: YMD): number {
  const total = daysBetween(a, b);
  const full = Math.floor(total / 7);
  let count = full * 5;
  const start = dow(a);
  for (let i = 0; i < total % 7; i++) {
    const d = (start + i) % 7;
    if (d !== 0 && d !== 6) count++;
  }
  return count;
}

export function dateDifference(from: YMD, to: YMD): DateDiff {
  const swapped = daysBetween(from, to) < 0;
  const [a, b] = swapped ? [to, from] : [from, to];
  const age = ageBetween(a, b);
  return {
    years: age.years,
    months: age.months,
    days: age.days,
    totalMonths: age.totalMonths,
    totalDays: age.totalDays,
    totalWeeks: age.totalWeeks,
    remainderDays: age.totalDays % 7,
    weekdays: weekdaysBetween(a, b),
    swapped,
  };
}
