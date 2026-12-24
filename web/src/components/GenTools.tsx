'use client';

import { useId, useRef, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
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
type S = ReturnType<typeof useScreen>['s'];
const LIB_ERRORS: Record<string, string> = {
  'EAN-13 needs 12 digits (the check digit is added) or 13 digits.': 'error.ean13Digits',
  'UPC-A needs 11 digits (the check digit is added) or 12 digits.': 'error.upcaDigits',
  'Enter some text.': 'error.enterText',
  'Use 40 characters or fewer.': 'error.max40',
  'Use 80 characters or fewer.': 'error.max80',
  'Code 128 here supports letters, digits and keyboard symbols only (no accents or emoji).': 'error.code128Chars',
  'Enter the web address (URL) of your page.': 'error.enterUrl',
  'That is not a valid web address. Start with https:// or http://.': 'error.invalidUrl',
  'The address must start with https:// or http://.': 'error.urlProtocol',
  'Enter a campaign source, for example newsletter or google.': 'error.enterSource',
  'Enter a campaign medium, for example email or cpc.': 'error.enterMedium',
  'Enter a campaign name, for example spring_sale.': 'error.enterCampaign',
  'Enter your name.': 'error.enterName',
  'The email address does not look right.': 'error.emailInvalid',
  'The website must be a web address such as example.com or https://example.com.': 'error.websiteInvalid',
};
// s('error.ean13Digits') s('error.upcaDigits') s('error.enterText') s('error.max40') s('error.max80') s('error.code128Chars')
// s('error.enterUrl') s('error.invalidUrl') s('error.urlProtocol') s('error.enterSource') s('error.enterMedium') s('error.enterCampaign')
// s('error.enterName') s('error.emailInvalid') s('error.websiteInvalid') s('error.checkDigit') s('error.code39Char')
function libError(s: S, text: string): string {
  const key = LIB_ERRORS[text];
  if (key) return s(key);
  const cd = /^The last digit should be (\d) for these numbers, not (\d)\./.exec(text);
  if (cd) return s('error.checkDigit', { cd: cd[1], last: cd[2] });
  const c39 = /^Code 39 cannot hold “([\s\S]*)”\. Use capital/.exec(text);
  if (c39) return s('error.code39Char', { bad: c39[1] });
  return text;
}
function TextField({ label, value, onChange, hint, type = 'text', placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; type?: string; placeholder?: string }) {
  return (
    <label className="field"><span>{label}{hint && <small className="muted"> {hint}</small>}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} spellCheck={false} /></label>
  );
}

// ---------------- Barcode ----------------
const EXAMPLES: Record<BarcodeType, string> = { code128: 'ToolLoom 26', ean13: '590123412345', upca: '03600029145', code39: 'SKU-0042' };

const BARCODE_HINT_KEYS: Record<BarcodeType, string> = { code128: 'hint.code128', ean13: 'hint.ean13', upca: 'hint.upca', code39: 'hint.code39' };
// s('hint.code128') s('hint.ean13') s('hint.upca') s('hint.code39')

export function BarcodeGenerator() {
  const { s } = useScreen();
  const [type, setType] = useState<BarcodeType>('code128');
  const [text, setText] = useState('');
  const [moduleWidth, setModuleWidth] = useState(3);
  const [height, setHeight] = useState(100);
  const [showText, setShowText] = useState(true);
  const b = text.trim() === '' ? null : encodeBarcode(type, text);
  const opts = { moduleWidth, height, showText, quiet: QUIET };
  const hint = s(BARCODE_HINT_KEYS[type]);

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
    for (const [st, n] of barRuns(b.modules)) ctx.fillRect((st + QUIET) * moduleWidth, 4, n * moduleWidth, height);
    if (showText) { ctx.font = `${fontPx}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(displayText(type, b.text), w / 2, 4 + height + textH - 3); }
    canvas.toBlob((blob) => { if (blob) download(blob, `barcode-${type}.png`); }, 'image/png');
  };

  const w = b && b.ok ? (b.modules.length + QUIET * 2) * moduleWidth : 0;
  const textH = showText ? Math.round(moduleWidth * 8) + 6 : 0;
  return (
    <section className="tool-box" aria-label={s('toolLabel')}>
      <div className="controls">
        <label className="field"><span>{s('barcodeType')}</span>
          <select value={type} onChange={(e) => setType(e.target.value as BarcodeType)}>{BARCODE_TYPES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}</select>
        </label>
        <TextField label={s('textOrNumber')} value={text} onChange={setText} placeholder={s('forExample', { example: EXAMPLES[type] })} />
      </div>
      <p className="muted">{hint}</p>
      <div className="controls">
        <label className="field"><span>{s('barWidthColon')} <strong>{moduleWidth}</strong></span><input type="range" min={1} max={6} value={moduleWidth} onChange={(e) => setModuleWidth(Number(e.target.value))} aria-label={s('barWidth')} /></label>
        <label className="field"><span>{s('heightColon')} <strong>{height}</strong></span><input type="range" min={40} max={240} step={10} value={height} onChange={(e) => setHeight(Number(e.target.value))} aria-label={s('height')} /></label>
      </div>
      <label className="check"><input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} /> {s('showNumber')}</label>
      {b && !b.ok && <p className="error" role="status">{libError(s, b.error)}</p>}
      {b && b.ok && (
        <>
          <p role="status" aria-live="polite" data-testid="bc-text">{s('encoded')} <strong>{b.text}</strong></p>
          <div className="barcode-preview">
            <svg role="img" aria-label={s('barcodeFor', { text: b.text })} width={w} height={height + textH + 8} viewBox={`0 0 ${w} ${height + textH + 8}`} data-testid="bc-svg">
              <rect width={w} height={height + textH + 8} fill="#fff" />
              {barRuns(b.modules).map(([st, n]) => <rect key={st} x={(st + QUIET) * moduleWidth} y={4} width={n * moduleWidth} height={height} fill="#000" />)}
              {showText && <text x={w / 2} y={4 + height + textH - 3} fontFamily="monospace" fontSize={Math.round(moduleWidth * 8)} textAnchor="middle" fill="#000">{displayText(type, b.text)}</text>}
            </svg>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={downloadPng}>{s('downloadPng')}</button>
            <button type="button" className="btn" onClick={downloadSvg}>{s('downloadSvg')}</button>
          </div>
        </>
      )}
    </section>
  );
}

// ---------------- UTM ----------------
export function UtmLinkBuilder() {
  const { s } = useScreen();
  const [f, setF] = useState({ url: '', source: '', medium: '', campaign: '', id: '', term: '', content: '' });
  const [o, setO] = useState<UtmOptions>({ lowercase: false, spaces: 'encode' });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const r = f.url.trim() === '' ? null : buildUtm(f, o);
  const out = r && r.ok ? r.url : '';
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={s('utmToolLabel')}>
      <TextField label={s('websiteUrl')} value={f.url} onChange={set('url')} placeholder="https://example.com/page" />
      <div className="controls">
        <TextField label={s('campaignSource')} hint={s('required')} value={f.source} onChange={set('source')} placeholder={s('placeholderSource')} />
        <TextField label={s('campaignMedium')} hint={s('required')} value={f.medium} onChange={set('medium')} placeholder={s('placeholderMedium')} />
        <TextField label={s('campaignName')} hint={s('required')} value={f.campaign} onChange={set('campaign')} placeholder="spring_sale" />
        <TextField label={s('campaignId')} hint={s('optional')} value={f.id} onChange={set('id')} />
        <TextField label={s('campaignTerm')} hint={s('optionalTerm')} value={f.term} onChange={set('term')} />
        <TextField label={s('campaignContent')} hint={s('optionalContent')} value={f.content} onChange={set('content')} />
      </div>
      <fieldset className="checks"><legend>{s('options')}</legend>
        <label className="check"><input type="checkbox" checked={o.lowercase} onChange={(e) => setO({ ...o, lowercase: e.target.checked })} /> {s('lowercase')}</label>
        <label className="field"><span>{s('spacesInValues')}</span>
          <select value={o.spaces} onChange={(e) => setO({ ...o, spaces: e.target.value as UtmOptions['spaces'] })}>
            <option value="encode">{s('spaceEncode')}</option><option value="underscore">{s('spaceUnderscore')}</option><option value="hyphen">{s('spaceHyphen')}</option>
          </select></label>
      </fieldset>
      {r && !r.ok && <p className="error" role="status">{libError(s, r.error)}</p>}
      <label htmlFor="utm-out" className="visually-hidden">{s('taggedLink')}</label>
      <textarea id="utm-out" className="wc-text code" rows={4} readOnly value={out} placeholder={s('utmPlaceholder')} data-testid="gen-out" />
      <div className="actions"><button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('copyLink')}</button></div>
    </section>
  );
}

// ---------------- Email signature ----------------
export function EmailSignatureGenerator() {
  const { s } = useScreen();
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
    <section className="tool-box" aria-label={s('sigToolLabel')}>
      <div className="controls">
        <TextField label={s('fullName')} value={f.name} onChange={set('name')} />
        <TextField label={s('jobTitle')} value={f.title} onChange={set('title')} />
        <TextField label={s('company')} value={f.company} onChange={set('company')} />
        <TextField label={s('phone')} value={f.phone} onChange={set('phone')} />
        <TextField label={s('email')} value={f.email} onChange={set('email')} type="email" />
        <TextField label={s('website')} value={f.website} onChange={set('website')} />
        <TextField label={s('address')} value={f.address} onChange={set('address')} />
        <label className="field"><span>{s('accentColour')}</span><input type="color" value={/^#[0-9a-fA-F]{6}$/.test(f.color) ? f.color : '#0b5fff'} onChange={(e) => set('color')(e.target.value)} aria-label={s('accentColour')} /></label>
        <label className="field"><span>{s('font')}</span>
          <select value={f.font} onChange={(e) => setF({ ...f, font: e.target.value as SignatureFields['font'] })}>
            {Object.entries(FONTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select></label>
      </div>
      {r && !r.ok && <p className="error" role="status">{libError(s, r.error)}</p>}
      {html && (
        <>
          <h2>{s('preview')}</h2>
          {/* The HTML is built by signatureHtml, which escapes every value typed above. */}
          <div className="sig-preview" data-testid="sig-preview" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={copyRich}>{richDone ? s('common.copied') : s('copySignature')}</button>
            <button type="button" className="btn" onClick={code.copy}>{code.copied ? s('common.copied') : s('copyHtml')}</button>
          </div>
          <p className="muted"><small>{s('pasteHelp')}</small></p>
          <label htmlFor="sig-code" className="visually-hidden">{s('htmlCode')}</label>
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
  const { s } = useScreen();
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
    if (r.qty.trim() !== '' && !(Number(r.qty) >= 0 && Number.isFinite(Number(r.qty)))) error ||= s('error.qty', { n: i + 1 });
    if (r.unit.trim() !== '' && !(Number(r.unit) >= 0 && Number.isFinite(Number(r.unit)))) error ||= s('error.price', { n: i + 1 });
  });
  const dp = toNum(discount), tp = toNum(tax);
  if (!error && (!(dp >= 0 && dp <= 100) || !Number.isFinite(dp))) error = s('error.discount');
  if (!error && (!(tp >= 0 && tp <= 100) || !Number.isFinite(tp))) error = s('error.taxRate');
  const t = !error ? invoiceTotals(items, dp, tp) : null;
  const filled = items.filter((i) => i.description !== '' || i.unit > 0);

  const make = async () => {
    setMessage('');
    if (error) { setMessage(error); return; }
    if (filled.length === 0) { setMessage(s('error.noLines')); return; }
    if (number.trim() === '') { setMessage(s('error.noNumber')); return; }
    const all = [from, to, number, currency, taxLabel, notes, ...filled.map((i) => i.description)].join('\n');
    if (all.length > 20000) { setMessage(s('error.tooLong')); return; }
    const bad = await firstUnsupportedChar(all.replace(/[\r\n\t]+/g, ' '));
    if (bad) { setMessage(s('error.badChar', { bad })); return; }
    setBusy(true);
    try {
      const bytes = await buildInvoicePdf({ from, to, number: number.trim(), issued: fmtDate(issued), due: fmtDate(due), currency: currency.trim(), items: filled, discountPct: dp, taxPct: tp, taxLabel: taxLabel.trim(), notes, paper });
      download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `invoice-${number.trim().replace(/[^A-Za-z0-9_-]+/g, '-')}.pdf`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : s('error.failed'));
    } finally { setBusy(false); }
  };

  return (
    <section className="tool-box" aria-label={s('invoiceToolLabel')}>
      <div className="controls">
        <label className="field"><span>{s('from')}</span><textarea rows={4} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={s('fromPlaceholder')} /></label>
        <label className="field"><span>{s('billTo')}</span><textarea rows={4} value={to} onChange={(e) => setTo(e.target.value)} placeholder={s('billToPlaceholder')} /></label>
      </div>
      <div className="controls">
        <TextField label={s('invoiceNumber')} value={number} onChange={setNumber} />
        <TextField label={s('issueDate')} type="date" value={issued} onChange={setIssued} />
        <TextField label={s('dueDate')} type="date" value={due} onChange={setDue} />
        <TextField label={s('currency')} hint={s('currencyHint')} value={currency} onChange={setCurrency} />
      </div>
      <h2>{s('lines')}</h2>
      {rows.map((r, i) => (
        <div className="controls invoice-row" key={r.id}>
          <label className="field"><span>{s('description', { n: i + 1 })}</span><input type="text" value={r.description} onChange={(e) => setRow(r.id, 'description', e.target.value)} id={`${uid}-d${r.id}`} /></label>
          <label className="field"><span>{s('qty', { n: i + 1 })}</span><input type="number" step="any" inputMode="decimal" value={r.qty} onChange={(e) => setRow(r.id, 'qty', e.target.value)} /></label>
          <label className="field"><span>{s('unitPrice', { n: i + 1 })}</span><input type="number" step="any" inputMode="decimal" value={r.unit} onChange={(e) => setRow(r.id, 'unit', e.target.value)} /></label>
          {rows.length > 1 && <button type="button" className="btn btn-quiet" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={s('removeLine', { n: i + 1 })}>{s('common.remove')}</button>}
        </div>
      ))}
      <div className="actions"><button type="button" className="btn" onClick={() => { if (rows.length < 100) setRows([...rows, { id: nextId.current++, description: '', qty: '1', unit: '' }]); }} disabled={rows.length >= 100}>{s('addLine')}</button></div>
      <div className="controls">
        <TextField label={s('discountPct')} type="number" value={discount} onChange={setDiscount} />
        <TextField label={s('taxName')} value={taxLabel} onChange={setTaxLabel} />
        <TextField label={s('taxRate')} type="number" value={tax} onChange={setTax} />
        <label className="field"><span>{s('paper')}</span><select value={paper} onChange={(e) => setPaper(e.target.value as 'a4' | 'letter')}><option value="a4">A4</option><option value="letter">{s('usLetter')}</option></select></label>
      </div>
      <label className="field"><span>{s('notes')}</span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={s('notesPlaceholder')} /></label>
      {t && (
        <dl className="result-list" aria-live="polite" aria-atomic="true">
          <div><dt>{s('subtotal')}</dt><dd data-testid="inv-subtotal">{formatMoney(t.subtotal)}</dd></div>
          {dp > 0 && <div><dt>{s('discount')}</dt><dd data-testid="inv-discount">-{formatMoney(t.discount)}</dd></div>}
          {tp > 0 && <div><dt>{taxLabel || s('tax')}</dt><dd data-testid="inv-tax">{formatMoney(t.tax)}</dd></div>}
          <div><dt>{s('total', { currency })}</dt><dd data-testid="inv-total"><strong>{formatMoney(t.total)}</strong></dd></div>
        </dl>
      )}
      {(error || message) && <p className="error" role="status">{error || message}</p>}
      <div className="actions"><button type="button" className="btn btn-primary" onClick={make} disabled={busy}>{busy ? s('makingPdf') : s('downloadPdf')}</button></div>
    </section>
  );
}
