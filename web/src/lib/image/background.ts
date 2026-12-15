/** Stretches the model's raw output to 0..255 opacity values (min becomes 0, max becomes 255). */
export function maskToAlpha(values: ArrayLike<number>): Uint8ClampedArray {
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const out = new Uint8ClampedArray(values.length);
  if (max === min) return out;
  const range = max - min;
  for (let i = 0; i < values.length; i++) out[i] = Math.floor(((values[i] - min) / range) * 255 + 0.5);
  return out;
}
