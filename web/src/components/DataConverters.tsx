'use client';

import { useState } from 'react';
import { csvToJson, detectDelimiter, jsonToCsv, type Delimiter } from '@/lib/dev/csv';
import { download } from '@/lib/image/codec';
import { CopyButton } from './Copy';

const DELIMS: [Delimiter | 'auto', string][] = [['auto', 'Detect automatically'], [',', 'Comma'], [';', 'Semicolon'], ['\t', 'Tab'], ['|', 'Pipe']];
const SAMPLE_CSV = 'name,age,city\nAda,36,London\n"Grace ""Amazing"" Hopper",85,"New York, NY"\nLinus,54,';
const SAMPLE_JSON = '[{"name":"Ada","age":36,"city":"London"},{"name":"Grace","age":85,"city":"New York, NY","tags":["admiral"]}]';

function Pane({ label, value, onChange, readOnly, testid, rows = 10 }: { label: string; value: string; onChange?: (v: string) => void; readOnly?: boolean; testid: string; rows?: number }) {
  return (
    <label className="field"><span>{label}</span>
      <textarea className="wc-text code" rows={rows} value={value} readOnly={readOnly} onChange={(e) => onChange?.(e.target.value)} data-testid={testid} spellCheck={false} placeholder={readOnly ? 'The result appears here.' : 'Paste here…'} />
    </label>
  );
}

export function CsvToJson() {
  const [text, setText] = useState(SAMPLE_CSV);
  const [delim, setDelim] = useState<Delimiter | 'auto'>('auto');
  const [header, setHeader] = useState(true);
  const [types, setTypes] = useState(true);
  const r = text.trim() ? csvToJson(text, { delimiter: delim === 'auto' ? detectDelimiter(text) : delim, header, types }) : null;
  const out = r?.ok ? r.json : '';
  return (
    <section className="tool-box" aria-label="CSV to JSON converter">
      <Pane label="Your CSV" value={text} onChange={setText} testid="csv-input" />
      <div className="controls">
        <label className="field"><span>Separator</span>
          <select value={delim} onChange={(e) => setDelim(e.target.value as Delimiter | 'auto')} data-testid="csv-delim">{DELIMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
      </div>
      <label className="check"><input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} /> The first row is the column names</label>
      <label className="check"><input type="checkbox" checked={types} onChange={(e) => setTypes(e.target.checked)} data-testid="csv-types" /> Turn numbers, true/false and empty cells into JSON values</label>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      {r?.ok && <p className="muted" role="status" data-testid="csv-count">{r.count} {r.count === 1 ? 'row' : 'rows'} converted.</p>}
      <Pane label="JSON" value={out} readOnly testid="csv-output" />
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" disabled={!out} onClick={() => download(new Blob([out], { type: 'application/json' }), 'data.json')}>Download .json</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}

export function JsonToCsv() {
  const [text, setText] = useState(SAMPLE_JSON);
  const [delim, setDelim] = useState<Delimiter>(',');
  const r = text.trim() ? jsonToCsv(text, delim) : null;
  const out = r?.ok ? r.csv : '';
  return (
    <section className="tool-box" aria-label="JSON to CSV converter">
      <Pane label="Your JSON" value={text} onChange={setText} testid="json-input" />
      <div className="controls">
        <label className="field"><span>Separator</span>
          <select value={delim} onChange={(e) => setDelim(e.target.value as Delimiter)} data-testid="json-delim">{DELIMS.slice(1).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
      </div>
      {r && !r.ok && <p className="error" role="status">{r.error}</p>}
      {r?.ok && <p className="muted" role="status" data-testid="json-count">{r.count} {r.count === 1 ? 'row' : 'rows'} converted.</p>}
      <Pane label="CSV" value={out} readOnly testid="json-output" />
      <div className="actions">
        <CopyButton value={out} primary />
        <button type="button" className="btn" disabled={!out} onClick={() => download(new Blob(['\uFEFF' + out], { type: 'text/csv;charset=utf-8' }), 'data.csv')}>Download .csv</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}
