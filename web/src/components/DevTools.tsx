'use client';

import { useId, useState } from 'react';
import { describeJson, errorContext, formatJson, parseJson, type JsonFormatOptions } from '@/lib/dev/json';
import { decodeBase64, decodeUrl, encodeBase64, encodeUrl, type UrlScope } from '@/lib/dev/text-codec';
import { formatHtml } from '@/lib/dev/html';
import { minifyCss } from '@/lib/dev/css';
import { MAX_UUIDS, RANDOM_LIMIT, RANDOM_MAX_COUNT, generateUuids, randomIntegers, validateRandom } from '@/lib/dev/ids';
import { formatBytes } from '@/lib/image/format';
import { minifyJs, type JsMinify } from '@/lib/dev/js';

function useCopy(value: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  return { copied, copy };
}
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
}

function Box({ label, text, setText, out, options, note, placeholder, code }: { label: string; text: string; setText: (v: string) => void; out: string; options?: React.ReactNode; note?: React.ReactNode; placeholder?: string; code?: boolean }) {
  const id = useId();
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={label}>
      <label htmlFor={`${id}-in`} className="visually-hidden">Your input</label>
      <textarea id={`${id}-in`} className={`wc-text${code ? ' code' : ''}`} rows={9} placeholder={placeholder ?? 'Paste here…'} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      {options}
      {note && <div role="status" aria-live="polite" data-testid="dv-note">{note}</div>}
      <label htmlFor={`${id}-out`} className="visually-hidden">Result</label>
      <textarea id={`${id}-out`} className={`wc-text${code ? ' code' : ''}`} rows={9} readOnly placeholder="The result appears here." value={out} data-testid="dv-out" spellCheck={false} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}

const INDENTS: { v: JsonFormatOptions['indent']; label: string }[] = [{ v: 2, label: '2 spaces' }, { v: 4, label: '4 spaces' }, { v: 'tab', label: 'Tab' }, { v: 'minify', label: 'Minify' }];

export function JsonFormatter() {
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<JsonFormatOptions['indent']>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const r = text.trim() === '' ? null : formatJson(text, { indent, sortKeys });
  return (
    <Box label="JSON formatter" text={text} setText={setText} code placeholder='Paste JSON here, for example {"name":"Ali","tags":["a","b"]}'
      out={r && r.ok ? r.text : ''}
      note={r && !r.ok ? <p className="error">Line {r.error.line}, column {r.error.column}: {r.error.message}.<br /><code className="pre-line">{errorContext(text, r.error)}</code></p> : undefined}
      options={<>
        <div className="controls"><label className="field"><span>Indent</span>
          <select value={String(indent)} onChange={(e) => { const v = e.target.value; setIndent(v === 'tab' || v === 'minify' ? v : (Number(v) as 2 | 4)); }}>
            {INDENTS.map((x) => <option key={String(x.v)} value={String(x.v)}>{x.label}</option>)}
          </select></label></div>
        <fieldset className="checks"><legend>Options</legend><Check label="Sort keys A to Z" checked={sortKeys} onChange={setSortKeys} /></fieldset>
      </>} />
  );
}

export function JsonValidator() {
  const [text, setText] = useState('');
  const r = text.trim() === '' ? null : parseJson(text);
  return (
    <section className="tool-box" aria-label="JSON validator">
      <label htmlFor="jv-in" className="visually-hidden">Your JSON</label>
      <textarea id="jv-in" className="wc-text code" rows={12} placeholder="Paste JSON here to check it…" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      <div role="status" aria-live="polite" data-testid="jv-result">
        {r?.ok && <p className="ok"><strong>Valid JSON.</strong> The top level is {describeJson(r.node)}.</p>}
        {r && !r.ok && <p className="error"><strong>Not valid.</strong> Line {r.error.line}, column {r.error.column}: {r.error.message}.<br /><code className="pre-line">{errorContext(text, r.error)}</code></p>}
      </div>
      <div className="actions"><button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button></div>
    </section>
  );
}

export function Base64Tool() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [padding, setPadding] = useState(true);
  const dec = mode === 'decode' && text ? decodeBase64(text) : null;
  const out = mode === 'encode' ? encodeBase64(text, { urlSafe, padding }) : dec && dec.ok ? dec.text : '';
  return (
    <Box label="Base64 encoder and decoder" text={text} setText={setText} out={out} placeholder={mode === 'encode' ? 'Type or paste text to encode…' : 'Paste Base64 to decode…'}
      note={dec && !dec.ok ? <p className="error">{dec.error}</p> : undefined}
      options={<>
        <fieldset className="checks"><legend>Mode</legend>
          <label className="check"><input type="radio" name="b64-mode" checked={mode === 'encode'} onChange={() => setMode('encode')} /> Encode</label>
          <label className="check"><input type="radio" name="b64-mode" checked={mode === 'decode'} onChange={() => setMode('decode')} /> Decode</label>
        </fieldset>
        {mode === 'encode' && <fieldset className="checks"><legend>Options</legend>
          <Check label="URL-safe (use - and _)" checked={urlSafe} onChange={setUrlSafe} />
          <Check label="Add = padding" checked={padding} onChange={setPadding} />
        </fieldset>}
      </>} />
  );
}

export function UrlTool() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<UrlScope>('component');
  const [plus, setPlus] = useState(false);
  const r = text ? (mode === 'encode' ? encodeUrl(text, scope) : decodeUrl(text, plus)) : null;
  return (
    <Box label="URL encoder and decoder" text={text} setText={setText} out={r && r.ok ? r.text : ''} placeholder={mode === 'encode' ? 'Type or paste text or a URL to encode…' : 'Paste an encoded URL or text to decode…'}
      note={r && !r.ok ? <p className="error">{r.error}</p> : undefined}
      options={<>
        <fieldset className="checks"><legend>Mode</legend>
          <label className="check"><input type="radio" name="url-mode" checked={mode === 'encode'} onChange={() => setMode('encode')} /> Encode</label>
          <label className="check"><input type="radio" name="url-mode" checked={mode === 'decode'} onChange={() => setMode('decode')} /> Decode</label>
        </fieldset>
        {mode === 'encode' ? (
          <fieldset className="checks"><legend>Encode</legend>
            <label className="check"><input type="radio" name="url-scope" checked={scope === 'component'} onChange={() => setScope('component')} /> Whole value (also encodes / ? &amp; = and #)</label>
            <label className="check"><input type="radio" name="url-scope" checked={scope === 'full'} onChange={() => setScope('full')} /> Full URL (keeps / ? &amp; = and # as they are)</label>
          </fieldset>
        ) : <fieldset className="checks"><legend>Options</legend><Check label="Treat + as a space (form data)" checked={plus} onChange={setPlus} /></fieldset>}
      </>} />
  );
}

export function HtmlFormatter() {
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<2 | 4 | 'tab'>(2);
  return (
    <Box label="HTML formatter" text={text} setText={setText} code out={text.trim() ? formatHtml(text, indent) : ''} placeholder="Paste HTML here…"
      options={<div className="controls"><label className="field"><span>Indent</span>
        <select value={String(indent)} onChange={(e) => setIndent(e.target.value === 'tab' ? 'tab' : (Number(e.target.value) as 2 | 4))}>
          <option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option>
        </select></label></div>} />
  );
}

export function CssMinifier() {
  const [text, setText] = useState('');
  const r = minifyCss(text);
  const saved = r.before - r.after;
  return (
    <Box label="CSS minifier" text={text} setText={setText} code out={text.trim() ? r.text : ''} placeholder="Paste CSS here…"
      note={text.trim() ? <p data-testid="css-saved">{formatBytes(r.before)} → {formatBytes(r.after)}. Saved {formatBytes(Math.max(0, saved))} ({r.before ? Math.round((Math.max(0, saved) / r.before) * 100) : 0}%).</p> : undefined} />
  );
}

export function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [ids, setIds] = useState<string[]>([]);
  const n = Math.min(MAX_UUIDS, Math.max(1, Math.floor(count) || 1));
  const shown = ids.map((u) => { let s = hyphens ? u : u.replace(/-/g, ''); if (uppercase) s = s.toUpperCase(); else s = s.toLowerCase(); return s; });
  const out = shown.join('\n');
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label="UUID generator">
      <div className="controls"><label className="field"><span>How many (1 to {MAX_UUIDS})</span><input type="number" min={1} max={MAX_UUIDS} value={count} onChange={(e) => setCount(Number(e.target.value))} /></label></div>
      <fieldset className="checks"><legend>Format</legend>
        <Check label="Upper case" checked={uppercase} onChange={setUppercase} />
        <Check label="Hyphens" checked={hyphens} onChange={setHyphens} />
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setIds(generateUuids(n, { uppercase: false, hyphens: true }))}>Generate</button></div>
      <label htmlFor="uuid-out" className="visually-hidden">UUIDs</label>
      <textarea id="uuid-out" className="wc-text code nowrap" wrap="off" rows={Math.min(14, Math.max(4, shown.length + 1))} readOnly value={out} placeholder="Press Generate." data-testid="dv-out" />
      <div className="actions"><button type="button" className="btn" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy all'}</button></div>
    </section>
  );
}

export function RandomNumberGenerator() {
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('1');
  const [unique, setUnique] = useState(false);
  const [result, setResult] = useState<number[]>([]);
  const err = validateRandom(Number(min), Number(max), Number(count), unique);
  const out = result.join('\n');
  const { copied, copy } = useCopy(result.join(', '));
  return (
    <section className="tool-box" aria-label="Random number generator">
      <div className="controls">
        <label className="field"><span>Smallest</span><input type="number" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} /></label>
        <label className="field"><span>Largest</span><input type="number" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} /></label>
        <label className="field"><span>How many</span><input type="number" inputMode="numeric" min={1} max={RANDOM_MAX_COUNT} value={count} onChange={(e) => setCount(e.target.value)} /></label>
      </div>
      <fieldset className="checks"><legend>Options</legend><Check label="No repeats" checked={unique} onChange={setUnique} /></fieldset>
      {err && <p className="error" role="status">{err}</p>}
      <p className="muted">Whole numbers from {(-RANDOM_LIMIT).toLocaleString('en-US')} to {RANDOM_LIMIT.toLocaleString('en-US')}, up to {RANDOM_MAX_COUNT.toLocaleString('en-US')} at a time.</p>
      <div className="actions"><button type="button" className="btn btn-primary" disabled={!!err} onClick={() => setResult(randomIntegers(Number(min), Number(max), Number(count), unique))}>Generate</button></div>
      {result.length === 1 && <p className="big-result" data-testid="rn-big">{result[0].toLocaleString('en-US')}</p>}
      <label htmlFor="rn-out" className="visually-hidden">Numbers</label>
      <textarea id="rn-out" className="wc-text" rows={Math.min(12, Math.max(3, result.length + 1))} readOnly value={out} placeholder="Press Generate." data-testid="dv-out" />
      <div className="actions"><button type="button" className="btn" onClick={copy} disabled={!result.length}>{copied ? 'Copied' : 'Copy (comma separated)'}</button></div>
    </section>
  );
}

export function JsMinifier() {
  const [text, setText] = useState('');
  const [rename, setRename] = useState(true);
  const [module, setModule] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<JsMinify | null>(null);
  const out = res && res.ok ? res.text : '';
  const { copied, copy } = useCopy(out);
  const run = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try { setRes(await minifyJs(text, { rename, module })); } finally { setBusy(false); }
  };
  return (
    <section className="tool-box" aria-label="JavaScript minifier">
      <label htmlFor="js-in" className="visually-hidden">Your JavaScript</label>
      <textarea id="js-in" className="wc-text code" rows={10} placeholder="Paste JavaScript here…" value={text} onChange={(e) => { setText(e.target.value); setRes(null); }} spellCheck={false} />
      <fieldset className="checks"><legend>Options</legend>
        <Check label="Shorten variable and function names inside functions" checked={rename} onChange={(v) => { setRename(v); setRes(null); }} />
        <Check label="My code is an ES module (also shortens top-level names)" checked={module} onChange={(v) => { setModule(v); setRes(null); }} />
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={run} disabled={busy || !text.trim()}>{busy ? 'Minifying…' : 'Minify'}</button></div>
      <div role="status" aria-live="polite" data-testid="js-note">
        {res && !res.ok && <p className="error">{res.line ? `Line ${res.line}${res.column ? `, column ${res.column}` : ''}: ` : ''}{res.message}</p>}
        {res && res.ok && <p data-testid="js-saved">{formatBytes(res.before)} → {formatBytes(res.after)}. Saved {formatBytes(Math.max(0, res.before - res.after))} ({res.before ? Math.round((Math.max(0, res.before - res.after) / res.before) * 100) : 0}%).</p>}
      </div>
      <label htmlFor="js-out" className="visually-hidden">Result</label>
      <textarea id="js-out" className="wc-text code" rows={8} readOnly placeholder="The minified code appears here." value={out} data-testid="dv-out" spellCheck={false} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => { setText(''); setRes(null); }} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
