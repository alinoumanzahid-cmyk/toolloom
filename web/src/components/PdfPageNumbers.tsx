'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { addPageNumbers, FORMATS, pageLabel, POSITIONS, type NumberFormat, type NumberPosition } from '@/lib/pdf/numbers';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

export function PdfPageNumbers() {
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [format, setFormat] = useState<NumberFormat>('n');
  const [position, setPosition] = useState<NumberPosition>('bottom-center');
  const [size, setSize] = useState('12');
  const [start, setStart] = useState('1');
  const [first, setFirst] = useState('1');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  const sz = Number(size), st = Number(start), fp = Number(first);
  let error = '';
  if (!(sz >= 6 && sz <= 48)) error = 'Text size must be between 6 and 48.';
  else if (!Number.isInteger(st) || st < 0 || st > 99999) error = 'The first number must be a whole number from 0 to 99999.';
  else if (pages > 0 && (!Number.isInteger(fp) || fp < 1 || fp > pages)) error = `Start numbering on a page from 1 to ${pages}.`;
  const numbered = pages - (Number.isInteger(fp) ? fp : 1) + 1;
  const sample = !error && pages > 0 ? pageLabel(format, st, st + numbered - 1) : '';

  const run = async () => {
    if (!file || error) return;
    setBusy(true); setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name);
      const bytes = await addPageNumbers(fresh, { format, position, size: sz, margin: 28, start: st, firstPage: fp });
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-numbered.pdf`);
      setResult(`Numbered ${numbered} ${numbered === 1 ? 'page' : 'pages'}.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The page numbers could not be added.');
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label="Add page numbers to PDF">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="pn-pages">{pages} {pages === 1 ? 'page' : 'pages'}</span></p>
          <div className="controls">
            <label className="field"><span>Number style</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as NumberFormat)}>{FORMATS.map((f) => <option key={f.v} value={f.v}>{f.label}</option>)}</select>
            </label>
            <label className="field"><span>Position</span>
              <select value={position} onChange={(e) => setPosition(e.target.value as NumberPosition)}>{POSITIONS.map((p) => <option key={p.v} value={p.v}>{p.label}</option>)}</select>
            </label>
            <label className="field"><span>Text size</span><input type="number" value={size} onChange={(e) => setSize(e.target.value)} /></label>
            <label className="field"><span>First number <small className="muted">usually 1</small></span><input type="number" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="field"><span>Start on page <small className="muted">skip a cover page with 2</small></span><input type="number" value={first} onChange={(e) => setFirst(e.target.value)} /></label>
          </div>
          {error ? <p className="error" role="status">{error}</p> : <p role="status" aria-live="polite" data-testid="pn-sample">{numbered} {numbered === 1 ? 'page' : 'pages'} will be numbered. The first will read &ldquo;{sample.split(' of ')[0]}&rdquo;{pages > 1 && format.includes('total') ? `, the last page “${pageLabel(format, st + numbered - 1, st + numbered - 1)}”` : ''}.</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || !!error}>{busy ? 'Working…' : 'Add numbers and download'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="pn-result">{result}</p>}
        </>
      )}
    </section>
  );
}
