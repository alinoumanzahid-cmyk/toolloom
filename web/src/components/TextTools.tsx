'use client';

import { useId, useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import {
  LOREM_MAX, MAX_DIFF_LINES, diffLines, diffWords, findAndReplace, generateLorem, removeDuplicateLines, removeExtraSpaces, reverseText, sortLines,
  type DiffResult, type LoremUnit, type ReverseMode, type SortBy,
} from '@/lib/text/tools';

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

/** Input box, options slot, output box, Copy and Clear: the layout shared by the one-text tools. */
function Shell({ label, text, setText, out, options, note, outId }: { label: string; text: string; setText: (v: string) => void; out: string; options: React.ReactNode; note?: React.ReactNode; outId: string }) {
  const { s } = useScreen();
  const id = useId();
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={label}>
      <label htmlFor={`${id}-in`} className="visually-hidden">{s('yourText')}</label>
      <textarea id={`${id}-in`} className="wc-text" rows={8} placeholder={s('pasteHere')} value={text} onChange={(e) => setText(e.target.value)} />
      {options}
      {note && <p role="status" aria-live="polite" data-testid="tt-note">{note}</p>}
      <label htmlFor={`${id}-out`} className="visually-hidden">{s('result')}</label>
      <textarea id={`${id}-out`} className="wc-text" rows={8} readOnly placeholder={s('resultHere')} value={out} data-testid={outId} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? s('common.copied') : s('common.copy')}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>{s('common.clear')}</button>
      </div>
    </section>
  );
}

export function RemoveDuplicateLines() {
  const { s, p } = useScreen();
  const [text, setText] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trim, setTrim] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const r = removeDuplicateLines(text, { caseSensitive: !ignoreCase, trim, removeEmpty });
  return (
    <Shell label={s('label')} text={text} setText={setText} out={text ? r.text : ''} outId="tt-out"
      note={text ? p('note', r.removed, { kept: r.kept }) : undefined}
      options={<fieldset className="checks"><legend>{s('options')}</legend>
        <Check label={s('ignoreCase')} checked={ignoreCase} onChange={setIgnoreCase} />
        <Check label={s('trim')} checked={trim} onChange={setTrim} />
        <Check label={s('removeEmpty')} checked={removeEmpty} onChange={setRemoveEmpty} />
      </fieldset>} />
  );
}

export function RemoveExtraSpaces() {
  const { s, p } = useScreen();
  const [text, setText] = useState('');
  const [o, setO] = useState({ collapse: true, trimLines: true, fixSpecialSpaces: true, limitBlankLines: false });
  const r = removeExtraSpaces(text, o);
  return (
    <Shell label={s('label')} text={text} setText={setText} out={text ? r.text : ''} outId="tt-out"
      note={text ? p('note', r.removedChars) : undefined}
      options={<fieldset className="checks"><legend>{s('cleanUp')}</legend>
        <Check label={s('collapse')} checked={o.collapse} onChange={(v) => setO({ ...o, collapse: v })} />
        <Check label={s('trimLines')} checked={o.trimLines} onChange={(v) => setO({ ...o, trimLines: v })} />
        <Check label={s('fixSpecial')} checked={o.fixSpecialSpaces} onChange={(v) => setO({ ...o, fixSpecialSpaces: v })} />
        <Check label={s('limitBlank')} checked={o.limitBlankLines} onChange={(v) => setO({ ...o, limitBlankLines: v })} />
      </fieldset>} />
  );
}

const REVERSE_MODES: ReverseMode[] = ['characters', 'words', 'letters', 'lines'];
export function TextReverser() {
  const { s } = useScreen();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<ReverseMode>('characters');
  return (
    <Shell label={s('label')} text={text} setText={setText} out={reverseText(text, mode)} outId="tt-out"
      options={<fieldset className="checks"><legend>{s('whatToReverse')}</legend>
        {/* s('mode.characters') s('mode.words') s('mode.letters') s('mode.lines') */}
        {REVERSE_MODES.map((m) => <label key={m} className="check"><input type="radio" name="rev-mode" checked={mode === m} onChange={() => setMode(m)} /> {s(`mode.${m}`)}</label>)}
      </fieldset>} />
  );
}

const SORTS: SortBy[] = ['alpha', 'natural', 'number', 'length', 'random'];
export function TextSorter() {
  const { s } = useScreen();
  const [text, setText] = useState('');
  const [by, setBy] = useState<SortBy>('alpha');
  const [descending, setDescending] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const [shuffle, setShuffle] = useState(0);
  // The shuffle button changes `shuffle` so the same lines are mixed again.
  const out = text ? sortLines(text, { by, descending, caseSensitive, removeEmpty }) : '';
  void shuffle;
  return (
    <Shell label={s('label')} text={text} setText={setText} out={out} outId="tt-out"
      options={<>
        {/* s('sort.alpha') s('sort.natural') s('sort.number') s('sort.length') s('sort.random') */}
        <div className="controls">
          <label className="field"><span>{s('sortBy')}</span>
            <select value={by} onChange={(e) => setBy(e.target.value as SortBy)}>{SORTS.map((k) => <option key={k} value={k}>{s(`sort.${k}`)}</option>)}</select>
          </label>
          {by === 'random' && <button type="button" className="btn" onClick={() => setShuffle((n) => n + 1)}>{s('shuffle')}</button>}
        </div>
        <fieldset className="checks"><legend>{s('options')}</legend>
          <Check label={s('descending')} checked={descending} onChange={setDescending} />
          <Check label={s('matchCase')} checked={caseSensitive} onChange={setCaseSensitive} />
          <Check label={s('removeEmpty')} checked={removeEmpty} onChange={setRemoveEmpty} />
        </fieldset>
      </>} />
  );
}

// English texts the lib returns, mapped to translated strings.
const TOO_LONG = 'The text is too long. Use 2 million characters or fewer.';
const BAD_REGEX = 'This is not a valid regular expression.';
export function FindAndReplace() {
  const { s, p } = useScreen();
  const [text, setText] = useState('');
  const [find, setFind] = useState('');
  const [rep, setRep] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [regex, setRegex] = useState(false);
  const r = findAndReplace(text, find, rep, { matchCase, wholeWord, regex });
  const out = r.ok ? (find ? r.text : '') : '';
  return (
    <Shell label={s('label')} text={text} setText={setText} out={out} outId="tt-out"
      note={!r.ok ? <span className="error">{r.error === TOO_LONG ? s('error.tooLong') : r.error === BAD_REGEX ? s('error.badRegex') : r.error}</span> : find && text ? p('note', r.count) : undefined}
      options={<>
        <div className="controls">
          <label className="field"><span>{s('find')}</span><input type="text" value={find} onChange={(e) => setFind(e.target.value)} spellCheck={false} /></label>
          <label className="field"><span>{s('replaceWith')}</span><input type="text" value={rep} onChange={(e) => setRep(e.target.value)} spellCheck={false} /></label>
        </div>
        <fieldset className="checks"><legend>{s('options')}</legend>
          <Check label={s('matchCase')} checked={matchCase} onChange={setMatchCase} />
          <Check label={s('wholeWord')} checked={wholeWord} onChange={setWholeWord} />
          <Check label={s('regex')} checked={regex} onChange={setRegex} />
        </fieldset>
      </>} />
  );
}

export function LoremIpsumGenerator() {
  const { s } = useScreen();
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState(3);
  const [start, setStart] = useState(true);
  const [seed, setSeed] = useState(1);
  // s('upTo.paragraphs') s('upTo.sentences') s('upTo.words')
  const max = LOREM_MAX[unit];
  const n = Math.min(max, Math.max(1, Math.floor(count) || 1));
  const out = generateLorem(unit, n, start, seed);
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={s('label')}>
      <div className="controls">
        <label className="field"><span>{s('amount')}</span><input type="number" min={1} max={max} value={count} onChange={(e) => setCount(Number(e.target.value))} /></label>
        <label className="field"><span>{s('type')}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value as LoremUnit)}>
            <option value="paragraphs">{s('unit.paragraphs')}</option><option value="sentences">{s('unit.sentences')}</option><option value="words">{s('unit.words')}</option>
          </select>
        </label>
      </div>
      <fieldset className="checks"><legend>{s('options')}</legend><Check label={s('start')} checked={start} onChange={setStart} /></fieldset>
      <p className="muted">{s(`upTo.${unit}`, { max })}</p>
      <label htmlFor="li-out" className="visually-hidden">{s('generated')}</label>
      <textarea id="li-out" className="wc-text" rows={10} readOnly value={out} data-testid="tt-out" />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy}>{copied ? s('common.copied') : s('common.copy')}</button>
        <button type="button" className="btn" onClick={() => setSeed((v) => (v * 1103515245 + 12345) % 2147483647)}>{s('newText')}</button>
      </div>
    </section>
  );
}

function Line({ op, other }: { op: { type: 'same' | 'added' | 'removed'; text: string }; other?: string }) {
  const sign = op.type === 'added' ? '+' : op.type === 'removed' ? '−' : ' ';
  let body: React.ReactNode = op.text === '' ? ' ' : op.text;
  if (other !== undefined && op.type !== 'same') {
    const w = diffWords(op.type === 'removed' ? op.text : other, op.type === 'removed' ? other : op.text);
    const parts = op.type === 'removed' ? w.removed : w.added;
    body = parts.map((p, i) => (p.changed && p.text.trim() !== '' ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
  }
  return <div className={`diff-line diff-${op.type}`} data-type={op.type}><span className="diff-sign" aria-hidden="true">{sign}</span><span className="diff-text">{body}</span></div>;
}

export function TextDiffChecker() {
  const { s } = useScreen();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreSpace, setIgnoreSpace] = useState(false);
  const res = a === '' && b === '' ? null : diffLines(a, b, { ignoreCase, ignoreSpace });
  const diff = res && !('error' in res) ? (res as DiffResult) : null;
  // A removed line directly followed by an added line is a changed line: pair them to highlight words.
  const rows: { op: DiffResult['ops'][number]; other?: string }[] = [];
  if (diff) {
    const ops = diff.ops;
    for (let i = 0; i < ops.length; i++) {
      const cur = ops[i], nxt = ops[i + 1];
      if (cur.type === 'removed' && nxt && nxt.type === 'added') { rows.push({ op: cur, other: nxt.text }); rows.push({ op: nxt, other: cur.text }); i++; }
      else rows.push({ op: cur });
    }
  }
  return (
    <section className="tool-box" aria-label={s('label')}>
      <div className="diff-inputs">
        <div><label htmlFor="df-a"><strong>{s('original')}</strong></label><textarea id="df-a" className="wc-text" rows={8} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label htmlFor="df-b"><strong>{s('new')}</strong></label><textarea id="df-b" className="wc-text" rows={8} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <fieldset className="checks"><legend>{s('options')}</legend>
        <Check label={s('ignoreCase')} checked={ignoreCase} onChange={setIgnoreCase} />
        <Check label={s('ignoreSpace')} checked={ignoreSpace} onChange={setIgnoreSpace} />
      </fieldset>
      {res && 'error' in res && <p className="error" role="alert">{res.error === `Each text can have up to ${MAX_DIFF_LINES} lines.` ? s('error.tooManyLines', { max: MAX_DIFF_LINES }) : res.error.replace('3000', String(MAX_DIFF_LINES))}</p>}
      {diff && (
        <>
          {/* s('summary') s('summarySame') */}
          <p role="status" aria-live="polite" data-testid="df-summary">{s(diff.added === 0 && diff.removed === 0 ? 'summarySame' : 'summary', { added: diff.added, removed: diff.removed, same: diff.same })}</p>
          <div className="diff" data-testid="df-result" role="region" aria-label={s('differences')}>{rows.map((r, i) => <Line key={i} op={r.op} other={r.other} />)}</div>
        </>
      )}
    </section>
  );
}
