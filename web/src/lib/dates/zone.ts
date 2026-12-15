export type Zone = { id: string; label: string };

export const ZONES: Zone[] = [
  { id: 'UTC', label: 'UTC' },
  { id: 'Pacific/Honolulu', label: 'Honolulu' },
  { id: 'America/Anchorage', label: 'Anchorage' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
  { id: 'America/Denver', label: 'Denver' },
  { id: 'America/Chicago', label: 'Chicago' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Toronto', label: 'Toronto' },
  { id: 'America/Mexico_City', label: 'Mexico City' },
  { id: 'America/Sao_Paulo', label: 'São Paulo' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris' },
  { id: 'Europe/Berlin', label: 'Berlin' },
  { id: 'Europe/Moscow', label: 'Moscow' },
  { id: 'Africa/Lagos', label: 'Lagos' },
  { id: 'Africa/Cairo', label: 'Cairo' },
  { id: 'Africa/Johannesburg', label: 'Johannesburg' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Karachi', label: 'Karachi' },
  { id: 'Asia/Kolkata', label: 'Mumbai / Delhi' },
  { id: 'Asia/Kathmandu', label: 'Kathmandu' },
  { id: 'Asia/Dhaka', label: 'Dhaka' },
  { id: 'Asia/Bangkok', label: 'Bangkok' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Hong_Kong', label: 'Hong Kong' },
  { id: 'Asia/Shanghai', label: 'Beijing / Shanghai' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Asia/Seoul', label: 'Seoul' },
  { id: 'Australia/Perth', label: 'Perth' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Pacific/Auckland', label: 'Auckland' },
];

const cache = new Map<string, Intl.DateTimeFormat>();
function formatter(tz: string): Intl.DateTimeFormat {
  let f = cache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    cache.set(tz, f);
  }
  return f;
}

type Wall = { y: number; m: number; d: number; h: number; mi: number; s: number };

function wallIn(ms: number, tz: string): Wall {
  const p: Record<string, number> = {};
  for (const part of formatter(tz).formatToParts(new Date(ms))) if (part.type !== 'literal') p[part.type] = Number(part.value);
  return { y: p.year, m: p.month, d: p.day, h: p.hour, mi: p.minute, s: p.second };
}

/** Minutes the zone is ahead of UTC at the given instant. */
export function offsetMinutes(ms: number, tz: string): number {
  const w = wallIn(ms, tz);
  return Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - Math.floor(ms / 1000) * 1000) / 60000);
}

/** The instant (epoch ms) when the wall clock in `tz` shows the given date and time. */
export function wallToInstant(y: number, m: number, d: number, h: number, mi: number, tz: string): number {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const o1 = offsetMinutes(guess, tz);
  const t = guess - o1 * 60000;
  const o2 = offsetMinutes(t, tz);
  return o2 === o1 ? t : guess - o2 * 60000;
}

const pad = (n: number) => String(n).padStart(2, '0');

export type ZoneTime = { date: string; time: string; offsetMinutes: number };

export function formatInZone(ms: number, tz: string): ZoneTime {
  const w = wallIn(ms, tz);
  return { date: `${w.y}-${pad(w.m)}-${pad(w.d)}`, time: `${pad(w.h)}:${pad(w.mi)}`, offsetMinutes: offsetMinutes(ms, tz) };
}

export function parseDateAndTime(date: string, time: string): [number, number, number, number, number] | null {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const b = /^(\d{2}):(\d{2})$/.exec(time);
  if (!a || !b) return null;
  const [y, m, d, h, mi] = [a[1], a[2], a[3], b[1], b[2]].map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d || h > 23 || mi > 59) return null;
  return [y, m, d, h, mi];
}

export function convertZone(date: string, time: string, from: string, to: string): ZoneTime | null {
  const p = parseDateAndTime(date, time);
  if (!p) return null;
  return formatInZone(wallToInstant(...p, from), to);
}

export function formatOffset(min: number): string {
  const sign = min < 0 ? '-' : '+';
  const a = Math.abs(min);
  return `UTC${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
