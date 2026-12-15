import type { Decoded } from './codec';
import { MAX_INPUT_PIXELS } from './validate';

export const HEIC_ACCEPT = '.heic,.heif,image/heic,image/heif';
export const MAX_HEIC_BYTES = 50 * 1024 * 1024;
const BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs', 'mif1', 'msf1']);

/** True if the bytes start like a HEIC/HEIF file: a size, then "ftyp", then a known brand. */
export function isHeic(b: Uint8Array): boolean {
  if (b.length < 12) return false;
  const text = (from: number) => String.fromCharCode(b[from], b[from + 1], b[from + 2], b[from + 3]);
  return text(4) === 'ftyp' && BRANDS.has(text(8));
}

type HeifImage = {
  get_width(): number;
  get_height(): number;
  display(target: { data: Uint8ClampedArray; width: number; height: number }, done: (r: { data: Uint8ClampedArray; width: number; height: number } | null) => void): void;
  free?: () => void;
};
type Libheif = { HeifDecoder: new () => { decode(data: Uint8Array): HeifImage[] } };

let loading: Promise<Libheif> | null = null;
/** The decoder is large (about 2 MB), so it is only downloaded when someone adds a HEIC file. */
function loadLibheif(): Promise<Libheif> {
  loading ??= import('libheif-js/wasm-bundle').then((m) => Promise.resolve((m as { default?: Libheif }).default ?? (m as unknown as Libheif)));
  return loading;
}

export async function decodeHeic(file: File): Promise<Decoded> {
  const fail = () => new Error(`${file.name}: this HEIC file could not be read. It may be damaged or in an unsupported variant.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isHeic(bytes)) throw new Error(`${file.name}: this does not look like a HEIC or HEIF photo.`);
  let images: HeifImage[];
  try {
    const libheif = await loadLibheif();
    images = new libheif.HeifDecoder().decode(bytes);
  } catch {
    throw fail();
  }
  const first = images?.[0];
  if (!first) throw fail();
  const width = first.get_width(), height = first.get_height();
  if (!width || !height) throw fail();
  if (width * height > MAX_INPUT_PIXELS) throw new Error(`${file.name}: the image is larger than 100 megapixels.`);
  const target = new ImageData(width, height);
  const shown = await new Promise<ImageData | null>((resolve) => {
    first.display(target, (r) => resolve(r as ImageData | null));
  });
  for (const img of images) img.free?.();
  if (!shown) throw fail();
  const bitmap = await createImageBitmap(shown);
  return { bitmap, width, height };
}
