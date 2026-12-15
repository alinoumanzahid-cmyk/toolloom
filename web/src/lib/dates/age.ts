// Plain calendar dates ("YYYY-MM-DD"), no time zones, so results never depend on where you are.

export type YMD = { y: number; m: number; d: number };

export function parseDate(s: string): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, m: mo, d };
}

export const formatDate = (t: YMD): string =>
  `${String(t.y).padStart(4, '0')}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y: number, m: number): number =>
  m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;

const cmp = (a: YMD, b: YMD): number => a.y - b.y || a.m - b.m || a.d - b.d;
const dayNumber = (t: YMD): number => Date.UTC(t.y, t.m - 1, t.d) / 86_400_000;

export const daysBetween = (from: YMD, to: YMD): number => Math.round(dayNumber(to) - dayNumber(from));

/** Adds whole months; if the day does not exist in the new month it becomes that month's last day. */
function addMonths(t: YMD, n: number): YMD {
  const total = t.y * 12 + (t.m - 1) + n;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(t.d, daysInMonth(y, m)) };
}

export type Age = {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
};

export function ageBetween(birth: YMD, on: YMD): Age {
  let totalMonths = (on.y - birth.y) * 12 + (on.m - birth.m);
  if (cmp(addMonths(birth, totalMonths), on) > 0) totalMonths--;
  const anniversary = addMonths(birth, totalMonths);
  const totalDays = daysBetween(birth, on);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: daysBetween(anniversary, on),
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonths,
  };
}

export type NextBirthday = { date: string; daysUntil: number; turning: number };

export function nextBirthday(birth: YMD, on: YMD): NextBirthday {
  const inYear = (y: number): YMD => ({ y, m: birth.m, d: Math.min(birth.d, daysInMonth(y, birth.m)) });
  let next = inYear(on.y);
  if (cmp(next, on) < 0) next = inYear(on.y + 1);
  return { date: formatDate(next), daysUntil: daysBetween(on, next), turning: next.y - birth.y };
}

/** Today's date in the visitor's own time zone. Only call this from an event handler, never during render. */
export function todayISO(): string {
  const n = new Date();
  return formatDate({ y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() });
}

export function longDate(iso: string): string {
  const t = parseDate(iso);
  if (!t) return '';
  return new Date(Date.UTC(t.y, t.m - 1, t.d)).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
}
