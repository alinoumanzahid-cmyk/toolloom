'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { pagesToRotate, rotatePdf, type Turn } from '@/lib/pdf/tools';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

const TURNS: { v: Turn; label: string }[] = [
  { v: 90, label: 'Turn right 90° (clockwise)' },
  { v: -90, label: 'Turn left 90° (anticlockwise)' },
  { v: 180, label: 'Turn 180° (upside down)' },
];

export function PdfRotator() {
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [turn, setTurn] = useState<Turn>(90);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  const plan = pages > 0 ? pagesToRotate(pages, input) : null;
  const selected = plan?.ok ? plan.pages : [];
  const error = plan && !plan.ok ? plan.error : '';

  const run = async () => {
    if (!file || selected.length === 0) return;
    setBusy(true);
    setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name); // fresh copy so repeated clicks never stack
      const bytes = await rotatePdf(fresh, selected, turn);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-rotated.pdf`);
      setResult(`Rotated ${selected.length} ${selected.length === 1 ? 'page' : 'pages'}.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The PDF could not be rotated.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label="PDF rotator">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="rot-pages">{pages} {pages === 1 ? 'page' : 'pages'}</span></p>
          <fieldset className="checks">
            <legend>How to turn</legend>
            {TURNS.map((t) => (
              <label key={t.v} className="check"><input type="radio" name="pdf-turn" checked={turn === t.v} onChange={() => setTurn(t.v)} /> {t.label}</label>
            ))}
          </fieldset>
          <label className="field"><span>Pages <small className="muted">leave empty for all, or type for example 1, 3-5</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          {error ? <p className="error" role="status">{error}</p> : (
            <p role="status" aria-live="polite" data-testid="rot-plan">
              {selected.length === pages ? `All ${pages} pages` : `${selected.length} ${selected.length === 1 ? 'page' : 'pages'}: ${selected.length > 30 ? `${selected.slice(0, 30).join(', ')}…` : selected.join(', ')}`} will be turned {turn === 180 ? '180°' : turn === 90 ? '90° right' : '90° left'}.
            </p>
          )}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || selected.length === 0}>{busy ? 'Rotating…' : 'Rotate and download'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); setInput(''); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="rot-result">{result}</p>}
        </>
      )}
    </section>
  );
}
