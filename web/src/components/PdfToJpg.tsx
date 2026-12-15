'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { baseName, checkPdfFile, readFileBytes } from '@/lib/pdf/edit';
import { parseRanges } from '@/lib/pdf/ranges';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { DPI_CHOICES, MAX_PAGES, pageFileName, renderSize } from '@/lib/pdf/render';
import { buildZip } from '@/lib/zip';
import { PdfDropzone } from './pdf/PdfDropzone';

type Out = { page: number; name: string; blob: Blob; url: string; width: number; height: number; reduced: boolean };

export function PdfToJpg() {
  const [file, setFile] = useState<File | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(90);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [outs, setOuts] = useState<Out[]>([]);
  const outsRef = useRef<Out[]>([]);
  const stop = useRef(false);

  useEffect(() => { outsRef.current = outs; });
  useEffect(() => () => { stop.current = true; outsRef.current.forEach((o) => URL.revokeObjectURL(o.url)); }, []);

  const pages = pdf?.numPages ?? 0;
  let selected: number[] = [];
  let error = '';
  if (pages > 0) {
    if (input.trim() === '') selected = Array.from({ length: pages }, (_, i) => i + 1);
    else { const r = parseRanges(input, pages); if (r.ok) selected = [...new Set(r.groups.flat())].sort((a, b) => a - b); else error = r.error; }
    if (!error && selected.length > MAX_PAGES) error = `Choose ${MAX_PAGES} pages or fewer at a time.`;
  }

  const clearOuts = () => { outsRef.current.forEach((o) => URL.revokeObjectURL(o.url)); setOuts([]); };

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const problem = checkPdfFile(f);
    if (problem) { setMessage(problem); return; }
    setLoading(true);
    try {
      const doc = await openWithPdfJs(await readFileBytes(f), f.name);
      if (doc.numPages === 0) throw new Error(`${f.name}: this PDF has no pages.`);
      setPdf(doc); setFile(f); setMessage(''); clearOuts(); setInput('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be read.');
    } finally {
      setLoading(false);
    }
  };

  const run = async () => {
    if (!pdf || !file || error || selected.length === 0) return;
    stop.current = false;
    setBusy(true); setMessage(''); clearOuts();
    const results: Out[] = [];
    try {
      for (let i = 0; i < selected.length; i++) {
        if (stop.current) return;
        const n = selected[i];
        setProgress(`Converting page ${n} (${i + 1} of ${selected.length})…`);
        const page = await pdf.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const size = renderSize(base.width, base.height, dpi);
        const viewport = page.getViewport({ scale: size.scale });
        const canvas = document.createElement('canvas');
        canvas.width = size.width; canvas.height = size.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Your browser could not create a drawing surface.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality / 100));
        canvas.width = 0; canvas.height = 0;
        page.cleanup();
        if (!blob) throw new Error(`Page ${n} could not be saved. Try a lower resolution.`);
        results.push({ page: n, name: pageFileName(baseName(file.name), n, pages, 'jpg'), blob, url: URL.createObjectURL(blob), width: size.width, height: size.height, reduced: size.reduced });
        setOuts([...results]);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be converted.');
    } finally {
      setBusy(false); setProgress('');
    }
  };

  const downloadAll = async () => {
    if (outs.length === 1) { download(outs[0].blob, outs[0].name); return; }
    const entries = await Promise.all(outs.map(async (o) => ({ name: o.name, data: new Uint8Array(await o.blob.arrayBuffer()) })));
    download(new Blob([buildZip(entries) as BlobPart], { type: 'application/zip' }), `${baseName(file!.name)}-jpg-pages.zip`);
  };

  const reset = () => { stop.current = true; void pdf?.loadingTask.destroy(); setPdf(null); setFile(null); clearOuts(); setMessage(''); setInput(''); setBusy(false); setProgress(''); };

  return (
    <section className="tool-box" aria-label="PDF to JPG converter">
      {!pdf && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {pdf && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="p2j-pages">{pages} {pages === 1 ? 'page' : 'pages'}</span></p>
          <div className="controls">
            <label className="field"><span>Resolution</span>
              <select value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                {DPI_CHOICES.map((d) => <option key={d} value={d}>{d} DPI{d === 72 ? ' (screen)' : d === 150 ? ' (good for most uses)' : d === 300 ? ' (print)' : ''}</option>)}
              </select>
            </label>
            <label className="field"><span>JPG quality: <strong>{quality}%</strong></span><input type="range" min={30} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} aria-label="JPG quality" /></label>
            <label className="field"><span>Pages <small className="muted">empty for all, or 1, 3-5</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          </div>
          {error ? <p className="error" role="status">{error}</p> : <p role="status" aria-live="polite" data-testid="p2j-plan">{selected.length === pages ? `All ${pages}` : selected.length} {selected.length === 1 ? 'page' : 'pages'} will be converted.</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || !!error || selected.length === 0}>{busy ? 'Converting…' : 'Convert to JPG'}</button>
            <button type="button" className="btn" onClick={reset}>Choose another PDF</button>
          </div>
          {progress && <p role="status" aria-live="polite">{progress}</p>}
          {outs.length > 0 && (
            <>
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={downloadAll} disabled={busy}>{outs.length > 1 ? `Download all ${outs.length} images (ZIP)` : 'Download image'}</button>
              </div>
              <ul className="pdf-list" data-testid="p2j-results">
                {outs.map((o) => (
                  <li key={o.page} className="pdf-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={o.url} alt={`Page ${o.page}`} width={48} height={Math.round((48 * o.height) / o.width)} />
                    <span className="pdf-name">Page {o.page} · {o.width}×{o.height} · <span data-testid="p2j-size">{formatBytes(o.blob.size)}</span>{o.reduced && <small className="muted"> (reduced to fit memory)</small>}</span>
                    <button type="button" className="btn btn-quiet" onClick={() => download(o.blob, o.name)}>Download page {o.page}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
