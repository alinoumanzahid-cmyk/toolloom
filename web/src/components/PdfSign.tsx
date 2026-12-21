'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { openWithPdfJs } from '@/lib/pdf/pdfjs';
import { drawPage } from '@/lib/pdf/preview';
import { addSignature, signaturePlacement, signatureSize } from '@/lib/pdf/sign';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

const PREVIEW_W = 560;

/** Crops transparent space around the drawing so the size slider means the size of the signature itself. */
function trimmed(src: HTMLCanvasElement): HTMLCanvasElement | null {
  const ctx = src.getContext('2d');
  if (!ctx) return null;
  const { width, height } = src;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 10) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  if (maxX < 0) return null;
  const pad = 6;
  const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
  const w = Math.min(width, maxX + pad) - sx, h = Math.min(height, maxY + pad) - sy;
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d')!.drawImage(src, sx, sy, w, h, 0, 0, w, h);
  return out;
}

export function PdfSign() {
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [typed, setTyped] = useState('');
  const [sig, setSig] = useState<{ url: string; w: number; h: number } | null>(null);
  const [page, setPage] = useState(1);
  const [spot, setSpot] = useState<{ fx: number; fy: number } | null>(null);
  const [percent, setPercent] = useState(25);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [previewKey, setPreviewKey] = useState(0);

  // Open the same file with pdf.js for the page preview.
  useEffect(() => {
    let cancelled = false;
    void pdfRef.current?.loadingTask.destroy(); pdfRef.current = null;
    if (!file) return;
    readFileBytes(file).then((b) => openWithPdfJs(b, file.name)).then((p) => { if (cancelled) { void p.loadingTask.destroy(); return; } pdfRef.current = p; setPreviewKey((k) => k + 1); }).catch((e) => setMessage(e instanceof Error ? e.message : 'The preview failed.'));
    return () => { cancelled = true; };
  }, [file, setMessage]);

  useEffect(() => {
    const pdf = pdfRef.current, canvas = previewRef.current;
    if (!pdf || !canvas || page < 1 || page > pdf.numPages) return;
    drawPage(pdf, page, canvas, PREVIEW_W).catch(() => setMessage('This page could not be shown.'));
  }, [page, previewKey, setMessage]);

  // Typed signature: drawn into a canvas whenever the name changes.
  const typeName = (value: string) => {
    setTyped(value);
    if (!value.trim()) { setSig(null); return; }
    const c = document.createElement('canvas');
    c.width = 900; c.height = 260;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#10205a';
    ctx.font = 'italic 110px "Brush Script MT", "Segoe Script", "Snell Roundhand", cursive';
    ctx.textBaseline = 'middle';
    ctx.fillText(value.slice(0, 40), 20, 130);
    const t = trimmed(c);
    setSig(t ? { url: t.toDataURL('image/png'), w: t.width, h: t.height } : null);
  };

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * e.currentTarget.width, y: ((e.clientY - r.top) / r.height) * e.currentTarget.height };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext('2d')!;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pos(e);
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#10205a';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y + 0.1); ctx.stroke();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext('2d')!;
    const p = pos(e);
    ctx.lineTo(p.x, p.y); ctx.stroke();
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const t = drawRef.current ? trimmed(drawRef.current) : null;
    setSig(t ? { url: t.toDataURL('image/png'), w: t.width, h: t.height } : null);
  };
  const clearDraw = () => { const c = drawRef.current; if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height); setSig(null); };

  const place = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({ fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height });
    setResult('');
  };

  const pdfPage = doc && page >= 1 && page <= pages ? doc.getPage(page - 1) : null;
  const rotated = pdfPage ? ((pdfPage.getRotation().angle % 360) + 360) % 360 !== 0 : false;
  const size = pdfPage ? pdfPage.getSize() : null;

  const apply = async () => {
    if (!file || !sig || !spot || !size || rotated) return;
    setBusy(true); setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name);
      const s = signatureSize(size.width, sig.w, sig.h, percent);
      const { x, y } = signaturePlacement(spot.fx * PREVIEW_W, spot.fy * PREVIEW_W * (size.height / size.width), PREVIEW_W, PREVIEW_W * (size.height / size.width), size.width, size.height, s.w, s.h);
      const png = Uint8Array.from(atob(sig.url.split(',')[1]), (ch) => ch.charCodeAt(0)); // not fetch(): the page's security policy blocks fetching data: addresses
      const bytes = await addSignature(fresh, page - 1, png, x, y, s.w, s.h);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-signed.pdf`);
      setResult('Signed. The signed PDF was saved to your downloads.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The signature could not be added.');
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label="Sign PDF">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {pages} {pages === 1 ? 'page' : 'pages'}</p>
          <h2>1. Make your signature</h2>
          <div className="actions" role="group" aria-label="Signature type">
            <button type="button" className="btn" aria-pressed={mode === 'draw'} onClick={() => { setMode('draw'); setSig(null); }}>Draw it</button>
            <button type="button" className="btn" aria-pressed={mode === 'type'} onClick={() => { setMode('type'); typeName(typed); }}>Type it</button>
          </div>
          {mode === 'draw' ? (
            <>
              <canvas ref={drawRef} className="sign-canvas" width={900} height={320} aria-label="Draw your signature here" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-testid="sign-pad" />
              <div className="actions"><button type="button" className="btn" onClick={clearDraw}>Clear</button></div>
            </>
          ) : (
            <label className="field"><span>Your name</span><input type="text" value={typed} onChange={(e) => typeName(e.target.value)} maxLength={40} data-testid="sign-typed" /></label>
          )}
          {sig && (
            <p className="muted">Your signature:{' '}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sig.url} alt="Your signature" style={{ height: 36, background: '#fff', borderRadius: 4, verticalAlign: 'middle' }} data-testid="sign-ready" />
            </p>
          )}

          <h2>2. Place it on the page</h2>
          <label className="field"><span>Page <small className="muted">1 to {pages}</small></span>
            <input type="number" min={1} max={pages} value={page} onChange={(e) => { setPage(Math.max(1, Math.min(pages, Number(e.target.value) || 1))); setSpot(null); }} />
          </label>
          <label className="field"><span>Signature size ({percent}% of page width)</span>
            <input type="range" min={10} max={60} value={percent} onChange={(e) => setPercent(Number(e.target.value))} />
          </label>
          {rotated && <p className="error" role="status">This page is rotated. Turn it upright with the PDF Rotator first, then come back.</p>}
          <div className="sign-preview" onClick={place} data-testid="sign-preview" role="button" tabIndex={0} aria-label="Click where the signature should go" onKeyDown={(e) => { if (e.key === 'Enter') setSpot({ fx: 0.7, fy: 0.85 }); }}>
            <canvas ref={previewRef} />
            {sig && spot && size && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="sign-mark" src={sig.url} alt="" style={{ width: `${percent}%`, left: `${spot.fx * 100}%`, top: `${spot.fy * 100}%`, transform: 'translate(-50%, -50%)' }} data-testid="sign-mark" />
            )}
          </div>
          <p className="muted"><small>{sig ? (spot ? 'Click again to move it.' : 'Click on the page where the signature should go.') : 'Make your signature first.'}</small></p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={apply} disabled={busy || !sig || !spot || rotated}>{busy ? 'Working…' : 'Sign and download'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setSig(null); setSpot(null); setResult(''); setPage(1); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="sign-result">{result}</p>}
          <p className="muted"><small>This adds a picture of your signature to the PDF. It is not a certified digital signature.</small></p>
        </>
      )}
    </section>
  );
}
