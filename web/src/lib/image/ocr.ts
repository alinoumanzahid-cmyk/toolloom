// Reads text from a picture on the device with Tesseract.js. Its files are served from /ocr on this site, so nothing is fetched from elsewhere.
import { decodeImage } from './codec';

export const OCR_MAX_SIDE = 4000;

/** Tidies recognised text: one kind of line break, no trailing spaces, at most one blank line in a row. */
export function tidyText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00a0]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const countWords = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** The size to draw the picture at: unchanged unless the longest side is over the limit. */
export function ocrSize(w: number, h: number, max = OCR_MAX_SIDE): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

export const textFileName = (name: string): string => `${name.replace(/\.[^.]+$/, '') || 'text'}.txt`;

export type OcrResult = { text: string; confidence: number };

export async function recognize(file: File, onProgress: (percent: number, status: string) => void): Promise<OcrResult> {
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

  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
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
    return { text: tidyText(data.text), confidence: Math.round(data.confidence) };
  } finally {
    await worker.terminate();
  }
}
