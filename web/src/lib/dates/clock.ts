export const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** Hours, minutes and seconds to milliseconds. Returns null when it is zero or too long (over 99 hours). */
export function durationMs(h: number, m: number, s: number): number | null {
  if (![h, m, s].every((n) => Number.isFinite(n) && n >= 0)) return null;
  const ms = Math.round((h * 3600 + m * 60 + s) * 1000);
  return ms > 0 && ms <= 99 * 3600_000 ? ms : null;
}

/** A countdown reading, rounded up so it shows 00:01 until the last moment. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** A stopwatch reading with hundredths, for example 01:23.45 or 1:02:03.40. */
export function formatStopwatch(ms: number): string {
  const cs = Math.floor(Math.max(0, ms) / 10);
  const h = Math.floor(cs / 360000), m = Math.floor((cs % 360000) / 6000), s = Math.floor((cs % 6000) / 100);
  const body = `${pad(m)}:${pad(s)}.${pad(cs % 100)}`;
  return h > 0 ? `${h}:${body}` : body;
}

/** Splits are the running totals at each lap press. Returns each lap's own time, newest last. */
export const lapTimes = (splits: number[]): number[] => splits.map((s, i) => s - (i ? splits[i - 1] : 0));
