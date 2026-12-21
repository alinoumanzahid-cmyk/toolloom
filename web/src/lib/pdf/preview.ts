import type { PDFDocumentProxy } from 'pdfjs-dist';

/** Draws one page (1-based) onto a canvas that is `width` pixels wide. Returns the page size in PDF points. */
export async function drawPage(pdf: PDFDocumentProxy, pageNumber: number, canvas: HTMLCanvasElement, width: number): Promise<{ pageW: number; pageH: number }> {
  const page = await pdf.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: width / base.width });
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not create a drawing surface.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  page.cleanup();
  return { pageW: base.width, pageH: base.height };
}

/** A small picture of a page as a data URL. */
export async function thumbnail(pdf: PDFDocumentProxy, pageNumber: number, width = 120): Promise<string> {
  const canvas = document.createElement('canvas');
  await drawPage(pdf, pageNumber, canvas, width);
  const url = canvas.toDataURL('image/jpeg', 0.7);
  canvas.width = 0; canvas.height = 0;
  return url;
}
