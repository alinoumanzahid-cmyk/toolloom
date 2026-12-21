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
  const id = useId();
  const { copied, copy } = useCopy(out);
  return (
    <section className="tool-box" aria-label={label}>
      <label htmlFor={`${id}-in`} className="visually-hidden">Your text</label>
      <textarea id={`${id}-in`} className="wc-text" rows={8} placeholder="Paste your text here…" value={text} onChange={(e) => setText(e.target.value)} />
      {options}
      {note && <p role="status" aria-live="polite" data-testid="tt-note">{note}</p>}
      <label htmlFor={`${id}-out`} className="visually-hidden">Result</label>
      <textarea id={`${id}-out`} className="wc-text" rows={8} readOnly placeholder="The result appears here." value={out} data-testid={outId} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </section>
  );
}

export function RemoveDuplicateLines() {
  const [text, setText] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trim, setTrim] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const r = removeDuplicateLines(text, { caseSensitive: !ignoreCase, trim, removeEmpty });
  return (
    <Shell label="Remove duplicate lines" text={text} setText={setText} out={text ? r.text : ''} outId="tt-out"
      note={text ? `${r.removed} ${r.removed === 1 ? 'line' : 'lines'} removed, ${r.kept} left.` : undefined}
      options={<fieldset className="checks"><legend>Options</legend>
        <Check label="Ignore capital letters" checked={ignoreCase} onChange={setIgnoreCase} />
        <Check label="Ignore spaces at the start and end of lines" checked={trim} onChange={setTrim} />
        <Check label="Remove empty lines" checked={removeEmpty} onChange={setRemoveEmpty} />
      </fieldset>} />
  );
}

export function RemoveExtraSpaces() {
  const [text, setText] = useState('');
  const [o, setO] = useState({ collapse: true, trimLines: true, fixSpecialSpaces: true, limitBlankLines: false });
  const r = removeExtraSpaces(text, o);
  return (
    <Shell label="Remove extra spaces" text={text} setText={setText} out={text ? r.text : ''} outId="tt-out"
      note={text ? `${r.removedChars} ${r.removedChars === 1 ? 'character' : 'characters'} removed.` : undefined}
      options={<fieldset className="checks"><legend>Clean-up</legend>
        <Check label="Replace repeated spaces and tabs with one space" checked={o.collapse} onChange={(v) => setO({ ...o, collapse: v })} />
        <Check label="Remove spaces at the start and end of each line" checked={o.trimLines} onChange={(v) => setO({ ...o, trimLines: v })} />
        <Check label="Fix odd spaces (no-break and zero-width)" checked={o.fixSpecialSpaces} onChange={(v) => setO({ ...o, fixSpecialSpaces: v })} />
        <Check label="Reduce several blank lines to one" checked={o.limitBlankLines} onChange={(v) => setO({ ...o, limitBlankLines: v })} />
      </fieldset>} />
  );
}

const REVERSE_MODES: { v: ReverseMode; label: string }[] = [
  { v: 'characters', label: 'Reverse characters' }, { v: 'words', label: 'Reverse word order' },
  { v: 'letters', label: 'Reverse letters in each word' }, { v: 'lines', label: 'Reverse line order' },
];
export function TextReverser() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<ReverseMode>('characters');
  return (
    <Shell label="Text reverser" text={text} setText={setText} out={reverseText(text, mode)} outId="tt-out"
      options={<fieldset className="checks"><legend>What to reverse</legend>
        {REVERSE_MODES.map((m) => <label key={m.v} className="check"><input type="radio" name="rev-mode" checked={mode === m.v} onChange={() => setMode(m.v)} /> {m.label}</label>)}
      </fieldset>} />
  );
}

const SORTS: { v: SortBy; label: string }[] = [
  { v: 'alpha', label: 'Alphabetical' }, { v: 'natural', label: 'Natural (item2 before item10)' }, { v: 'number', label: 'Number' },
  { v: 'length', label: 'Line length' }, { v: 'random', label: 'Random shuffle' },
];
export function TextSorter() {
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
    <Shell label="Text sorter" text={text} setText={setText} out={out} outId="tt-out"
      options={<>
        <div className="controls">
          <label className="field"><span>Sort by</span>
            <select value={by} onChange={(e) => setBy(e.target.value as SortBy)}>{SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}</select>
          </label>
          {by === 'random' && <button type="button" className="btn" onClick={() => setShuffle((n) => n + 1)}>Shuffle again</button>}
        </div>
        <fieldset className="checks"><legend>Options</legend>
          <Check label="Descending (Z to A, largest first)" checked={descending} onChange={setDescending} />
          <Check label="Match case" checked={caseSensitive} onChange={setCaseSensitive} />
          <Check label="Remove empty lines" checked={removeEmpty} onChange={setRemoveEmpty} />
        </fieldset>
      </>} />
  );
}

export function FindAndReplace() {
  const [text, setText] = useState('');
  const [find, setFind] = useState('');
  const [rep, setRep] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [regex, setRegex] = useState(false);
  const r = findAndReplace(text, find, rep, { matchCase, wholeWord, regex });
  const out = r.ok ? (find ? r.text : '') : '';
  return (
    <Shell label="Find and replace" text={text} setText={setText} out={out} outId="tt-out"
      note={!r.ok ? <span className="error">{r.error}</span> : find && text ? `${r.count} ${r.count === 1 ? 'replacement' : 'replacements'} made.` : undefined}
      options={<>
        <div className="controls">
          <label className="field"><span>Find</span><input type="text" value={find} onChange={(e) => setFind(e.target.value)} spellCheck={false} /></label>
          <label className="field"><span>Replace with</span><input type="text" value={rep} onChange={(e) => setRep(e.target.value)} spellCheck={false} /></label>
        </div>
        <fieldset className="checks"><legend>Options</legend>
          <Check label="Match case" checked={matchCase} onChange={setMatchCase} />
          <Check label="Whole words only" checked={wholeWord} onChange={setWholeWord} />
          <Check label="Regular expression" checked={regex} onChange={setRegex} />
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
    <section className="tool-box" aria-label="Text diff checker">
      <div className="diff-inputs">
        <div><label htmlFor="df-a"><strong>Original text</strong></label><textarea id="df-a" className="wc-text" rows={8} value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label htmlFor="df-b"><strong>New text</strong></label><textarea id="df-b" className="wc-text" rows={8} value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      <fieldset className="checks"><legend>Options</legend>
        <Check label="Ignore capital letters" checked={ignoreCase} onChange={setIgnoreCase} />
        <Check label="Ignore extra spaces" checked={ignoreSpace} onChange={setIgnoreSpace} />
      </fieldset>
      {res && 'error' in res && <p className="error" role="alert">{res.error.replace('3000', String(MAX_DIFF_LINES))}</p>}
      {diff && (
        <>
          <p role="status" aria-live="polite" data-testid="df-summary">{diff.added} added, {diff.removed} removed, {diff.same} unchanged.{diff.added === 0 && diff.removed === 0 ? ' The texts are the same.' : ''}</p>
          <div className="diff" data-testid="df-result" role="region" aria-label="Differences">{rows.map((r, i) => <Line key={i} op={r.op} other={r.other} />)}</div>
        </>
      )}
    </section>
  );
}
