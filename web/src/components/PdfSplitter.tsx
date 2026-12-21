'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, copyPagesToNew } from '@/lib/pdf/edit';
import { parseRanges, splitEvery } from '@/lib/pdf/ranges';
import { buildZip } from '@/lib/zip';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

type Mode = 'each' | 'every' | 'ranges';
const MAX_PARTS = 500;

export function PdfSplitter() {
  const { s, p } = useScreen();
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [mode, setMode] = useState<Mode>('each');
  const [every, setEvery] = useState('3');
  const [ranges, setRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  let groups: number[][] = [];
  let error = '';
  if (pages > 0) {
    if (mode === 'each') groups = splitEvery(pages, 1).parts.map(([a]) => [a]);
    else if (mode === 'every') {
      const n = Number(every);
      if (!Number.isInteger(n) || n < 1) error = s('error.wholeNumber');
      else groups = splitEvery(pages, n).parts.map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
    } else if (ranges.trim() !== '') {
      const r = parseRanges(ranges, pages);
      if (r.ok) groups = r.groups; else error = r.error;
    }
    if (!error && groups.length > MAX_PARTS) error = s('error.tooMany', { count: groups.length, max: MAX_PARTS });
  }

  const split = async () => {
    if (!doc || !file) return;
    setBusy(true);
    setResult('');
    try {
      const base = baseName(file.name);
      const width = String(groups.length).length;
      const parts: { name: string; data: Uint8Array }[] = [];
      for (let i = 0; i < groups.length; i++) {
        parts.push({ name: `${base}-part-${String(i + 1).padStart(width, '0')}.pdf`, data: await copyPagesToNew(doc, groups[i]) });
      }
      if (parts.length === 1) {
        download(new Blob([parts[0].data as BlobPart], { type: 'application/pdf' }), parts[0].name);
        setResult(s('result.single'));
      } else {
        download(new Blob([buildZip(parts) as BlobPart], { type: 'application/zip' }), `${base}-split.zip`);
        setResult(s('result.zip', { count: parts.length }));
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.splitFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="split-pages">{p('pages', pages)}</span></p>
          <fieldset className="checks">
            <legend>{s('howToSplit')}</legend>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'each'} onChange={() => setMode('each')} /> {s('mode.each')}</label>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'every'} onChange={() => setMode('every')} /> {s('mode.every')}</label>
            <label className="check"><input type="radio" name="split-mode" checked={mode === 'ranges'} onChange={() => setMode('ranges')} /> {s('mode.ranges')}</label>
          </fieldset>
          {mode === 'every' && (
            <label className="field"><span>{s('pagesPerFile')}</span><input type="number" min={1} step={1} inputMode="numeric" value={every} onChange={(e) => setEvery(e.target.value)} /></label>
          )}
          {mode === 'ranges' && (
            <label className="field"><span>{s('pageRanges')} <small className="muted">{s('pageRangesHint')}</small></span><input type="text" value={ranges} onChange={(e) => setRanges(e.target.value)} spellCheck={false} /></label>
          )}
          {error ? <p className="error" role="status">{error}</p> : (
            <p role="status" aria-live="polite" data-testid="split-plan">{groups.length > 0 ? p('plan', groups.length) : s('plan.empty')}</p>
          )}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={split} disabled={busy || groups.length === 0 || !!error}>{busy ? s('splitting') : s('split')}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); }}>{s('chooseAnother')}</button>
          </div>
          {result && <p role="status" data-testid="split-result">{result}</p>}
        </>
      )}
    </section>
  );
}
