'use client';

import { useEffect, useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { parseRanges } from '@/lib/pdf/ranges';
import { firstUnsupportedChar, watermarkPdf } from '@/lib/pdf/tools';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';
import { useScreen } from '@/i18n/Screen';

const COLORS: { id: string; rgb: [number, number, number] }[] = [
  { id: 'grey', rgb: [0.5, 0.5, 0.5] },
  { id: 'red', rgb: [0.85, 0.1, 0.1] },
  { id: 'blue', rgb: [0.1, 0.25, 0.85] },
  { id: 'black', rgb: [0, 0, 0] },
];
const ANGLES = [{ v: 45, id: 'diagonal' }, { v: 0, id: 'straight' }, { v: -45, id: 'diagonalReverse' }];
// p('plan.all', n) p('plan.some', n) s('color.grey') s('color.red') s('color.blue') s('color.black') s('angle.diagonal') s('angle.straight') s('angle.diagonalReverse')

export function PdfWatermark() {
  const { s, p } = useScreen();
  const { file, doc, pages, message, setMessage, loading, onFiles, reset } = usePdfFile();
  const [text, setText] = useState('CONFIDENTIAL');
  const [size, setSize] = useState(60);
  const [opacity, setOpacity] = useState(30);
  const [angle, setAngle] = useState(45);
  const [color, setColor] = useState('grey');
  const [input, setInput] = useState('');
  const [bad, setBad] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');

  useEffect(() => {
    let live = true;
    firstUnsupportedChar(text).then((c) => { if (live) setBad(c); });
    return () => { live = false; };
  }, [text]);

  let selected: number[] = [];
  let error = '';
  if (text.trim() === '') error = s('error.empty');
  else if (text.length > 60) error = s('error.tooLong');
  else if (bad) error = s('error.badChar', { c: bad });
  else if (pages > 0) {
    if (input.trim() === '') selected = Array.from({ length: pages }, (_, i) => i + 1);
    else { const r = parseRanges(input, pages); if (r.ok) selected = [...new Set(r.groups.flat())].sort((a, b) => a - b); else error = r.error; }
  }

  const run = async () => {
    if (!file || error || selected.length === 0) return;
    setBusy(true);
    setResult('');
    try {
      const fresh = await loadPdf(await readFileBytes(file), file.name);
      const bytes = await watermarkPdf(fresh, selected, { text: text.trim(), size, opacity: opacity / 100, angle, color: COLORS.find((c) => c.id === color)!.rgb });
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${baseName(file.name)}-watermarked.pdf`);
      setResult(p('result', selected.length));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label={s('toolLabel')}>
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {p('pageCount', pages)}</p>
          <div className="controls">
            <label className="field"><span>{s('text')}</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} maxLength={80} /></label>
            <label className="field"><span>{s('size', { value: '\u0000' }).split('\u0000')[0]}<strong>{s('sizeValue', { n: size })}</strong>{s('size', { value: '\u0000' }).split('\u0000')[1]}</span><input type="range" min={12} max={140} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label={s('sizeAria')} /></label>
            <label className="field"><span>{s('opacity', { value: '\u0000' }).split('\u0000')[0]}<strong>{opacity}%</strong>{s('opacity', { value: '\u0000' }).split('\u0000')[1]}</span><input type="range" min={5} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} aria-label={s('opacityAria')} /></label>
            <label className="field"><span>{s('direction')}</span><select value={angle} onChange={(e) => setAngle(Number(e.target.value))}>{ANGLES.map((a) => <option key={a.v} value={a.v}>{s(`angle.${a.id}`)}</option>)}</select></label>
            <label className="field"><span>{s('colour')}</span><select value={color} onChange={(e) => setColor(e.target.value)}>{COLORS.map((c) => <option key={c.id} value={c.id}>{s(`color.${c.id}`)}</option>)}</select></label>
            <label className="field"><span>{s('pages')} <small className="muted">{s('pagesHint')}</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          </div>
          {error ? <p className="error" role="status">{error}</p> : <p role="status" aria-live="polite" data-testid="wm-plan">{p(selected.length === pages ? 'plan.all' : 'plan.some', selected.length)}</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || !!error || selected.length === 0}>{busy ? s('adding') : s('add')}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); setInput(''); }}>{s('another')}</button>
          </div>
          {result && <p role="status" data-testid="wm-result">{result}</p>}
        </>
      )}
    </section>
  );
}
