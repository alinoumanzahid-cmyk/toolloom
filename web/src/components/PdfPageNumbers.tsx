'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { addPageNumbers, FORMATS, pageLabel, POSITIONS, type NumberFormat, type NumberPosition } from '@/lib/pdf/numbers';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

// s('format.n') s('format.page-n') s('format.n-of-total') s('format.page-n-of-total')
// s('position.bottom-center') s('position.bottom-right') s('position.bottom-left') s('position.top-center') s('position.top-right') s('position.top-left')
export function PdfPageNumbers() {
  const { s, p } = useScreen();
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
  if (!(sz >= 6 && sz <= 48)) error = s('error.size');
  else if (!Number.isInteger(st) || st < 0 || st > 99999) error = s('error.first');
  else if (pages > 0 && (!Number.isInteger(fp) || fp < 1 || fp > pages)) error = s('error.startPage', { pages });
  const numbered = pages - (Number.isInteger(fp) ? fp : 1) + 1;
  const sample = !error && pages > 0 ? pageLabel(format, st, st + numbered - 1) : '';

  const run = async () => {
    if (!file || error) return;
    setBusy(true); setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name);
      const bytes = await addPageNumbers(fresh, { format, position, size: sz, margin: 28, start: st, firstPage: fp });
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-numbered.pdf`);
      setResult(p('result', numbered));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.failed'));
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="pn-pages">{p('pages', pages)}</span></p>
          <div className="controls">
            <label className="field"><span>{s('numberStyle')}</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as NumberFormat)}>{FORMATS.map((f) => <option key={f.v} value={f.v}>{s(`format.${f.v}`)}</option>)}</select>
            </label>
            <label className="field"><span>{s('position')}</span>
              <select value={position} onChange={(e) => setPosition(e.target.value as NumberPosition)}>{POSITIONS.map((o) => <option key={o.v} value={o.v}>{s(`position.${o.v}`)}</option>)}</select>
            </label>
            <label className="field"><span>{s('textSize')}</span><input type="number" value={size} onChange={(e) => setSize(e.target.value)} /></label>
            <label className="field"><span>{s('firstNumber')} <small className="muted">{s('firstNumberHint')}</small></span><input type="number" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="field"><span>{s('startOnPage')} <small className="muted">{s('startOnPageHint')}</small></span><input type="number" value={first} onChange={(e) => setFirst(e.target.value)} /></label>
          </div>
          {error ? <p className="error" role="status">{error}</p> : <p role="status" aria-live="polite" data-testid="pn-sample">{pages > 1 && format.includes('total')
            ? p('sampleLast', numbered, { first: sample.split(' of ')[0], last: pageLabel(format, st + numbered - 1, st + numbered - 1) })
            : p('sample', numbered, { first: sample.split(' of ')[0] })}</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || !!error}>{busy ? s('working') : s('addAndDownload')}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); }}>{s('chooseAnother')}</button>
          </div>
          {result && <p role="status" data-testid="pn-result">{result}</p>}
        </>
      )}
    </section>
  );
}
