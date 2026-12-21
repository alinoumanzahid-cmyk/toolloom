'use client';

import { useState } from 'react';
import { csvToJson, detectDelimiter, jsonToCsv, type Delimiter } from '@/lib/dev/csv';
import { download } from '@/lib/image/codec';
import { CopyButton } from './Copy';
import { useScreen } from '@/i18n/Screen';

const DELIMS: (Delimiter | 'auto')[] = ['auto', ',', ';', '\t', '|'];
const SAMPLE_CSV = 'name,age,city\nAda,36,London\n"Grace ""Amazing"" Hopper",85,"New York, NY"\nLinus,54,';
const SAMPLE_JSON = '[{"name":"Ada","age":36,"city":"London"},{"name":"Grace","age":85,"city":"New York, NY","tags":["admiral"]}]';

function Pane({ label, value, onChange, readOnly, testid, rows = 10 }: { label: string; value: string; onChange?: (v: string) => void; readOnly?: boolean; testid: string; rows?: number }) {
  const { s } = useScreen();
  return (
    <label className="field"><span>{label}</span>
      <textarea className="wc-text code" rows={rows} value={value} readOnly={readOnly} onChange={(e) => onChange?.(e.target.value)} data-testid={testid} spellCheck={false} placeholder={readOnly ? s('resultPlaceholder') : s('pastePlaceholder')} />
    </label>
  );
}

export function CsvToJson() {
  const { s, p } = useScreen();
  const delimLabel = (d: Delimiter | 'auto') => (d === 'auto' ? s('delim.auto') : d === ',' ? s('delim.comma') : d === ';' ? s('delim.semicolon') : d === '\t' ? s('delim.tab') : s('delim.pipe'));
  const [text, setText] = useState(SAMPLE_CSV);
  const [delim, setDelim] = useState<Delimiter | 'auto'>('auto');
  const [header, setHeader] = useState(true);
  const [types, setTypes] = useState(true);
  const r = text.trim() ? csvToJson(text, { delimiter: delim === 'auto' ? detectDelimiter(text) : delim, header, types }) : null;
  const out = r?.ok ? r.json : '';
  return (
    <section className="tool-box" aria-label={s('ariaCsvToJson')}>
      <Pane label={s('yourCsv')} value={text} onChange={setText} testid="csv-input" />
      <div className="controls">
        <label className="field"><span>{s('separator')}</span>
          <select value={delim} onChange={(e) => setDelim(e.target.value as Delimiter | 'auto')} data-testid="csv-delim">{DELIMS.map((v) => <option key={v} value={v}>{delimLabel(v)}</option>)}</select>
        </label>
      </div>
      <label className="check"><input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} /> {s('firstRowHeader')}</label>
      <label className="check"><input type="checkbox" checked={types} onChange={(e) => setTypes(e.target.checked)} data-testid="csv-types" /> {s('convertTypes')}</label>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      {r?.ok && <p className="muted" role="status" data-testid="csv-count">{p('rowsConverted', r.count)}</p>}
      <Pane label={s('json')} value={out} readOnly testid="csv-output" />
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" disabled={!out} onClick={() => download(new Blob([out], { type: 'application/json' }), 'data.json')}>{s('downloadJson')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}

export function JsonToCsv() {
  const { s, p } = useScreen();
  const delimLabel = (d: Delimiter | 'auto') => (d === ',' ? s('delim.comma') : d === ';' ? s('delim.semicolon') : d === '\t' ? s('delim.tab') : s('delim.pipe'));
  const [text, setText] = useState(SAMPLE_JSON);
  const [delim, setDelim] = useState<Delimiter>(',');
  const r = text.trim() ? jsonToCsv(text, delim) : null;
  const out = r?.ok ? r.csv : '';
  return (
    <section className="tool-box" aria-label={s('ariaJsonToCsv')}>
      <Pane label={s('yourJson')} value={text} onChange={setText} testid="json-input" />
      <div className="controls">
        <label className="field"><span>{s('separator')}</span>
          <select value={delim} onChange={(e) => setDelim(e.target.value as Delimiter)} data-testid="json-delim">{DELIMS.slice(1).map((v) => <option key={v} value={v}>{delimLabel(v)}</option>)}</select>
        </label>
      </div>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      {r?.ok && <p className="muted" role="status" data-testid="json-count">{p('rowsConverted', r.count)}</p>}
      <Pane label={s('csv')} value={out} readOnly testid="json-output" />
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" disabled={!out} onClick={() => download(new Blob(['\uFEFF' + out], { type: 'text/csv;charset=utf-8' }), 'data.csv')}>{s('downloadCsv')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}
