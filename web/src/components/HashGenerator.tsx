'use client';

import { useEffect, useState } from 'react';
import { ALGORITHMS, digest, sameHash, type Algorithm } from '@/lib/security/hash';
import { formatBytes } from '@/lib/image/format';
import { CopyButton } from './Copy';

const MAX_FILE = 500 * 1024 * 1024;

export function HashGenerator() {
  const [mode, setMode] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('hello world');
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<Record<Algorithm, string> | null>(null);
  const [error, setError] = useState('');
  const [compare, setCompare] = useState('');

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        let data: Uint8Array;
        if (mode === 'text') data = new TextEncoder().encode(text);
        else if (file) data = new Uint8Array(await file.arrayBuffer());
        else { if (live) { setHashes(null); setError(''); } return; }
        const out = {} as Record<Algorithm, string>;
        for (const a of ALGORITHMS) out[a] = await digest(data, a);
        if (live) { setHashes(out); setError(''); }
      } catch {
        if (live) { setHashes(null); setError('This file could not be read.'); }
      }
    })();
    return () => { live = false; };
  }, [mode, text, file]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_FILE) { setFile(null); setError(`${f.name}: larger than 500 MB.`); return; }
    setError('');
    setFile(f);
  };
  const match = compare.trim() && hashes ? ALGORITHMS.find((a) => sameHash(hashes[a], compare)) : undefined;

  return (
    <section className="tool-box" aria-label="Hash generator">
      <div className="tabs" role="tablist" aria-label="What to hash">
        {(['text', 'file'] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>{m === 'text' ? 'Text' : 'File'}</button>
        ))}
      </div>
      {mode === 'text' ? (
        <label className="field"><span>Text to hash</span>
          <textarea className="wc-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
      ) : (
        <label className="field"><span>Choose a file{file && <> : <strong>{file.name}</strong> ({formatBytes(file.size)})</>}</span>
          <input type="file" data-testid="file-input" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {hashes && (
        <dl className="result-list" role="status" aria-live="polite">
          {ALGORITHMS.map((a) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd><code className="hash" data-testid={`hash-${a}`}>{hashes[a]}</code> <CopyButton value={hashes[a]} /></dd>
            </div>
          ))}
        </dl>
      )}
      <label className="field"><span>Compare with a hash you were given</span>
        <input type="text" className="code" value={compare} onChange={(e) => setCompare(e.target.value)} placeholder="Paste a hash to check it" spellCheck={false} />
      </label>
      {compare.trim() && hashes && (
        <p role="status" data-testid="hash-compare" className={match ? '' : 'error'}>{match ? `It matches the ${match} hash.` : 'It does not match any of the hashes above.'}</p>
      )}
      <p className="muted"><small>Hashing happens in your browser. Nothing you type or choose is uploaded.</small></p>
    </section>
  );
}
