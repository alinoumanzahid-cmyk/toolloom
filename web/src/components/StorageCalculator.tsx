'use client';

import { useState } from 'react';
import { STORAGE_UNITS, convertStorage, filesFit } from '@/lib/units/storage';
import { formatNumber } from '@/lib/units/convert';
import { Card, Field, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

// s('unit.B') s('unit.KB') s('unit.MB') s('unit.GB') s('unit.TB') s('unit.PB') s('unit.KiB') s('unit.MiB') s('unit.GiB') s('unit.TiB') s('unit.PiB')
const UNIT_KEYS: Record<string, string> = {
  B: 'unit.B',
  KB: 'unit.KB',
  MB: 'unit.MB',
  GB: 'unit.GB',
  TB: 'unit.TB',
  PB: 'unit.PB',
  KiB: 'unit.KiB',
  MiB: 'unit.MiB',
  GiB: 'unit.GiB',
  TiB: 'unit.TiB',
  PiB: 'unit.PiB',
};

function UnitSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { s } = useScreen();
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {STORAGE_UNITS.map((u) => <option key={u.id} value={u.id}>{UNIT_KEYS[u.id] ? s(UNIT_KEYS[u.id]) : u.label}</option>)}
      </select>
    </label>
  );
}

export function StorageCalculator() {
  const { s } = useScreen();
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
  if (c !== null && c < 0) error = s('error.negative');
  else if (f !== null && f <= 0) error = s('error.fileZero');
  const count = c !== null && f !== null && !error ? filesFit(c, capUnit, f, fileUnit) : null;

  return (
    <div className="calc-grid">
      <Card title={s('convertTitle')}>
        <div className="controls">
          <Field label={s('size')} value={value} onChange={setValue} />
          <UnitSelect label={s('fromUnit')} value={from} onChange={setFrom} />
          <UnitSelect label={s('toUnit')} value={to} onChange={setTo} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="st-converted">
          {converted === null ? <span className="muted">{s('enterSize')}</span> : <><strong>{formatNumber(v!)}</strong> {from} = <strong>{formatNumber(converted)}</strong> {to}</>}
        </p>
      </Card>
      <Card title={s('fitTitle')}>
        <div className="controls">
          <Field label={s('capacity')} value={cap} onChange={setCap} />
          <UnitSelect label={s('capacityUnit')} value={capUnit} onChange={setCapUnit} />
          <Field label={s('fileSize')} value={file} onChange={setFile} />
          <UnitSelect label={s('fileSizeUnit')} value={fileUnit} onChange={setFileUnit} />
        </div>
        {error ? <p className="error" role="status">{error}</p> : (
          <p className="calc-result" role="status" aria-live="polite" data-testid="st-count">
            {count === null ? <span className="muted">{s('enterBoth')}</span> : <><strong>{count.toLocaleString('en-US')}</strong> {count === 1 ? s('fileFits') : s('filesFit')}</>}
          </p>
        )}
      </Card>
    </div>
  );
}
