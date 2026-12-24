'use client';

import { useEffect, useState } from 'react';
import { ALGORITHMS, digest, sameHash, type Algorithm } from '@/lib/security/hash';
import { formatBytes } from '@/lib/image/format';
import { CopyButton } from './Copy';
import { useScreen } from '@/i18n/Screen';

const MAX_FILE = 500 * 1024 * 1024;

export function HashGenerator() {
  const { s } = useScreen();
  const [mode, setMode] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('hello world');
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<Record<Algorithm, string> | null>(null);
  const [error, setError] = useState<{ k: 'read' } | { k: 'big'; name: string } | null>(null);
  const [compare, setCompare] = useState('');

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        let data: Uint8Array;
        if (mode === 'text') data = new TextEncoder().encode(text);
        else if (file) data = new Uint8Array(await file.arrayBuffer());
        else { if (live) { setHashes(null); setError(null); } return; }
        const out = {} as Record<Algorithm, string>;
        for (const a of ALGORITHMS) out[a] = await digest(data, a);
        if (live) { setHashes(out); setError(null); }
      } catch {
        if (live) { setHashes(null); setError({ k: 'read' }); }
      }
    })();
    return () => { live = false; };
  }, [mode, text, file]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_FILE) { setFile(null); setError({ k: 'big', name: f.name }); return; }
    setError(null);
    setFile(f);
  };
  const match = compare.trim() && hashes ? ALGORITHMS.find((a) => sameHash(hashes[a], compare)) : undefined;

  return (
    <section className="tool-box" aria-label={s('ariaTool')}>
      <div className="tabs" role="tablist" aria-label={s('ariaMode')}>
        {(['text', 'file'] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>{m === 'text' ? s('tabText') : s('tabFile')}</button>
        ))}
      </div>
      {mode === 'text' ? (
        <label className="field"><span>{s('textLabel')}</span>
          <textarea className="wc-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
      ) : (
        <label className="field"><span>{s('fileLabel')}{file && <> : <strong>{file.name}</strong> ({formatBytes(file.size)})</>}</span>
          <input type="file" data-testid="file-input" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
      {error && <p className="error" role="alert">{error.k === 'read' ? s('error.read') : s('error.tooBig', { name: error.name })}</p>}
      {hashes && (
        <dl className="result-list" aria-live="polite" aria-atomic="true">
          {ALGORITHMS.map((a) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd><code className="hash" data-testid={`hash-${a}`}>{hashes[a]}</code> <CopyButton value={hashes[a]} /></dd>
            </div>
          ))}
        </dl>
      )}
      <label className="field"><span>{s('compareLabel')}</span>
        <input type="text" className="code" value={compare} onChange={(e) => setCompare(e.target.value)} placeholder={s('comparePlaceholder')} spellCheck={false} />
      </label>
      {compare.trim() && hashes && (
        <p role="status" data-testid="hash-compare" className={match ? '' : 'error'}>{match ? s('matchYes', { name: match }) : s('matchNo')}</p>
      )}
      <p className="muted"><small>{s('privacy')}</small></p>
    </section>
  );
}
