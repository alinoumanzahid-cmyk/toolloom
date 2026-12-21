export const KM_PER_MILE = 1.609344;

export const formatDuration = (seconds: number): string => {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
};

export function checkPace(distance: number, seconds: number): string {
  if (!(distance > 0) || !Number.isFinite(distance)) return 'Enter a distance greater than 0.';
  if (!(seconds > 0) || !Number.isFinite(seconds)) return 'Enter a time greater than 0.';
  if (distance > 1000) return 'Enter a distance of 1,000 or less.';
  return '';
}

/** Pace and speed from a distance in km and a time in seconds. */
export function pace(distanceKm: number, seconds: number) {
  const perKm = seconds / distanceKm;
  return { perKm, perMile: perKm * KM_PER_MILE, kmh: (distanceKm / seconds) * 3600, mph: (distanceKm / KM_PER_MILE / seconds) * 3600 };
}

export const RACES: { label: string; km: number }[] = [
  { label: '5K', km: 5 }, { label: '10K', km: 10 }, { label: 'Half marathon', km: 21.0975 }, { label: 'Marathon', km: 42.195 },
];

/** Riegel's formula: a time over one distance predicts the time over another. It is an estimate, and drifts for long races. */
export const predictTime = (seconds: number, fromKm: number, toKm: number): number => seconds * Math.pow(toKm / fromKm, 1.06);
