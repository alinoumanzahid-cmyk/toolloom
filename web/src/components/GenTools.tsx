'use client';

import { useId, useRef, useState } from 'react';
import { BARCODE_TYPES, QUIET, barRuns, barcodeSvg, displayText, encodeBarcode, type BarcodeType } from '@/lib/barcode';
import { buildUtm, type UtmOptions } from '@/lib/gen/utm';
import { FONTS, signatureHtml, type SignatureFields } from '@/lib/gen/signature';
import { invoiceTotals } from '@/lib/gen/invoice';
import { buildInvoicePdf } from '@/lib/gen/invoice-pdf';
import { firstUnsupportedChar } from '@/lib/pdf/tools';
import { download } from '@/lib/image/codec';
import { formatMoney } from '@/lib/finance/money';

function useCopy(value: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  };
  return { copied, copy };
}
function TextField({ label, value, onChange, hint, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; type?: string; placeholder?: string }) {
  return (
    <label className="field"><span>{label}{hint && <small className="muted"> {hint}</small>}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} spellCheck={false} /></label>
  );
}

// ---------------- Barcode ----------------
const EXAMPLES: Record<BarcodeType, string> = { code128: 'ToolLoom 26', ean13: '590123412345', upca: '03600029145', code39: 'SKU-0042' };

export function BarcodeGenerator() {
  const [type, setType] = useState<BarcodeType>('code128');
  const [text, setText] = useState('');
  const [moduleWidth, setModuleWidth] = useState(3);
  const [height, setHeight] = useState(100);
  const [showText, setShowText] = useState(true);
  const b = text.trim() === '' ? null : encodeBarcode(type, text);
  const opts = { moduleWidth, height, showText, quiet: QUIET };
  const hint = BARCODE_TYPES.find((t) => t.v === type)!.hint;

  const downloadSvg = () => { if (b && b.ok) download(new Blob([barcodeSvg(type, b, opts)], { type: 'image/svg+xml' }), `barcode-${type}.svg`); };
  const downloadPng = () => {
    if (!b || !b.ok) return;
    const w = (b.modules.length + QUIET * 2) * moduleWidth;
    const fontPx = Math.round(moduleWidth * 8);
    const textH = showText ? fontPx + 6 : 0;
    const h = height + textH + 8;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#000';
    for (const [s, n] of barRuns(b.modules)) ctx.fillRect((s + QUIET) * moduleWidth, 4, n * moduleWidth, height);
    if (showText) { ctx.font = `${fontPx}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(displayText(type, b.text), w / 2, 4 + height + textH - 3); }
    canvas.toBlob((blob) => { if (blob) download(blob, `barcode-${type}.png`); }, 'image/png');
  };

  const w = b && b.ok ? (b.modules.length + QUIET * 2) * moduleWidth : 0;
  const textH = showText ? Math.round(moduleWidth * 8) + 6 : 0;
  return (
    <section className="tool-box" aria-label="Barcode generator">
      <div className="controls">
        <label className="field"><span>Barcode type</span>
          <select value={type} onChange={(e) => setType(e.target.value as BarcodeType)}>{BARCODE_TYPES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}</select>
        </label>
        <TextField label="Text or number" value={text} onChange={setText} placeholder={`For example ${EXAMPLES[type]}`} />
      </div>
      <p className="muted">{hint}</p>
      <div className="controls">
        <label className="field"><span>Bar width: <strong>{moduleWidth}</strong></span><input type="range" min={1} max={6} value={moduleWidth} onChange={(e) => setModuleWidth(Number(e.target.value))} aria-label="Bar width" /></label>
        <label className="field"><span>Height: <strong>{height}</strong></span><input type="range" min={40} max={240} step={10} value={height} onChange={(e) => setHeight(Number(e.target.value))} aria-label="Height" /></label>
      </div>
      <label className="check"><input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} /> Show the number under the bars</label>
      {b && !b.ok && <p className="error" role="status">{b.error}</p>}
      {b && b.ok && (
        <>
          <p role="status" aria-live="polite" data-testid="bc-text">Encoded: <strong>{b.text}</strong></p>
          <div className="barcode-preview">
            <svg role="img" aria-label={`Barcode for ${b.text}`} width={w} height={height + textH + 8} viewBox={`0 0 ${w} ${height + textH + 8}`} data-testid="bc-svg">
              <rect width={w} height={height + textH + 8} fill="#fff" />
              {barRuns(b.modules).map(([s, n]) => <rect key={s} x={(s + QUIET) * moduleWidth} y={4} width={n * moduleWidth} height={height} fill="#000" />)}
              {showText && <text x={w / 2} y={4 + height + textH - 3} fontFamily="monospace" fontSize={Math.round(moduleWidth * 8)} textAnchor="middle" fill="#000">{displayText(type, b.text)}</text>}
            </svg>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={downloadPng}>Download PNG</button>
            <button type="button" className="btn" onClick={downloadSvg}>Download SVG</button>
          </div>
        </>
      )}
    </section>
  );
}

// ---------------- UTM ----------------
export function UtmLinkBuilder() {
  const [f, setF] = useState({ url: '', source: '', medium: '', campaign: '', id: '', term: '', content: '' });
  const [o, setO] = useState<UtmOptions>({ lowercase: false, spaces: 'encode' });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const r = f.url.trim() === '' ? null : buildUtm(f, o);
  const out = r && r.ok ? r.url : '';
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label="UTM link builder">
      <TextField label="Website URL" value={f.url} onChange={set('url')} placeholder="https://example.com/page" />
      <div className="controls">
        <TextField label="Campaign source" hint="required" value={f.source} onChange={set('source')} placeholder="newsletter, google" />
        <TextField label="Campaign medium" hint="required" value={f.medium} onChange={set('medium')} placeholder="email, cpc, social" />
        <TextField label="Campaign name" hint="required" value={f.campaign} onChange={set('campaign')} placeholder="spring_sale" />
        <TextField label="Campaign ID" hint="optional" value={f.id} onChange={set('id')} />
        <TextField label="Campaign term" hint="optional, paid keywords" value={f.term} onChange={set('term')} />
        <TextField label="Campaign content" hint="optional, tells ads apart" value={f.content} onChange={set('content')} />
      </div>
      <fieldset className="checks"><legend>Options</legend>
        <label className="check"><input type="checkbox" checked={o.lowercase} onChange={(e) => setO({ ...o, lowercase: e.target.checked })} /> Make all values lower case</label>
        <label className="field"><span>Spaces in values</span>
          <select value={o.spaces} onChange={(e) => setO({ ...o, spaces: e.target.value as UtmOptions['spaces'] })}>
            <option value="encode">Encode as %20</option><option value="underscore">Replace with _</option><option value="hyphen">Replace with -</option>
          </select></label>
      </fieldset>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      <label htmlFor="utm-out" className="visually-hidden">Your tagged link</label>
      <textarea id="utm-out" className="wc-text code" rows={4} readOnly value={out} placeholder="Your link with the utm tags appears here." data-testid="gen-out" />
      <div className="actions"><button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy link'}</button></div>
    </section>
  );
}

// ---------------- Email signature ----------------
export function EmailSignatureGenerator() {
  const [f, setF] = useState<SignatureFields>({ name: '', title: '', company: '', phone: '', email: '', website: '', address: '', color: '#0b5fff', font: 'arial' });
  const set = (k: keyof SignatureFields) => (v: string) => setF({ ...f, [k]: v });
  const r = f.name.trim() === '' && !f.email && !f.title ? null : signatureHtml(f);
  const html = r && r.ok ? r.html : '';
  const code = useCopy(html);
  const [richDone, setRichDone] = useState(false);
  const copyRich = async () => {
    try {
      const item = new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([html], { type: 'text/plain' }) });
      await navigator.clipboard.write([item]);
    } catch { await navigator.clipboard.writeText(html).catch(() => undefined); }
    setRichDone(true); setTimeout(() => setRichDone(false), 1500);
  };
  return (
    <section className="tool-box" aria-label="Email signature generator">
      <div className="controls">
        <TextField label="Full name" value={f.name} onChange={set('name')} />
        <TextField label="Job title" value={f.title} onChange={set('title')} />
        <TextField label="Company" value={f.company} onChange={set('company')} />
        <TextField label="Phone" value={f.phone} onChange={set('phone')} />
        <TextField label="Email" value={f.email} onChange={set('email')} type="email" />
        <TextField label="Website" value={f.website} onChange={set('website')} />
        <TextField label="Address" value={f.address} onChange={set('address')} />
        <label className="field"><span>Accent colour</span><input type="color" value={/^#[0-9a-fA-F]{6}$/.test(f.color) ? f.color : '#0b5fff'} onChange={(e) => set('color')(e.target.value)} aria-label="Accent colour" /></label>
        <label className="field"><span>Font</span>
          <select value={f.font} onChange={(e) => setF({ ...f, font: e.target.value as SignatureFields['font'] })}>
            {Object.entries(FONTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select></label>
      </div>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      {html && (
        <>
          <h2>Preview</h2>
          {/* The HTML is built by signatureHtml, which escapes every value typed above. */}
          <div className="sig-preview" data-testid="sig-preview" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={copyRich}>{richDone ? 'Copied' : 'Copy signature'}</button>
            <button type="button" className="btn" onClick={code.copy}>{code.copied ? 'Copied' : 'Copy HTML code'}</button>
          </div>
          <p className="muted"><small>Paste the copied signature into your email program&apos;s signature settings. If it pastes as plain text, use Copy HTML code and look for an HTML option, or paste into a signature field that accepts HTML.</small></p>
          <label htmlFor="sig-code" className="visually-hidden">HTML code</label>
          <textarea id="sig-code" className="wc-text code" rows={6} readOnly value={html} data-testid="gen-out" />
        </>
      )}
    </section>
  );
}

// ---------------- Invoice ----------------
type Row = { id: number; description: string; qty: string; unit: string };
const fmtDate = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return s;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
const toNum = (s: string) => (s.trim() === '' ? 0 : Number(s));

export function InvoiceGenerator() {
  const uid = useId();
  const nextId = useRef(2);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [number, setNumber] = useState('INV-001');
  const [issued, setIssued] = useState('');
  const [due, setDue] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [rows, setRows] = useState<Row[]>([{ id: 1, description: '', qty: '1', unit: '' }]);
  const [discount, setDiscount] = useState('');
  const [taxLabel, setTaxLabel] = useState('Tax');
  const [tax, setTax] = useState('');
  const [notes, setNotes] = useState('');
  const [paper, setPaper] = useState<'a4' | 'letter'>('a4');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; key: string }>({ text: '', key: '' });
  const inputKey = JSON.stringify([from, to, number, issued, due, currency, rows, discount, taxLabel, tax, notes, paper]);
  const message = note.key === inputKey ? note.text : '';
  const setMessage = (text: string) => setNote({ text, key: inputKey });

  const setRow = (id: number, k: keyof Row, v: string) => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const items = rows.map((r) => ({ description: r.description.trim(), qty: toNum(r.qty), unit: toNum(r.unit) }));
  let error = '';
  rows.forEach((r, i) => {
    if (r.qty.trim() !== '' && !(Number(r.qty) >= 0 && Number.isFinite(Number(r.qty)))) error ||= `Line ${i + 1}: the quantity must be zero or more.`;
    if (r.unit.trim() !== '' && !(Number(r.unit) >= 0 && Number.isFinite(Number(r.unit)))) error ||= `Line ${i + 1}: the price must be zero or more.`;
  });
  const dp = toNum(discount), tp = toNum(tax);
  if (!error && (!(dp >= 0 && dp <= 100) || !Number.isFinite(dp))) error = 'The discount must be between 0 and 100.';
  if (!error && (!(tp >= 0 && tp <= 100) || !Number.isFinite(tp))) error = 'The tax rate must be between 0 and 100.';
  const t = !error ? invoiceTotals(items, dp, tp) : null;
  const filled = items.filter((i) => i.description !== '' || i.unit > 0);

  const make = async () => {
    setMessage('');
    if (error) { setMessage(error); return; }
    if (filled.length === 0) { setMessage('Add at least one line with a description and a price.'); return; }
    if (number.trim() === '') { setMessage('Enter an invoice number.'); return; }
    const all = [from, to, number, currency, taxLabel, notes, ...filled.map((i) => i.description)].join('\n');
    if (all.length > 20000) { setMessage('There is too much text. Shorten it and try again.'); return; }
    const bad = await firstUnsupportedChar(all.replace(/[\r\n\t]+/g, ' '));
    if (bad) { setMessage(`The character “${bad}” cannot be drawn in the PDF. Use letters, numbers and common symbols from Western European languages.`); return; }
    setBusy(true);
    try {
      const bytes = await buildInvoicePdf({ from, to, number: number.trim(), issued: fmtDate(issued), due: fmtDate(due), currency: currency.trim(), items: filled, discountPct: dp, taxPct: tp, taxLabel: taxLabel.trim(), notes, paper });
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `invoice-${number.trim().replace(/[^A-Za-z0-9_-]+/g, '-')}.pdf`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The invoice could not be made.');
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label="Invoice generator">
      <div className="controls">
        <label className="field"><span>From (your details)</span><textarea rows={4} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={'Your business name\nAddress\nEmail'} /></label>
        <label className="field"><span>Bill to (client)</span><textarea rows={4} value={to} onChange={(e) => setTo(e.target.value)} placeholder={'Client name\nAddress'} /></label>
      </div>
      <div className="controls">
        <TextField label="Invoice number" value={number} onChange={setNumber} />
        <TextField label="Issue date" type="date" value={issued} onChange={setIssued} />
        <TextField label="Due date" type="date" value={due} onChange={setDue} />
        <TextField label="Currency" hint="shown as text, e.g. USD" value={currency} onChange={setCurrency} />
      </div>
      <h2>Lines</h2>
      {rows.map((r, i) => (
        <div className="controls invoice-row" key={r.id}>
          <label className="field"><span>Description {i + 1}</span><input type="text" value={r.description} onChange={(e) => setRow(r.id, 'description', e.target.value)} id={`${uid}-d${r.id}`} /></label>
          <label className="field"><span>Qty {i + 1}</span><input type="number" step="any" inputMode="decimal" value={r.qty} onChange={(e) => setRow(r.id, 'qty', e.target.value)} /></label>
          <label className="field"><span>Unit price {i + 1}</span><input type="number" step="any" inputMode="decimal" value={r.unit} onChange={(e) => setRow(r.id, 'unit', e.target.value)} /></label>
          {rows.length > 1 && <button type="button" className="btn btn-quiet" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={`Remove line ${i + 1}`}>Remove</button>}
        </div>
      ))}
      <div className="actions"><button type="button" className="btn" onClick={() => { if (rows.length < 100) setRows([...rows, { id: nextId.current++, description: '', qty: '1', unit: '' }]); }} disabled={rows.length >= 100}>Add a line</button></div>
      <div className="controls">
        <TextField label="Discount (%)" type="number" value={discount} onChange={setDiscount} />
        <TextField label="Tax name" value={taxLabel} onChange={setTaxLabel} />
        <TextField label="Tax rate (%)" type="number" value={tax} onChange={setTax} />
        <label className="field"><span>Paper</span><select value={paper} onChange={(e) => setPaper(e.target.value as 'a4' | 'letter')}><option value="a4">A4</option><option value="letter">US Letter</option></select></label>
      </div>
      <label className="field"><span>Notes or payment details</span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bank details, payment terms, thank you…" /></label>
      {t && (
        <dl className="result-list" role="status" aria-live="polite">
          <div><dt>Subtotal</dt><dd data-testid="inv-subtotal">{formatMoney(t.subtotal)}</dd></div>
          {dp > 0 && <div><dt>Discount</dt><dd data-testid="inv-discount">-{formatMoney(t.discount)}</dd></div>}
          {tp > 0 && <div><dt>{taxLabel || 'Tax'}</dt><dd data-testid="inv-tax">{formatMoney(t.tax)}</dd></div>}
          <div><dt>Total {currency}</dt><dd data-testid="inv-total"><strong>{formatMoney(t.total)}</strong></dd></div>
        </dl>
      )}
      {(error || message) && <p className="error" role="status">{error || message}</p>}
      <div className="actions"><button type="button" className="btn btn-primary" onClick={make} disabled={busy}>{busy ? 'Making PDF…' : 'Download PDF invoice'}</button></div>
    </section>
  );
}
