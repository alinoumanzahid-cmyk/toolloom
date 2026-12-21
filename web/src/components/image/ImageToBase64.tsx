'use client';

import { useState } from 'react';
import { base64Length, bytesToBase64, cssBackground, dataUri, htmlImgTag } from '@/lib/image/base64';
import { formatBytes } from '@/lib/image/format';
import { checkFile } from '@/lib/image/validate';
import { useScreen } from '@/i18n/Screen';
import { Dropzone } from './Dropzone';

type Entry = { id: number; name: string; mime: string; size: number; base64: string };
type Format = 'uri' | 'raw' | 'img' | 'css';
const FORMATS: Format[] = ['uri', 'raw', 'img', 'css'];
const WARN_BYTES = 1024 * 1024;
let next = 0;

export function ImageToBase64() {
  const { s } = useScreen();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [messages, setMessages] = useState<string[]>([]);
  const [format, setFormat] = useState<Format>('uri');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);

  const addFiles = async (files: File[]) => {
    setLoading(true);
    const msgs: string[] = [];
    const added: Entry[] = [];
    for (const f of files) {
      const c = checkFile(f);
      if (!c.ok) { msgs.push(c.reason); continue; }
      try {
        added.push({ id: ++next, name: f.name, mime: f.type, size: f.size, base64: bytesToBase64(new Uint8Array(await f.arrayBuffer())) });
      } catch {
        msgs.push(s('error.unreadable', { name: f.name }));
      }
    }
    setMessages(msgs);
    setEntries((p) => [...p, ...added]);
    setLoading(false);
  };

  const text = (e: Entry): string => {
    const uri = dataUri(e.mime, e.base64);
    return format === 'uri' ? uri : format === 'raw' ? e.base64 : format === 'img' ? htmlImgTag(uri) : cssBackground(uri);
  };
  const copy = async (e: Entry) => {
    try {
      await navigator.clipboard.writeText(text(e));
      setCopied(e.id);
      setTimeout(() => setCopied((c) => (c === e.id ? null : c)), 2000);
    } catch {
      setMessages([s('error.copyBlocked')]);
    }
  };

  return (
    <section className="tool-box" aria-label={s('aria.converter')}>
      <Dropzone onFiles={addFiles} loading={loading} />
      {messages.length > 0 && (
        <ul className="error-list" role="alert">
          {messages.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      {entries.length > 0 && (
        <>
          {/* s('format.uri') s('format.raw') s('format.img') s('format.css') */}
          <div className="tabs" role="tablist" aria-label={s('aria.outputFormat')}>
            {FORMATS.map((f) => (
              <button key={f} role="tab" aria-selected={format === f} className={`tab${format === f ? ' tab-active' : ''}`} onClick={() => setFormat(f)}>{s(`format.${f}`)}</button>
            ))}
          </div>
          <ul className="pdf-list">
            {entries.map((e) => (
              <li key={e.id} className="image-card">
                <div className="image-card-head">
                  <strong className="filename">{e.name}</strong>
                  <button type="button" className="btn btn-quiet" onClick={() => setEntries((p) => p.filter((x) => x.id !== e.id))}>{s('common.images.removeNamed', { name: e.name })}</button>
                </div>
                <p className="muted note">{(() => {
                  const [before, after] = s('lengthNote', { size: formatBytes(e.size), length: '\u0001' }).split('\u0001');
                  return <>{before}<span data-testid="b64-length">{base64Length(e.size).toLocaleString('en-US')}</span>{after}</>;
                })()}</p>
                {e.size > WARN_BYTES && <p className="note">{s('largeNote')}</p>}
                <textarea className="wc-text" readOnly rows={5} value={text(e)} aria-label={s('aria.base64For', { name: e.name })} data-testid="b64-text" />
                <div className="actions">
                  <button type="button" className="btn btn-primary" onClick={() => copy(e)}>{copied === e.id ? s('common.copied') : s('common.copy')}</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="actions"><button type="button" className="btn" onClick={() => { setEntries([]); setMessages([]); }}>{s('clearAll')}</button></div>
        </>
      )}
    </section>
  );
}
