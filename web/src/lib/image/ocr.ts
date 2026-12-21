// Reads text from a picture on the device with Tesseract.js. Its files are served from /ocr on this site, so nothing is fetched from elsewhere.
import { decodeImage } from './codec';

export const OCR_MAX_SIDE = 4000;

export type OcrLanguage = { code: string; label: string; rtl?: boolean };
/** Languages we ship the reading data for (about 3 MB each, loaded only when chosen). */
export const LANGUAGES: OcrLanguage[] = [
  { code: 'eng', label: 'English' }, { code: 'spa', label: 'Spanish' }, { code: 'fra', label: 'French' }, { code: 'deu', label: 'German' },
  { code: 'por', label: 'Portuguese' }, { code: 'ita', label: 'Italian' }, { code: 'rus', label: 'Russian' }, { code: 'tur', label: 'Turkish' },
  { code: 'ara', label: 'Arabic', rtl: true }, { code: 'urd', label: 'Urdu', rtl: true }, { code: 'hin', label: 'Hindi' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' }, { code: 'jpn', label: 'Japanese' }, { code: 'kor', label: 'Korean' },
];
export const languageOf = (code: string): OcrLanguage => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

/** Tidies recognised text: one kind of line break, no trailing spaces, at most one blank line in a row. */
export function tidyText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00a0]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Chinese and Japanese are written without spaces, but the reader puts one between characters. This takes those out. */
const CJK = '\\u3000-\\u30ff\\u3400-\\u9fff\\uff00-\\uffef';
export const removeCjkSpaces = (text: string): string => text.replace(new RegExp(`(?<=[${CJK}])[ \\t]+(?=[${CJK}])`, 'g'), '');

/**
 * Makes pixels black or white by comparing each one with the average of the area around it, so a shadow or uneven light
 * does not swallow the text. `data` is RGBA pixels and is changed in place.
 */
export function evenOutLight(data: Uint8ClampedArray, width: number, height: number, sensitivity = 0.15): void {
  const w1 = width + 1;
  const sum = new Uint32Array(w1 * (height + 1)); // running totals, so any area's average costs four lookups
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const g = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      row += g;
      sum[(y + 1) * w1 + x + 1] = sum[y * w1 + x + 1] + row;
    }
  }
  // Small pictures have thin letters that smoothing would blur away, so only larger ones are smoothed.
  const smooth = Math.max(width, height) >= 600 ? 1 : 0;
  const half = Math.max(8, Math.round(Math.max(width, height) / 16));
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - half), y1 = Math.min(height, y + half + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - half), x1 = Math.min(width, x + half + 1);
      const total = sum[y1 * w1 + x1] - sum[y0 * w1 + x1] - sum[y1 * w1 + x0] + sum[y0 * w1 + x0];
      const mean = total / ((x1 - x0) * (y1 - y0));
      // Compare a lightly smoothed pixel (3 x 3 average on larger pictures), so grain on a photo is not mistaken for ink.
      const sx0 = Math.max(0, x - smooth), sx1 = Math.min(width, x + smooth + 1), sy0 = Math.max(0, y - smooth), sy1 = Math.min(height, y + smooth + 1);
      const near = (sum[sy1 * w1 + sx1] - sum[sy0 * w1 + sx1] - sum[sy1 * w1 + sx0] + sum[sy0 * w1 + sx0]) / ((sx1 - sx0) * (sy1 - sy0));
      const v = near < mean * (1 - sensitivity) ? 0 : 255;
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
}

export const countWords = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** The size to draw the picture at: unchanged unless the longest side is over the limit. */
export function ocrSize(w: number, h: number, max = OCR_MAX_SIDE): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

export const textFileName = (name: string): string => `${name.replace(/\.[^.]+$/, '') || 'text'}.txt`;

export type OcrResult = { text: string; confidence: number };

export async function recognize(file: File, lang: string, options: { evenLight?: boolean }, onProgress: (percent: number, status: string) => void): Promise<OcrResult> {
  const d = await decodeImage(file); // applies the photo's rotation and refuses damaged files
  const { width, height } = ocrSize(d.width, d.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // transparent PNGs would otherwise be read as black
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(d.bitmap, 0, 0, width, height);
  d.bitmap.close();
  if (options.evenLight) {
    const img = ctx.getImageData(0, 0, width, height);
    evenOutLight(img.data, width, height);
    ctx.putImageData(img, 0, 0);
  }

  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker(languageOf(lang).code, 1, {
    workerPath: '/ocr/worker.min.js',
    corePath: '/ocr/core',
    langPath: '/ocr/lang',
    workerBlobURL: false,
    logger: (m: { status: string; progress: number }) => {
      const stage = /loading|initializ/.test(m.status) ? 'Getting the reader ready…' : 'Reading the text…';
      onProgress(Math.round(m.progress * 100), stage);
    },
  });
  try {
    const { data } = await worker.recognize(canvas);
    const text = tidyText(data.text);
    return { text: lang === 'chi_sim' || lang === 'jpn' ? removeCjkSpaces(text) : text, confidence: Math.round(data.confidence) };
  } finally {
    await worker.terminate();
  }
}
