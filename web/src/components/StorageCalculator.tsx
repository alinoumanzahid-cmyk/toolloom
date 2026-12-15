'use client';

import { useState } from 'react';
import { STORAGE_UNITS, convertStorage, filesFit } from '@/lib/units/storage';
import { formatNumber } from '@/lib/units/convert';
import { Card, Field, num } from './CalcParts';

function UnitSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {STORAGE_UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
      </select>
    </label>
  );
}

export function StorageCalculator() {
  const [value, setValue] = useState('512');
  const [from, setFrom] = useState('GB');
  const [to, setTo] = useState('GiB');
  const [cap, setCap] = useState('');
  const [capUnit, setCapUnit] = useState('GB');
  const [file, setFile] = useState('');
  const [fileUnit, setFileUnit] = useState('MB');

  const v = num(value);
  const converted = v !== null && v >= 0 ? convertStorage(v, from, to) : null;

  const c = num(cap), f = num(file);
  let error = '';
  if (c !== null && c < 0) error = 'The capacity cannot be negative.';
  else if (f !== null && f <= 0) error = 'The file size must be above zero.';
  const count = c !== null && f !== null && !error ? filesFit(c, capUnit, f, fileUnit) : null;

  return (
    <div className="calc-grid">
      <Card title="Convert storage sizes">
        <div className="controls">
          <Field label="Size" value={value} onChange={setValue} />
          <UnitSelect label="From unit" value={from} onChange={setFrom} />
          <UnitSelect label="To unit" value={to} onChange={setTo} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="st-converted">
          {converted === null ? <span className="muted">Enter a size of zero or more.</span> : <><strong>{formatNumber(v!)}</strong> {from} = <strong>{formatNumber(converted)}</strong> {to}</>}
        </p>
      </Card>
      <Card title="How many files fit">
        <div className="controls">
          <Field label="Drive or card capacity" value={cap} onChange={setCap} />
          <UnitSelect label="Capacity unit" value={capUnit} onChange={setCapUnit} />
          <Field label="Size of one file" value={file} onChange={setFile} />
          <UnitSelect label="File size unit" value={fileUnit} onChange={setFileUnit} />
        </div>
        {error ? <p className="error" role="status">{error}</p> : (
          <p className="calc-result" role="status" aria-live="polite" data-testid="st-count">
            {count === null ? <span className="muted">Enter the capacity and the file size.</span> : <><strong>{count.toLocaleString('en-US')}</strong> {count === 1 ? 'file fits' : 'files fit'}</>}
          </p>
        )}
      </Card>
    </div>
  );
}
