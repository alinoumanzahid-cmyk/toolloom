'use client';

import { useId, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { errorContext, formatJson, parseJson, type JsonFormatOptions, type JsonNode } from '@/lib/dev/json';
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

function Box({ label, text, setText, out, options, note, placeholder, code, t }: { label: string; text: string; setText: (v: string) => void; out: string; options?: React.ReactNode; note?: React.ReactNode; placeholder?: string; code?: boolean; t?: { input: string; result: string; resultPlaceholder: string; copy: string; copied: string; clear: string } }) {
  const id = useId();
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={label}>
      <label htmlFor={`${id}-in`} className="visually-hidden">{t?.input ?? 'Your input'}</label>
      <textarea id={`${id}-in`} className={`wc-text${code ? ' code' : ''}`} rows={9} placeholder={placeholder ?? 'Paste here…'} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      {options}
      {note && <div role="status" aria-live="polite" data-testid="dv-note">{note}</div>}
      <label htmlFor={`${id}-out`} className="visually-hidden">{t?.result ?? 'Result'}</label>
      <textarea id={`${id}-out`} className={`wc-text${code ? ' code' : ''}`} rows={9} readOnly placeholder={t?.resultPlaceholder ?? 'The result appears here.'} value={out} data-testid="dv-out" spellCheck={false} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? (t?.copied ?? 'Copied') : (t?.copy ?? 'Copy')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{t?.clear ?? 'Clear'}</button>
      </div>
    </section>
  );
}

const INDENTS: { v: JsonFormatOptions['indent'] }[] = [{ v: 2 }, { v: 4 }, { v: 'tab' }, { v: 'minify' }];

function useBoxText() {
  const { s } = useScreen();
  return { input: s('yourInput'), result: s('result'), resultPlaceholder: s('resultPlaceholder'), copy: s('common.copy'), copied: s('common.copied'), clear: s('common.clear') };
}

/** English messages from the JSON parser in src/lib/dev/json.ts, shown in the visitor's language when known. */
function useJsonError() {
  const { s } = useScreen();
  return (m: string): string => {
    if (m === 'There is nothing to check. Paste some JSON.') return s('jsonError.empty');
    if (m === 'A line break or control character inside a string must be written as \\n or similar') return s('jsonError.control');
    if (m === 'A \\u escape needs four hex digits') return s('jsonError.unicode');
    if (m === 'This string is not closed. Add a closing quote') return s('jsonError.unclosed');
    if (m === 'This is nested too deeply') return s('jsonError.deep');
    if (m === 'Remove the comma before }') return s('jsonError.commaBrace');
    if (m === 'Remove the comma before ]') return s('jsonError.commaBracket');
    if (m === 'Keys and strings need double quotes, not single quotes') return s('jsonError.singleQuotesKeys');
    if (m === 'Strings need double quotes, not single quotes') return s('jsonError.singleQuotes');
    if (m === 'The JSON ends too early. Something is missing') return s('jsonError.endsEarly');
    let g = /^Invalid escape \\(.*)$/.exec(m);
    if (g) return s('jsonError.escape', { found: g[1] });
    g = /^Expected a key in double quotes, found (.*)$/.exec(m);
    if (g) return s('jsonError.expectedKey', { found: g[1] });
    g = /^Expected “:” after the key, found (.*)$/.exec(m);
    if (g) return s('jsonError.expectedColon', { found: g[1] });
    g = /^Expected “,” or “}”, found (.*)$/.exec(m);
    if (g) return s('jsonError.expectedCommaBrace', { found: g[1] });
    g = /^Expected “,” or “]”, found (.*)$/.exec(m);
    if (g) return s('jsonError.expectedCommaBracket', { found: g[1] });
    g = /^Invalid number near “(.*)”$/.exec(m);
    if (g) return s('jsonError.number', { found: g[1] });
    g = /^Unexpected (.*) after the end of the JSON$/.exec(m);
    if (g) return s('jsonError.afterEnd', { found: g[1] });
    g = /^Unexpected (.*)$/.exec(m);
    if (g) return s('jsonError.unexpected', { found: g[1] });
    return m;
  };
}

export function JsonFormatter() {
  const { s } = useScreen();
  const boxText = useBoxText();
  const jsonError = useJsonError();
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<JsonFormatOptions['indent']>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const r = text.trim() === '' ? null : formatJson(text, { indent, sortKeys });
  return (
    <Box label={s('jsonFormatter.label')} t={boxText} text={text} setText={setText} code placeholder={s('jsonFormatter.placeholder')}
      out={r && r.ok ? r.text : ''}
      note={r && !r.ok ? <p className="error">{s('jsonFormatter.errorAt', { line: r.error.line, column: r.error.column, message: jsonError(r.error.message) })}<br /><code className="pre-line">{errorContext(text, r.error)}</code></p> : undefined}
      options={<>
        <div className="controls"><label className="field"><span>{s('indent')}</span>
          <select value={String(indent)} onChange={(e) => { const v = e.target.value; setIndent(v === 'tab' || v === 'minify' ? v : (Number(v) as 2 | 4)); }}>
            {INDENTS.map((x) => <option key={String(x.v)} value={String(x.v)}>{x.v === 2 ? s('indent.2') : x.v === 4 ? s('indent.4') : x.v === 'tab' ? s('indent.tab') : s('indent.minify')}</option>)}
          </select></label></div>
        <fieldset className="checks"><legend>{s('options')}</legend><Check label={s('jsonFormatter.sortKeys')} checked={sortKeys} onChange={setSortKeys} /></fieldset>
      </>} />
  );
}

export function JsonValidator() {
  const { s, p } = useScreen();
  const jsonError = useJsonError();
  const [text, setText] = useState('');
  const r = text.trim() === '' ? null : parseJson(text);
  const describe = (n: JsonNode): string => {
    if (n.t === 'obj') return p('jv.object', n.pairs.length);
    if (n.t === 'arr') return p('jv.array', n.items.length);
    if (n.raw.startsWith('"')) return s('jv.string');
    if (n.raw === 'true' || n.raw === 'false') return s('jv.boolean');
    return n.raw === 'null' ? s('jv.null') : s('jv.number');
  };
  return (
    <section className="tool-box" aria-label={s('jv.aria')}>
      <label htmlFor="jv-in" className="visually-hidden">{s('jv.label')}</label>
      <textarea id="jv-in" className="wc-text code" rows={12} placeholder={s('jv.placeholder')} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      <div role="status" aria-live="polite" data-testid="jv-result">
        {r?.ok && <p className="ok"><strong>{s('jv.valid')}</strong> {s('jv.topLevel', { what: describe(r.node) })}</p>}
        {r && !r.ok && <p className="error"><strong>{s('jv.invalid')}</strong> {s('jv.errorAt', { line: r.error.line, column: r.error.column, message: jsonError(r.error.message) })}<br /><code className="pre-line">{errorContext(text, r.error)}</code></p>}
      </div>
      <div className="actions"><button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button></div>
    </section>
  );
}

export function Base64Tool() {
  const { s } = useScreen();
  const boxText = useBoxText();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [padding, setPadding] = useState(true);
  const dec = mode === 'decode' && text ? decodeBase64(text) : null;
  const out = mode === 'encode' ? encodeBase64(text, { urlSafe, padding }) : dec && dec.ok ? dec.text : '';
  const decError = (m: string): string => {
    if (m === 'Too many “=” at the end.') return s('base64Error.tooManyPadding');
    if (m === 'This is not valid Base64. The length is wrong.') return s('base64Error.length');
    if (m === 'The “=” padding does not match the length.') return s('base64Error.paddingMismatch');
    if (m === 'This decodes to data that is not text (it may be a file or image).') return s('base64Error.notText');
    const g = /^This is not valid Base64\. Found “(.*)”\.$/.exec(m);
    if (g) return s('base64Error.badChar', { found: g[1] });
    return m;
  };
  return (
    <Box label={s('base64.label')} t={boxText} text={text} setText={setText} out={out} placeholder={mode === 'encode' ? s('base64.placeholderEncode') : s('base64.placeholderDecode')}
      note={dec && !dec.ok ? <p className="error">{decError(dec.error)}</p> : undefined}
      options={<>
        <fieldset className="checks"><legend>{s('mode')}</legend>
          <label className="check"><input type="radio" name="b64-mode" checked={mode === 'encode'} onChange={() => setMode('encode')} /> {s('encode')}</label>
          <label className="check"><input type="radio" name="b64-mode" checked={mode === 'decode'} onChange={() => setMode('decode')} /> {s('decode')}</label>
        </fieldset>
        {mode === 'encode' && <fieldset className="checks"><legend>{s('options')}</legend>
          <Check label={s('base64.urlSafe')} checked={urlSafe} onChange={setUrlSafe} />
          <Check label={s('base64.padding')} checked={padding} onChange={setPadding} />
        </fieldset>}
      </>} />
  );
}

export function UrlTool() {
  const { s } = useScreen();
  const boxText = useBoxText();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<UrlScope>('component');
  const [plus, setPlus] = useState(false);
  const r = text ? (mode === 'encode' ? encodeUrl(text, scope) : decodeUrl(text, plus)) : null;
  return (
    <Box label={s('url.label')} t={boxText} text={text} setText={setText} out={r && r.ok ? r.text : ''} placeholder={mode === 'encode' ? s('url.placeholderEncode') : s('url.placeholderDecode')}
      note={r && !r.ok ? <p className="error">{r.error}</p> : undefined}
      options={<>
        <fieldset className="checks"><legend>{s('url.mode')}</legend>
          <label className="check"><input type="radio" name="url-mode" checked={mode === 'encode'} onChange={() => setMode('encode')} /> {s('url.encode')}</label>
          <label className="check"><input type="radio" name="url-mode" checked={mode === 'decode'} onChange={() => setMode('decode')} /> {s('url.decode')}</label>
        </fieldset>
        {mode === 'encode' ? (
          <fieldset className="checks"><legend>{s('url.encode')}</legend>
            <label className="check"><input type="radio" name="url-scope" checked={scope === 'component'} onChange={() => setScope('component')} /> {s('url.scopeComponent')}</label>
            <label className="check"><input type="radio" name="url-scope" checked={scope === 'full'} onChange={() => setScope('full')} /> {s('url.scopeFull')}</label>
          </fieldset>
        ) : <fieldset className="checks"><legend>{s('options')}</legend><Check label={s('url.plus')} checked={plus} onChange={setPlus} /></fieldset>}
      </>} />
  );
}

export function HtmlFormatter() {
  const { s } = useScreen();
  const t = useBoxText();
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<2 | 4 | 'tab'>(2);
  return (
    <Box t={t} label={s('htmlFormatter.label')} text={text} setText={setText} code out={text.trim() ? formatHtml(text, indent) : ''} placeholder={s('htmlFormatter.placeholder')}
      options={<div className="controls"><label className="field"><span>{s('indent')}</span>
        <select value={String(indent)} onChange={(e) => setIndent(e.target.value === 'tab' ? 'tab' : (Number(e.target.value) as 2 | 4))}>
          <option value="2">{s('indent.2')}</option><option value="4">{s('indent.4')}</option><option value="tab">{s('indent.tab')}</option>
        </select></label></div>} />
  );
}

export function CssMinifier() {
  const { s } = useScreen();
  const t = useBoxText();
  const [text, setText] = useState('');
  const r = minifyCss(text);
  const saved = r.before - r.after;
  return (
    <Box t={t} label={s('cssMinifier.label')} text={text} setText={setText} code out={text.trim() ? r.text : ''} placeholder={s('cssMinifier.placeholder')}
      note={text.trim() ? <p data-testid="css-saved">{s('saved', { before: formatBytes(r.before), after: formatBytes(r.after), saved: formatBytes(Math.max(0, saved)), percent: r.before ? Math.round((Math.max(0, saved) / r.before) * 100) : 0 })}</p> : undefined} />
  );
}

export function UuidGenerator() {
  const { s } = useScreen();
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [ids, setIds] = useState<string[]>([]);
  const n = Math.min(MAX_UUIDS, Math.max(1, Math.floor(count) || 1));
  const shown = ids.map((u) => { let v = hyphens ? u : u.replace(/-/g, ''); if (uppercase) v = v.toUpperCase(); else v = v.toLowerCase(); return v; });
  const out = shown.join('\n');
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={s('uuid.label')}>
      <div className="controls"><label className="field"><span>{s('uuid.howMany', { max: MAX_UUIDS })}</span><input type="number" min={1} max={MAX_UUIDS} value={count} onChange={(e) => setCount(Number(e.target.value))} /></label></div>
      <fieldset className="checks"><legend>{s('uuid.format')}</legend>
        <Check label={s('uuid.upper')} checked={uppercase} onChange={setUppercase} />
        <Check label={s('uuid.hyphens')} checked={hyphens} onChange={setHyphens} />
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={() => setIds(generateUuids(n, { uppercase: false, hyphens: true }))}>{s('generate')}</button></div>
      <label htmlFor="uuid-out" className="visually-hidden">{s('uuid.output')}</label>
      <textarea id="uuid-out" className="wc-text code nowrap" wrap="off" rows={Math.min(14, Math.max(4, shown.length + 1))} readOnly value={out} placeholder={s('pressGenerate')} data-testid="dv-out" />
      <div className="actions"><button type="button" className="btn" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('uuid.copyAll')}</button></div>
    </section>
  );
}

export function RandomNumberGenerator() {
  const { s, locale } = useScreen();
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('1');
  const [unique, setUnique] = useState(false);
  const [result, setResult] = useState<number[]>([]);
  const err = validateRandom(Number(min), Number(max), Number(count), unique);
  const out = result.join('\n');
  const { copied, copy } = useCopy(result.join(', '));
  const errText = (m: string): string => {
    if (m === 'Enter whole numbers for the smallest and largest value.') return s('random.error.whole');
    if (m === 'Use numbers between -1,000,000,000 and 1,000,000,000.') return s('random.error.limit');
    if (m === 'The smallest value must not be larger than the largest value.') return s('random.error.order');
    let g = /^Ask for between 1 and (\d+) numbers\.$/.exec(m);
    if (g) return s('random.error.count', { max: g[1] });
    g = /^There are only (.+) different numbers in that range, so (\d+) unique numbers are not possible\.$/.exec(m);
    if (g) return s('random.error.unique', { total: g[1], count: g[2] });
    return m;
  };
  return (
    <section className="tool-box" aria-label={s('random.label')}>
      <div className="controls">
        <label className="field"><span>{s('random.smallest')}</span><input type="number" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} /></label>
        <label className="field"><span>{s('random.largest')}</span><input type="number" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} /></label>
        <label className="field"><span>{s('random.howMany')}</span><input type="number" inputMode="numeric" min={1} max={RANDOM_MAX_COUNT} value={count} onChange={(e) => setCount(e.target.value)} /></label>
      </div>
      <fieldset className="checks"><legend>{s('options')}</legend><Check label={s('random.noRepeats')} checked={unique} onChange={setUnique} /></fieldset>
      {err && <p className="error" role="status">{errText(err)}</p>}
      <p className="muted">{s('random.range', { min: (-RANDOM_LIMIT).toLocaleString(locale), max: RANDOM_LIMIT.toLocaleString(locale), count: RANDOM_MAX_COUNT.toLocaleString(locale) })}</p>
      <div className="actions"><button type="button" className="btn btn-primary" disabled={!!err} onClick={() => setResult(randomIntegers(Number(min), Number(max), Number(count), unique))}>{s('generate')}</button></div>
      {result.length === 1 && <p className="big-result" data-testid="rn-big">{result[0].toLocaleString(locale)}</p>}
      <label htmlFor="rn-out" className="visually-hidden">{s('random.output')}</label>
      <textarea id="rn-out" className="wc-text" rows={Math.min(12, Math.max(3, result.length + 1))} readOnly value={out} placeholder={s('pressGenerate')} data-testid="dv-out" />
      <div className="actions"><button type="button" className="btn" onClick={copy} disabled={!result.length}>{copied ? s('common.copied') : s('random.copyComma')}</button></div>
    </section>
  );
}

export function JsMinifier() {
  const { s } = useScreen();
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
    <section className="tool-box" aria-label={s('jsMinifier.label')}>
      <label htmlFor="js-in" className="visually-hidden">{s('jsMinifier.yourJs')}</label>
      <textarea id="js-in" className="wc-text code" rows={10} placeholder={s('jsMinifier.placeholder')} value={text} onChange={(e) => { setText(e.target.value); setRes(null); }} spellCheck={false} />
      <fieldset className="checks"><legend>{s('options')}</legend>
        <Check label={s('jsMinifier.rename')} checked={rename} onChange={(v) => { setRename(v); setRes(null); }} />
        <Check label={s('jsMinifier.module')} checked={module} onChange={(v) => { setModule(v); setRes(null); }} />
      </fieldset>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={run} disabled={busy || !text.trim()}>{busy ? s('jsMinifier.minifying') : s('jsMinifier.minify')}</button></div>
      <div role="status" aria-live="polite" data-testid="js-note">
        {res && !res.ok && <p className="error">{res.line ? (res.column ? s('jsMinifier.lineColumn', { line: res.line, column: res.column }) : s('jsMinifier.line', { line: res.line })) : ''}{res.message}</p>}
        {res && res.ok && <p data-testid="js-saved">{s('saved', { before: formatBytes(res.before), after: formatBytes(res.after), saved: formatBytes(Math.max(0, res.before - res.after)), percent: res.before ? Math.round((Math.max(0, res.before - res.after) / res.before) * 100) : 0 })}</p>}
      </div>
      <label htmlFor="js-out" className="visually-hidden">{s('result')}</label>
      <textarea id="js-out" className="wc-text code" rows={8} readOnly placeholder={s('jsMinifier.outPlaceholder')} value={out} data-testid="dv-out" spellCheck={false} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('common.copy')}</button>
        <button type="button" className="btn" onClick={() => { setText(''); setRes(null); }} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
