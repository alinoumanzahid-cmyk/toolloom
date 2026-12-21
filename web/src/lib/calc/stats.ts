export const MAX_NUMBERS = 10_000;

export type ParsedNumbers = { ok: true; numbers: number[] } | { ok: false; error: string };

/** Reads numbers separated by commas, spaces, semicolons or new lines. */
export function parseNumbers(text: string): ParsedNumbers {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) return { ok: false, error: 'Type or paste some numbers.' };
  if (tokens.length > MAX_NUMBERS) return { ok: false, error: `Use at most ${MAX_NUMBERS.toLocaleString('en-US')} numbers.` };
  const numbers: number[] = [];
  for (const t of tokens) {
    const n = Number(t.replace(/^\+/, ''));
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) || !Number.isFinite(n)) return { ok: false, error: `"${t}" is not a number.` };
    numbers.push(n);
  }
  return { ok: true, numbers };
}

export type Stats = {
  count: number; sum: number; mean: number; median: number; modes: number[]; min: number; max: number; range: number;
  variance: number; stdDev: number; sampleVariance: number | null; sampleStdDev: number | null;
};

export function stats(nums: number[]): Stats {
  const n = nums.length;
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const counts = new Map<number, number>();
  for (const v of nums) counts.set(v, (counts.get(v) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const modes = top > 1 ? [...counts].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b) : [];
  const ss = nums.reduce((a, b) => a + (b - mean) ** 2, 0);
  return {
    count: n, sum, mean, median, modes, min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
    variance: ss / n, stdDev: Math.sqrt(ss / n),
    sampleVariance: n > 1 ? ss / (n - 1) : null, sampleStdDev: n > 1 ? Math.sqrt(ss / (n - 1)) : null,
  };
}
