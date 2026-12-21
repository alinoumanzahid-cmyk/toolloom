export type Delimiter = ',' | ';' | '\t' | '|';

/** Guesses the separator by counting candidates in the first line (outside quotes). */
export function detectDelimiter(text: string): Delimiter {
  const first = text.replace(/^\uFEFF/, '').split(/\r?\n/)[0] ?? '';
  let best: Delimiter = ',', bestN = 0;
  for (const d of [',', ';', '\t', '|'] as Delimiter[]) {
    let n = 0, q = false;
    for (const ch of first) { if (ch === '"') q = !q; else if (ch === d && !q) n++; }
    if (n > bestN) { best = d; bestN = n; }
  }
  return best;
}

export type CsvResult = { ok: true; rows: string[][] } | { ok: false; error: string };

/** A CSV reader that follows RFC 4180: quoted fields, doubled quotes and line breaks inside quotes. */
export function parseCsv(input: string, delimiter: Delimiter = ','): CsvResult {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false, i = 0, any = false;
  while (i < text.length) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } quoted = false; i++; continue; }
      field += ch; i++; continue;
    }
    if (ch === '"' && field === '') { quoted = true; any = true; i++; continue; }
    if (ch === delimiter) { row.push(field); field = ''; any = true; i++; continue; }
    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      i++;
      if (any || field !== '' || row.length) { row.push(field); rows.push(row); }
      row = []; field = ''; any = false;
      continue;
    }
    field += ch; any = true; i++;
  }
  if (quoted) return { ok: false, error: 'A quoted value is never closed. Check for a missing quote mark.' };
  if (any || field !== '' || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return { ok: false, error: 'Paste some CSV to convert.' };
  return { ok: true, rows };
}

const typed = (v: string): string | number | boolean | null => {
  const t = v.trim();
  if (t === '') return null;
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true';
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t) && Number.isFinite(Number(t))) return Number(t);
  return v;
};

export type ToJson = { ok: true; json: string; count: number } | { ok: false; error: string };

export function csvToJson(text: string, o: { delimiter?: Delimiter; header?: boolean; types?: boolean; pretty?: boolean } = {}): ToJson {
  const r = parseCsv(text, o.delimiter ?? detectDelimiter(text));
  if (!r.ok) return r;
  const conv = (v: string) => (o.types ? typed(v) : v);
  const header = o.header ?? true;
  let data: unknown[];
  if (header) {
    const names: string[] = [];
    r.rows[0].forEach((h, i) => {
      let name = h.trim() || `column${i + 1}`;
      while (names.includes(name)) name += '_';
      names.push(name);
    });
    data = r.rows.slice(1).map((row) => Object.fromEntries(names.map((nm, i) => [nm, conv(row[i] ?? '')])));
  } else data = r.rows.map((row) => row.map(conv));
  return { ok: true, json: JSON.stringify(data, null, o.pretty === false ? undefined : 2), count: data.length };
}

const cell = (v: unknown, d: Delimiter): string => {
  const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return s.includes('"') || s.includes(d) || /[\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
};

export type ToCsv = { ok: true; csv: string; count: number } | { ok: false; error: string };

/** Turns a JSON array of objects (or of arrays) into CSV. Columns are every key found, in the order first seen. */
export function jsonToCsv(text: string, delimiter: Delimiter = ','): ToCsv {
  if (!text.trim()) return { ok: false, error: 'Paste some JSON to convert.' };
  let data: unknown;
  try { data = JSON.parse(text); } catch (e) { return { ok: false, error: `This is not valid JSON: ${e instanceof Error ? e.message : 'check the syntax'}.` }; }
  if (!Array.isArray(data)) data = data && typeof data === 'object' ? [data] : null;
  if (!data || !(data as unknown[]).length) return { ok: false, error: 'The JSON must be an array of objects, such as [{"a": 1}, {"a": 2}].' };
  const items = data as unknown[];
  const lines: string[] = [];
  if (items.every((x) => Array.isArray(x))) {
    for (const row of items as unknown[][]) lines.push(row.map((v) => cell(v, delimiter)).join(delimiter));
  } else if (items.every((x) => x && typeof x === 'object' && !Array.isArray(x))) {
    const keys: string[] = [];
    for (const o of items as Record<string, unknown>[]) for (const k of Object.keys(o)) if (!keys.includes(k)) keys.push(k);
    lines.push(keys.map((k) => cell(k, delimiter)).join(delimiter));
    for (const o of items as Record<string, unknown>[]) lines.push(keys.map((k) => cell(o[k], delimiter)).join(delimiter));
  } else return { ok: false, error: 'Every item must be an object, or every item must be an array.' };
  return { ok: true, csv: lines.join('\n'), count: items.length };
}
