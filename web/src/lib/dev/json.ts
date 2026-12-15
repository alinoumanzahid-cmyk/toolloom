export type JsonNode =
  | { t: 'obj'; pairs: [string, JsonNode][] } // key is the raw token, quotes included
  | { t: 'arr'; items: JsonNode[] }
  | { t: 'lit'; raw: string }; // string, number, true, false, null exactly as written
export type JsonError = { message: string; line: number; column: number; offset: number };
export type JsonParse = { ok: true; node: JsonNode } | { ok: false; error: JsonError };

const MAX_DEPTH = 500;
class Fail extends Error { constructor(public offset: number, message: string) { super(message); } }

const show = (c: string | undefined) => (c === undefined ? 'the end of the text' : c === '\n' ? 'a line break' : `“${c}”`);

/** Strict JSON parser (RFC 8259). Numbers and strings are kept exactly as typed, so large numbers do not lose digits. */
export function parseJson(input: string): JsonParse {
  const s = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const bom = input.length - s.length;
  let i = 0;
  const ws = () => { while (i < s.length && (s[i] === ' ' || s[i] === '\t' || s[i] === '\n' || s[i] === '\r')) i++; };
  const fail = (msg: string, at = i): never => { throw new Fail(at, msg); };

  function str(): string {
    const start = i;
    i++;
    while (i < s.length) {
      const c = s[i];
      if (c === '"') { i++; return s.slice(start, i); }
      if (c < ' ') fail('A line break or control character inside a string must be written as \\n or similar');
      if (c === '\\') {
        const e = s[i + 1];
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6))) fail('A \\u escape needs four hex digits', i);
          i += 6;
        } else if (e !== undefined && '"\\/bfnrt'.includes(e)) i += 2;
        else fail(`Invalid escape \\${e ?? ''}`, i);
      } else i++;
    }
    return fail('This string is not closed. Add a closing quote', start);
  }

  function value(depth: number): JsonNode {
    if (depth > MAX_DEPTH) fail('This is nested too deeply');
    ws();
    const c = s[i];
    if (c === '{') {
      i++; ws();
      const pairs: [string, JsonNode][] = [];
      if (s[i] === '}') { i++; return { t: 'obj', pairs }; }
      for (;;) {
        ws();
        if (s[i] !== '"') fail(s[i] === '}' ? 'Remove the comma before }' : s[i] === "'" ? 'Keys and strings need double quotes, not single quotes' : `Expected a key in double quotes, found ${show(s[i])}`);
        const k = str(); ws();
        if (s[i] !== ':') fail(`Expected “:” after the key, found ${show(s[i])}`);
        i++;
        pairs.push([k, value(depth + 1)]); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === '}') { i++; return { t: 'obj', pairs }; }
        fail(`Expected “,” or “}”, found ${show(s[i])}`);
      }
    }
    if (c === '[') {
      i++; ws();
      const items: JsonNode[] = [];
      if (s[i] === ']') { i++; return { t: 'arr', items }; }
      for (;;) {
        ws();
        if (s[i] === ']') fail('Remove the comma before ]');
        items.push(value(depth + 1)); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === ']') { i++; return { t: 'arr', items }; }
        fail(`Expected “,” or “]”, found ${show(s[i])}`);
      }
    }
    if (c === '"') return { t: 'lit', raw: str() };
    const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(s.slice(i, i + 400));
    if (m && (c === '-' || (c >= '0' && c <= '9'))) {
      const next = s[i + m[0].length];
      if (next !== undefined && /[0-9.eE+\-a-zA-Z_]/.test(next)) fail(`Invalid number near “${s.slice(i, i + m[0].length + 1)}”`);
      i += m[0].length;
      return { t: 'lit', raw: m[0] };
    }
    for (const w of ['true', 'false', 'null']) {
      if (s.startsWith(w, i) && !/[A-Za-z0-9_]/.test(s[i + w.length] ?? '')) { i += w.length; return { t: 'lit', raw: w }; }
    }
    if (c === undefined) fail('The JSON ends too early. Something is missing');
    return fail(c === "'" ? 'Strings need double quotes, not single quotes' : `Unexpected ${show(c)}`);
  }

  try {
    ws();
    if (i >= s.length) return { ok: false, error: { message: 'There is nothing to check. Paste some JSON.', line: 1, column: 1, offset: 0 } };
    const node = value(0);
    ws();
    if (i < s.length) fail(`Unexpected ${show(s[i])} after the end of the JSON`);
    return { ok: true, node };
  } catch (e) {
    if (!(e instanceof Fail)) throw e;
    const before = s.slice(0, e.offset);
    const line = before.split('\n').length;
    const column = e.offset - (before.lastIndexOf('\n') + 1) + 1;
    return { ok: false, error: { message: e.message, line, column, offset: e.offset + bom } };
  }
}

export type JsonFormatOptions = { indent: 'minify' | 2 | 4 | 'tab'; sortKeys: boolean };
export type JsonFormat = { ok: true; text: string } | { ok: false; error: JsonError };

const keyText = (raw: string): string => JSON.parse(raw) as string;

export function formatJson(input: string, o: JsonFormatOptions): JsonFormat {
  const r = parseJson(input);
  if (!r.ok) return r;
  const unit = o.indent === 'tab' ? '\t' : o.indent === 'minify' ? '' : ' '.repeat(o.indent);
  const min = o.indent === 'minify';
  const out: string[] = [];
  const nl = (d: number) => (min ? '' : '\n' + unit.repeat(d));
  const walk = (n: JsonNode, d: number) => {
    if (n.t === 'lit') { out.push(n.raw); return; }
    if (n.t === 'arr') {
      if (n.items.length === 0) { out.push('[]'); return; }
      out.push('[');
      n.items.forEach((x, k) => { out.push((k ? ',' : '') + nl(d + 1)); walk(x, d + 1); });
      out.push(nl(d) + ']');
      return;
    }
    if (n.pairs.length === 0) { out.push('{}'); return; }
    let pairs = n.pairs;
    if (o.sortKeys) pairs = [...pairs].map((p, idx) => ({ p, idx, k: keyText(p[0]) })).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.idx - b.idx)).map((x) => x.p);
    out.push('{');
    pairs.forEach(([k, v], idx) => { out.push((idx ? ',' : '') + nl(d + 1) + k + (min ? ':' : ': ')); walk(v, d + 1); });
    out.push(nl(d) + '}');
  };
  walk(r.node, 0);
  return { ok: true, text: out.join('') };
}

/** Short facts about valid JSON, for the validator. */
export function describeJson(n: JsonNode): string {
  if (n.t === 'obj') return `an object with ${n.pairs.length} ${n.pairs.length === 1 ? 'key' : 'keys'}`;
  if (n.t === 'arr') return `an array with ${n.items.length} ${n.items.length === 1 ? 'item' : 'items'}`;
  if (n.raw.startsWith('"')) return 'a string';
  if (n.raw === 'true' || n.raw === 'false') return 'a true or false value';
  return n.raw === 'null' ? 'null' : 'a number';
}

/** The line where an error happened, with a marker under the column. */
export function errorContext(input: string, e: JsonError): string {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const line = text.split('\n')[e.line - 1] ?? '';
  const start = Math.max(0, e.column - 41);
  const shown = line.slice(start, start + 80).replace(/\r$/, '');
  return `${shown}\n${' '.repeat(Math.max(0, e.column - 1 - start))}^`;
}
