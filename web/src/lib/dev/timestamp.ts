export type Unit = 'seconds' | 'milliseconds';

/** Unix timestamps are in seconds (10 digits today) or milliseconds (13 digits). Values from 1e11 up are treated as milliseconds. */
export function detectUnit(n: number): Unit {
  return Math.abs(n) >= 1e11 ? 'milliseconds' : 'seconds';
}

export function parseTimestamp(input: string): { date: Date; unit: Unit } | null {
  const s = input.trim();
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  const unit = detectUnit(n);
  const date = new Date(unit === 'seconds' ? n * 1000 : n);
  return Number.isNaN(date.getTime()) ? null : { date, unit };
}

export function isoUtc(d: Date): string {
  return d.toISOString();
}

/** "Mon, 02 Jan 2023 03:04:05 GMT" */
export function utcString(d: Date): string {
  return d.toUTCString();
}

/** A date and time as typed in the form (year, month 1-12, day, hour, minute, second), read in UTC or in the browser's time zone. */
export function fromParts(p: { y: number; mo: number; d: number; h: number; mi: number; s: number }, utc: boolean): Date | null {
  const date = utc ? new Date(Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s)) : new Date(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
  if (Number.isNaN(date.getTime())) return null;
  const chk = utc
    ? [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    : [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return chk[0] === p.y && chk[1] === p.mo && chk[2] === p.d ? date : null; // rejects 31 February and the like
}

/** "3 hours ago", "in 2 days" */
export function relativeTime(date: Date, now: Date): string {
  const diff = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diff);
  const units: [number, string][] = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']];
  if (abs < 1) return 'now';
  for (const [secs, name] of units) {
    if (abs >= secs) {
      const v = Math.floor(abs / secs);
      const label = `${v} ${name}${v === 1 ? '' : 's'}`;
      return diff < 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return 'now';
}
