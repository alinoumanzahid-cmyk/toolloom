import type { PDFDocumentProxy } from 'pdfjs-dist';

type PdfJs = typeof import('pdfjs-dist');
let lib: Promise<PdfJs> | null = null;

/** pdf.js is large (about 1.6 MB with its worker), so it is only downloaded when someone adds a PDF to this tool. */
export function loadPdfJs(): Promise<PdfJs> {
  lib ??= import('pdfjs-dist').then((m) => {
    m.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    return m;
  });
  return lib;
}

export async function openWithPdfJs(bytes: Uint8Array, name: string): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfJs();
  try {
    const task = pdfjs.getDocument({
      data: bytes.slice(), // the worker takes ownership of the buffer it is given
      standardFontDataUrl: '/pdfjs/standard_fonts/',
      cMapUrl: '/pdfjs/cmaps/',
      cMapPacked: true,
      iccUrl: '/pdfjs/iccs/',
      wasmUrl: '/pdfjs/wasm/',
    });
    return await task.promise;
  } catch (e) {
    const n = (e as { name?: string }).name;
    if (n === 'PasswordException') throw new Error(`${name}: this PDF is password protected. Remove the password first.`);
    throw new Error(`${name}: this PDF could not be read. It may be damaged.`);
  }
}
