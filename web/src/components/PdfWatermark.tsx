'use client';

import { useEffect, useState } from 'react';
import { download } from '@/lib/image/codec';
import { baseName, loadPdf, readFileBytes } from '@/lib/pdf/edit';
import { parseRanges } from '@/lib/pdf/ranges';
import { firstUnsupportedChar, watermarkPdf } from '@/lib/pdf/tools';
import { PdfDropzone } from './pdf/PdfDropzone';
import { usePdfFile } from './pdf/usePdfFile';

const COLORS: { id: string; label: string; rgb: [number, number, number] }[] = [
  { id: 'grey', label: 'Grey', rgb: [0.5, 0.5, 0.5] },
  { id: 'red', label: 'Red', rgb: [0.85, 0.1, 0.1] },
  { id: 'blue', label: 'Blue', rgb: [0.1, 0.25, 0.85] },
  { id: 'black', label: 'Black', rgb: [0, 0, 0] },
];
const ANGLES = [{ v: 45, label: 'Diagonal' }, { v: 0, label: 'Straight across' }, { v: -45, label: 'Diagonal, other way' }];

export function PdfWatermark() {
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
  if (text.trim() === '') error = 'Type the watermark text.';
  else if (text.length > 60) error = 'Keep the watermark to 60 characters or fewer.';
  else if (bad) error = `The character "${bad}" cannot be drawn. Use letters, numbers and punctuation from Western European languages.`;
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
      setResult(`Added the watermark to ${selected.length} ${selected.length === 1 ? 'page' : 'pages'}.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The watermark could not be added.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tool-box" aria-label="PDF watermark tool">
      {!doc && <PdfDropzone onFiles={onFiles} loading={loading} multiple={false} />}
      {message && <p className="error" role="alert">{message}</p>}
      {doc && file && (
        <>
          <p className="muted"><strong>{file.name}</strong> · {pages} {pages === 1 ? 'page' : 'pages'}</p>
          <div className="controls">
            <label className="field"><span>Watermark text</span><input type="text" value={text} onChange={(e) => setText(e.target.value)} maxLength={80} /></label>
            <label className="field"><span>Text size: <strong>{size} pt</strong></span><input type="range" min={12} max={140} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label="Text size" /></label>
            <label className="field"><span>Visibility: <strong>{opacity}%</strong></span><input type="range" min={5} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} aria-label="Visibility" /></label>
            <label className="field"><span>Direction</span><select value={angle} onChange={(e) => setAngle(Number(e.target.value))}>{ANGLES.map((a) => <option key={a.v} value={a.v}>{a.label}</option>)}</select></label>
            <label className="field"><span>Colour</span><select value={color} onChange={(e) => setColor(e.target.value)}>{COLORS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
            <label className="field"><span>Pages <small className="muted">empty for all</small></span><input type="text" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></label>
          </div>
          {error ? <p className="error" role="status">{error}</p> : <p role="status" aria-live="polite" data-testid="wm-plan">The watermark will be added to {selected.length === pages ? `all ${pages}` : selected.length} {selected.length === 1 ? 'page' : 'pages'}.</p>}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy || !!error || selected.length === 0}>{busy ? 'Adding…' : 'Add watermark and download'}</button>
            <button type="button" className="btn" onClick={() => { reset(); setResult(''); setInput(''); }}>Choose another PDF</button>
          </div>
          {result && <p role="status" data-testid="wm-result">{result}</p>}
        </>
      )}
    </section>
  );
}
