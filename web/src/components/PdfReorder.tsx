'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { download } from '@/lib/image/codec';
import { baseName, checkPdfFile, copyPagesToNew, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { isUnchanged, moveItem, removeItem, reverseOrder } from '@/lib/pdf/order';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { thumbnail } from '@/lib/pdf/preview';
import { PdfDropzone } from './pdf/PdfDropzone';

const THUMB_LIMIT = 60;

export function PdfReorder() {
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; void pdfRef.current?.loadingTask.destroy(); }; }, []);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = checkPdfFile(f);
    if (problem) { setMessage(problem); return; }
    setLoading(true);
    try {
      const bytes = await readFileBytes(f);
      const doc = await loadPdf(bytes, f.name); // same checks as the other PDF tools
      const n = doc.getPageCount();
      setFile(f); setCount(n); setOrder(Array.from({ length: n }, (_, i) => i + 1)); setMessage(''); setResult(''); setThumbs({});
      if (n <= THUMB_LIMIT) {
        const pdf = await openWithPdfJs(bytes, f.name);
        void pdfRef.current?.loadingTask.destroy();
        pdfRef.current = pdf;
        for (let p = 1; p <= n && alive.current; p++) {
          const url = await thumbnail(pdf, p);
          if (!alive.current || pdfRef.current !== pdf) return;
          setThumbs((t) => ({ ...t, [p]: url }));
        }
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be read.');
    } finally { setLoading(false); }
  };

  const run = async () => {
    if (!file || order.length === 0) return;
    setBusy(true); setResult('');
    try {
      const src = await loadPdf(await readFileBytes(file), file.name);
      const bytes = await copyPagesToNew(src, order);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-reordered.pdf`);
      setResult(`Saved a PDF with ${order.length} ${order.length === 1 ? 'page' : 'pages'}.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be saved.');
    } finally { setBusy(false); }
  };

  const reset = () => { setFile(null); setCount(0); setOrder([]); setThumbs({}); setMessage(''); setResult(''); void pdfRef.current?.loadingTask.destroy(); pdfRef.current = null; };

  return (
    <section className="tool-box" aria-label="Reorder PDF pages">
      {!file && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="ro-count">{order.length} of {count} pages kept</span></p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => setOrder(reverseOrder(order))}>Reverse the order</button>
            <button type="button" className="btn" onClick={() => setOrder(Array.from({ length: count }, (_, i) => i + 1))} disabled={isUnchanged(order, count)}>Reset</button>
          </div>
          <ol className="page-grid" data-testid="ro-list">
            {order.map((p, i) => (
              <li key={`${p}`} className="page-tile" data-page={p}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {thumbs[p] ? <img src={thumbs[p]} alt={`Page ${p}`} /> : <div className="page-blank" aria-hidden="true">{p}</div>}
                <strong>Page {p}</strong>
                <div className="page-tile-actions">
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(moveItem(order, i, i - 1))} disabled={i === 0} aria-label={`Move page ${p} earlier`}>←</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(moveItem(order, i, i + 1))} disabled={i === order.length - 1} aria-label={`Move page ${p} later`}>→</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(removeItem(order, i))} disabled={order.length === 1} aria-label={`Remove page ${p}`}>✕</button>
                </div>
              </li>
            ))}
          </ol>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || order.length === 0}>{busy ? 'Saving…' : 'Save the new PDF'}</button>
            <button type="button" className="btn" onClick={reset}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="ro-result">{result}</p>}
        </>
      )}
    </section>
  );
}
