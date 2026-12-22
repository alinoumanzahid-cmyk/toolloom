/** File size estimates. All results are in bytes. */
export const videoBytes = (videoMbps: number, audioKbps: number, seconds: number) => ((videoMbps * 1e6 + audioKbps * 1e3) / 8) * seconds;
export const audioBytes = (kbps: number, seconds: number) => ((kbps * 1e3) / 8) * seconds;
/** Uncompressed (WAV) audio. */
export const wavBytes = (sampleRate: number, bits: number, channels: number, seconds: number) => sampleRate * (bits / 8) * channels * seconds;
/** A picture before compression. */
export const rawImageBytes = (width: number, height: number, bitsPerPixel: number) => (width * height * bitsPerPixel) / 8;
export const transferSeconds = (bytes: number, mbps: number) => (bytes * 8) / (mbps * 1e6);

/** 1,500,000 -> "1.5 MB" (1,000 steps), or "1.43 MiB" with binary = true. */
export function sizeText(bytes: number, binary = false): string {
  const step = binary ? 1024 : 1000;
  const units = binary ? ['B', 'KiB', 'MiB', 'GiB', 'TiB'] : ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = bytes, i = 0;
  while (v >= step && i < units.length - 1) { v /= step; i++; }
  return `${v.toLocaleString('en-US', { maximumFractionDigits: i === 0 ? 0 : 2 })} ${units[i]}`;
}

/** 3725 -> "1:02:05" */
export function clockText(seconds: number): string {
  const t = Math.max(1, Math.round(seconds));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
