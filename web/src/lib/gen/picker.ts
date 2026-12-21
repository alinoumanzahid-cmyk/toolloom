export const MAX_ENTRIES = 100;

/** One entry per line (or comma). Blank lines are dropped; entries keep their order. */
export function parseEntries(text: string): string[] {
  return text.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean).slice(0, MAX_ENTRIES);
}

/** Which slice is under the pointer (at the top) when the wheel has turned `rotation` degrees clockwise. Slice 0 starts at the top. */
export function sliceAt(rotation: number, count: number): number {
  const size = 360 / count;
  const angle = (((360 - (rotation % 360)) % 360) + 360) % 360;
  return Math.min(count - 1, Math.floor(angle / size + 1e-9));
}

/** The rotation that brings the middle of slice `winner` under the pointer after `turns` full spins. Always more than `current`. */
export function spinTarget(current: number, count: number, winner: number, turns: number): number {
  const size = 360 / count;
  const base = Math.ceil(current / 360) * 360;
  return base + turns * 360 + (360 - (winner + 0.5) * size);
}

/** A fair random whole number from 0 to n-1 using the browser's secure random source. */
export function randomIndex(n: number, rnd: (buf: Uint32Array) => Uint32Array = (b) => crypto.getRandomValues(b)): number {
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  let v: number;
  do { v = rnd(buf)[0]; } while (v >= limit);
  return v % n;
}
