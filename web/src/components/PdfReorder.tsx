'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { download } from '@/lib/image/codec';
import { baseName, checkPdfFile, copyPagesToNew, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { isUnchanged, moveItem, removeItem, reverseOrder } from '@/lib/pdf/order';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { thumbnail } from '@/lib/pdf/preview';
import { PdfDropzone } from './pdf/PdfDropzone';
import { useScreen } from '@/i18n/Screen';

const THUMB_LIMIT = 60;

export function PdfReorder() {
  const { s, p } = useScreen();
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
        for (let pg = 1; pg <= n && alive.current; pg++) {
          const url = await thumbnail(pdf, pg);
          if (!alive.current || pdfRef.current !== pdf) return;
          setThumbs((t) => ({ ...t, [pg]: url }));
        }
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('common.pdf.unreadable'));
    } finally { setLoading(false); }
  };

  const run = async () => {
    if (!file || order.length === 0) return;
    setBusy(true); setResult('');
    try {
      const src = await loadPdf(await readFileBytes(file), file.name);
      const bytes = await copyPagesToNew(src, order);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-reordered.pdf`);
      setResult(p('result', order.length));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.saveFailed'));
    } finally { setBusy(false); }
  };

  const reset = () => { setFile(null); setCount(0); setOrder([]); setThumbs({}); setMessage(''); setResult(''); void pdfRef.current?.loadingTask.destroy(); pdfRef.current = null; };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!file && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="ro-count">{s('count', { n: order.length, count })}</span></p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => setOrder(reverseOrder(order))}>{s('reverse')}</button>
            <button type="button" className="btn" onClick={() => setOrder(Array.from({ length: count }, (_, i) => i + 1))} disabled={isUnchanged(order, count)}>{s('common.reset')}</button>
          </div>
          <ol className="page-grid" data-testid="ro-list">
            {order.map((pn, i) => (
              <li key={`${pn}`} className="page-tile" data-page={pn}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {thumbs[pn] ? <img src={thumbs[pn]} alt={s('pageAlt', { p: pn })} /> : <div className="page-blank" aria-hidden="true">{pn}</div>}
                <strong>{s('pageLabel', { p: pn })}</strong>
                <div className="page-tile-actions">
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(moveItem(order, i, i - 1))} disabled={i === 0} aria-label={s('moveEarlier', { p: pn })}>←</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(moveItem(order, i, i + 1))} disabled={i === order.length - 1} aria-label={s('moveLater', { p: pn })}>→</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setOrder(removeItem(order, i))} disabled={order.length === 1} aria-label={s('removePage', { p: pn })}>✕</button>
                </div>
              </li>
            ))}
          </ol>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || order.length === 0}>{busy ? s('saving') : s('save')}</button>
            <button type="button" className="btn" onClick={reset}>{s('chooseAnother')}</button>
          </div>
          {result && <p role="status" data-testid="ro-result">{result}</p>}
        </>
      )}
    </section>
  );
}
