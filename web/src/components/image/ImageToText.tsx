'use client';

import { useEffect, useState } from 'react';
import { checkFile } from '@/lib/image/validate';
import { LANGUAGES, countWords, languageOf, recognize, textFileName, type OcrResult } from '@/lib/image/ocr';
import { download } from '@/lib/image/codec';
import { formatBytes } from '@/lib/image/format';
import { CopyButton } from '../Copy';
import { Dropzone } from './Dropzone';

export function ImageToText() {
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
    setBusy(true); setError(''); setResult(null); setProgress({ percent: 0, status: 'Getting the reader ready…' });
    try {
      const r = await recognize(file, lang, { evenLight }, (percent, status) => setProgress({ percent, status }));
      setResult(r); setText(r.text);
    } catch (e) {
      setError(e instanceof Error && /could not be read|larger than/.test(e.message) ? e.message : 'The text could not be read from this image. Try a clearer picture.');
    } finally { setBusy(false); }
  };

  const clear = () => { setFile(null); setPreview(''); setResult(null); setText(''); setError(''); };

  return (
    <section className="tool-box" aria-label="Image to text">
      {!file && <Dropzone onFiles={choose} loading={false} text={{ title: 'Drag and drop a picture here', hint: 'JPG, PNG or WebP, up to 50 MB. A photo of a page, a screenshot or a scan. 14 languages.', button: 'Choose a picture', label: 'Choose a picture', multiple: false }} />}
      {error && <p className="error" role="alert" data-testid="ocr-error">{error}</p>}
      {file && (
        <>
          <div className="ocr-file">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview && <img src={preview} alt="The picture you chose" className="ocr-preview" />}
            <p data-testid="ocr-file"><strong>{file.name}</strong> ({formatBytes(file.size)})</p>
          </div>
          <label className="field"><span>Language of the text</span>
            <select value={lang} onChange={(e) => { setLang(e.target.value); setResult(null); setText(''); }} disabled={busy} data-testid="ocr-lang">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={evenLight} onChange={(e) => setEvenLight(e.target.checked)} disabled={busy} data-testid="ocr-even" /> Even out shadows and uneven light</label>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>{busy ? 'Reading…' : result ? 'Read it again' : 'Extract text'}</button>
            <button type="button" className="btn" onClick={clear} disabled={busy}>Choose another picture</button>
          </div>
          {busy && (
            <div role="status" aria-live="polite" data-testid="ocr-progress">
              <progress max={100} value={progress.percent} aria-label="Progress" />
              <p className="muted">{progress.status} {progress.percent}%{progress.percent === 0 && ' The first time can take a few seconds while the reader loads.'}</p>
            </div>
          )}
        </>
      )}
      {result && (
        <div role="status" aria-live="polite">
          {result.text ? (
            <>
              <p data-testid="ocr-confidence">Found <strong>{countWords(text)}</strong> words. Confidence about <strong>{result.confidence}%</strong>. Check the text, since small mistakes are normal. You can edit it below.</p>
              {result.confidence < 75 && !evenLight && <p className="muted" data-testid="ocr-hint">Low confidence. If the picture has a shadow or uneven light, tick Even out shadows and uneven light, then read it again.</p>}
              <label className="field"><span>Your text</span>
                <textarea className="wc-text" rows={12} dir={languageOf(lang).rtl ? 'rtl' : 'auto'} value={text} onChange={(e) => setText(e.target.value)} data-testid="ocr-text" />
              </label>
              <div className="actions">
                <CopyButton value={text} primary />
                <button type="button" className="btn" onClick={() => download(new Blob([text], { type: 'text/plain;charset=utf-8' }), textFileName(file!.name))}>Download .txt</button>
              </div>
            </>
          ) : <p className="error" data-testid="ocr-empty">No text was found. Try a sharper, straighter picture with dark text on a light background.</p>}
        </div>
      )}
      <p className="muted"><small>The picture is read on your device. It is never uploaded. Pick the language of the text before you start.</small></p>
    </section>
  );
}
