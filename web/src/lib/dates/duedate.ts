// Pregnancy due date using Naegele's rule: 280 days from the first day of the last period, moved by the cycle length.
const DAY = 86_400_000;
const parse = (iso: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
};
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export const addDays = (isoDate: string, days: number): string => iso(parse(isoDate)! + days * DAY);

export type DueDateResult = { dueDate: string; weeks: number; days: number; totalDays: number; trimester: 1 | 2 | 3; daysLeft: number; conception: string };

export function checkDueDate(lmp: string, cycle: number, today: string): string {
  if (parse(lmp) === null) return 'Enter the first day of your last period.';
  if (!Number.isInteger(cycle) || cycle < 20 || cycle > 45) return 'The cycle length must be a whole number from 20 to 45 days.';
  if (parse(lmp)! > parse(today)!) return 'The date of your last period cannot be in the future.';
  if (parse(today)! - parse(lmp)! > 300 * DAY) return 'That date is more than 300 days ago. Check the year.';
  return '';
}

export function dueDate(lmp: string, cycle: number, today: string): DueDateResult {
  const start = parse(lmp)!;
  const due = start + (280 + cycle - 28) * DAY;
  const totalDays = Math.floor((parse(today)! - start) / DAY);
  const weeks = Math.floor(totalDays / 7);
  return {
    dueDate: iso(due),
    weeks,
    days: totalDays % 7,
    totalDays,
    trimester: weeks < 14 ? 1 : weeks < 28 ? 2 : 3,
    daysLeft: Math.round((due - parse(today)!) / DAY),
    conception: iso(start + (cycle - 14) * DAY),
  };
}
