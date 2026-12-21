'use client';

import { useEffect, useState } from 'react';
import { checkFile } from '@/lib/image/validate';
import { LANGUAGES, countWords, languageOf, recognize, textFileName, type OcrResult } from '@/lib/image/ocr';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { useScreen } from '@/i18n/Screen';
import { CopyButton } from '../Copy';
import { Dropzone } from './Dropzone';

export function ImageToText() {
  const { s } = useScreen();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, status: '' });
  const [result, setResult] = useState<OcrResult | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [lang, setLang] = useState('eng');
  const [evenLight, setEvenLight] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const t = setTimeout(() => setPreview(url), 0);
    return () => { clearTimeout(t); URL.revokeObjectURL(url); };
  }, [file]);

  const choose = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const c = checkFile(f);
    if (!c.ok) { setError(c.reason); return; }
    setError(''); setResult(null); setText(''); setPreview(''); setFile(f);
  };

  const run = async () => {
    if (!file) return;
    setBusy(true); setError(''); setResult(null); setProgress({ percent: 0, status: s('status.getting') });
    try {
      const r = await recognize(file, lang, { evenLight }, (percent, status) => setProgress({ percent, status: status === 'Getting the reader ready…' ? s('status.getting') : s('status.reading') }));
      setResult(r); setText(r.text);
    } catch (e) {
      setError(e instanceof Error && /could not be read|larger than/.test(e.message) ? e.message : s('error.read'));
    } finally { setBusy(false); }
  };

  const clear = () => { setFile(null); setPreview(''); setResult(null); setText(''); setError(''); };

  return (
    <section className="tool-box" aria-label={s('ariaLabel')}>
      {!file && <Dropzone onFiles={choose} loading={false} text={{ title: s('drop.title'), hint: s('drop.hint'), button: s('drop.button'), label: s('drop.button'), multiple: false }} />}
      {error && <p className="error" role="alert" data-testid="ocr-error">{error}</p>}
      {file && (
        <>
          <div className="ocr-file">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview && <img src={preview} alt={s('preview.alt')} className="ocr-preview" />}
            <p data-testid="ocr-file"><strong>{file.name}</strong> ({formatBytes(file.size)})</p>
          </div>
          <label className="field"><span>{s('language')}</span>
            {/* s('lang.eng') s('lang.spa') s('lang.fra') s('lang.deu') s('lang.por') s('lang.ita') s('lang.rus') s('lang.tur') s('lang.ara') s('lang.urd') s('lang.hin') s('lang.chi_sim') s('lang.jpn') s('lang.kor') */}
            <select value={lang} onChange={(e) => { setLang(e.target.value); setResult(null); setText(''); }} disabled={busy} data-testid="ocr-lang">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{s(`lang.${l.code}`)}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={evenLight} onChange={(e) => setEvenLight(e.target.checked)} disabled={busy} data-testid="ocr-even" /> {s('evenLight')}</label>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>{busy ? s('reading') : result ? s('readAgain') : s('extract')}</button>
            <button type="button" className="btn" onClick={clear} disabled={busy}>{s('chooseAnother')}</button>
          </div>
          {busy && (
            <div role="status" aria-live="polite" data-testid="ocr-progress">
              <progress max={100} value={progress.percent} aria-label={s('progress')} />
              <p className="muted">{progress.status} {progress.percent}%{progress.percent === 0 && ` ${s('firstTime')}`}</p>
            </div>
          )}
        </>
      )}
      {result && (
        <div role="status" aria-live="polite">
          {result.text ? (
            <>
              <p data-testid="ocr-confidence">{s('found', { words: '\u0000w', confidence: '\u0000c' }).split(/(\u0000[wc])/).map((part, i) => part === '\u0000w' ? <strong key={i}>{countWords(text)}</strong> : part === '\u0000c' ? <strong key={i}>{result.confidence}%</strong> : part)}</p>
              {result.confidence < 75 && !evenLight && <p className="muted" data-testid="ocr-hint">{s('lowConfidence')}</p>}
              <label className="field"><span>{s('yourText')}</span>
                <textarea className="wc-text" rows={12} dir={languageOf(lang).rtl ? 'rtl' : 'auto'} value={text} onChange={(e) => setText(e.target.value)} data-testid="ocr-text" />
              </label>
              <div className="actions">
                <CopyButton value={text} primary />
                <button type="button" className="btn" onClick={() => download(new Blob([text], { type: 'text/plain;charset=utf-8' }), textFileName(file!.name))}>{s('downloadTxt')}</button>
              </div>
            </>
          ) : <p className="error" data-testid="ocr-empty">{s('empty')}</p>}
        </div>
      )}
      <p className="muted"><small>{s('privacy')}</small></p>
    </section>
  );
}
