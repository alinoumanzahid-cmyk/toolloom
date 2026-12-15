export type Countdown = { past: boolean; days: number; hours: number; minutes: number; seconds: number; totalSeconds: number };

/** Time until `targetMs`, or since it if it is in the past. Both are epoch milliseconds. */
export function countdown(nowMs: number, targetMs: number): Countdown {
  const diff = targetMs - nowMs;
  const s = Math.floor(Math.abs(diff) / 1000);
  return {
    past: diff < 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    totalSeconds: s,
  };
}

/** Reads a value from a datetime-local input as the device's local time. */
export function parseLocalDateTime(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const date = new Date(y, mo - 1, d, h, mi);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return date.getTime();
}
