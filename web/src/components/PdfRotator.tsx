'use client';

import { useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { pagesToRotate, rotatePdf, type Turn } from '@/lib/pdf/tools';
import { useScreen } from '@/i18n/Screen';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

// s('turn.right') s('turn.left') s('turn.flip')
const TURNS: { v: Turn; key: string }[] = [
  { v: 90, key: 'turn.right' },
  { v: -90, key: 'turn.left' },
  { v: 180, key: 'turn.flip' },
];

export function PdfRotator() {
  const { s, p } = useScreen();
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [turn, setTurn] = useState<Turn>(90);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  const plan = pages > 0 ? pagesToRotate(pages, input) : null;
  const selected = plan?.ok ? plan.pages : [];
  const rawError = plan && !plan.ok ? plan.error : '';
  // Range errors come from the lib in English; map them to keys (fallback to the raw text).
  const localize = (e: string) => {
    let m: RegExpExecArray | null;
    if (e === 'Type the pages, for example 1, 3-5, 8.') return s('error.typePages');
    if (e === 'There is an empty item. Remove the extra comma.') return s('error.emptyItem');
    if ((m = /^"(.*)" is not a page or a range\. Use numbers like 3 or 3-5\.$/.exec(e))) return s('error.notRange', { item: m[1] });
    if ((m = /^Pages must be between 1 and (\d+)\.$/.exec(e))) return s('error.outOfRange', { max: m[1] });
    if ((m = /^"(.*)" goes backwards\. Write it as (\d+)-(\d+)\.$/.exec(e))) return s('error.backwards', { item: m[1], b: m[2], a: m[3] });
    return e;
  };
  const error = rawError ? localize(rawError) : '';

  const run = async () => {
    if (!file || selected.length === 0) return;
    setBusy(true);
    setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name); // fresh copy so repeated clicks never stack
      const bytes = await rotatePdf(fresh, selected, turn);
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-rotated.pdf`);
      setResult(p('result.rotated', selected.length));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.rotateFailed'));
    } finally {
      setBusy(false);
    }
  };

  const direction = turn === 180 ? s('dir.flip') : turn === 90 ? s('dir.right') : s('dir.left');

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · <span data-testid="rot-pages">{p('pages', pages)}</span></p>
          <fieldset className="checks">
            <legend>{s('howToTurn')}</legend>
            {TURNS.map((t) => (
              <label key={t.v} className="check"><input type="radio" name="pdf-turn" checked={turn === t.v} onChange={() => setTurn(t.v)} /> {s(t.key)}</label>
            ))}
          </fieldset>
          <label className="field"><span>{s('pages')} <small className="muted">{s('pagesHint')}</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          {error ? <p className="error" role="status">{error}</p> : (
            <p role="status" aria-live="polite" data-testid="rot-plan">
              {selected.length === pages
                ? s('plan.all', { n: pages, direction })
                : s('plan.some', { pages: p('pages', selected.length), list: selected.length > 30 ? `${selected.slice(0, 30).join(', ')}…` : selected.join(', '), direction })}
            </p>
          )}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || selected.length === 0}>{busy ? s('rotating') : s('rotate')}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); setInput(''); }}>{s('chooseAnother')}</button>
          </div>
          {result && <p role="status" data-testid="rot-result">{result}</p>}
        </>
      )}
    </section>
  );
}
