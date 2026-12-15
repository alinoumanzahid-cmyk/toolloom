const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'pre']);
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'button', 'cite', 'code', 'data', 'del', 'dfn', 'em', 'i', 'img', 'input', 'ins', 'kbd', 'label', 'mark', 'q', 's', 'samp', 'select', 'small', 'span', 'strong', 'sub', 'sup', 'textarea', 'time', 'u', 'var', 'wbr']);

type N =
  | { k: 'text'; text: string }
  | { k: 'comment' | 'decl' | 'stray'; raw: string }
  | { k: 'el'; name: string; open: string; close: string; selfClose: boolean; raw?: string; kids: N[] };

function tidyAttrs(attrs: string): string {
  const parts = attrs.match(/(?:[^\s"']|"[^"]*"|'[^']*')+/g) ?? [];
  return parts.join(' ');
}

function parse(src: string): N[] {
  const root: N[] = [];
  const stack: { name: string; kids: N[] }[] = [{ name: '#root', kids: root }];
  const cur = () => stack[stack.length - 1].kids;
  let i = 0;
  const TAG = /^<([a-zA-Z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/;
  while (i < src.length) {
    if (src[i] !== '<') {
      let j = src.indexOf('<', i);
      if (j === -1) j = src.length;
      cur().push({ k: 'text', text: src.slice(i, j) });
      i = j;
      continue;
    }
    const rest = src.slice(i);
    if (rest.startsWith('<!--')) {
      const e = src.indexOf('-->', i + 4);
      const end = e === -1 ? src.length : e + 3;
      cur().push({ k: 'comment', raw: src.slice(i, end) });
      i = end;
      continue;
    }
    if (rest.startsWith('<!') || rest.startsWith('<?')) {
      const e = src.indexOf('>', i);
      const end = e === -1 ? src.length : e + 1;
      cur().push({ k: 'decl', raw: src.slice(i, end).replace(/\s+/g, ' ') });
      i = end;
      continue;
    }
    const close = /^<\/([a-zA-Z][^\s>]*)\s*>/.exec(rest);
    if (close) {
      const name = close[1].toLowerCase();
      let idx = -1;
      for (let k = stack.length - 1; k > 0; k--) if (stack[k].name === name) { idx = k; break; }
      if (idx === -1) cur().push({ k: 'stray', raw: close[0] });
      else {
        while (stack.length - 1 > idx) stack.pop();
        stack.pop();
        const parentKids = cur();
        const el = parentKids[parentKids.length - 1];
        if (el && el.k === 'el') el.close = `</${close[1]}>`;
      }
      i += close[0].length;
      continue;
    }
    const m = TAG.exec(rest);
    if (!m) { cur().push({ k: 'text', text: '<' }); i++; continue; }
    const name = m[1].toLowerCase();
    const selfClose = /\/\s*$/.test(m[2]);
    const attrs = tidyAttrs(selfClose ? m[2].replace(/\/\s*$/, '') : m[2]);
    const open = `<${m[1]}${attrs ? ' ' + attrs : ''}${selfClose ? ' /' : ''}>`;
    const el: Extract<N, { k: 'el' }> = { k: 'el', name, open, close: '', selfClose, kids: [] };
    cur().push(el);
    i += m[0].length;
    if (selfClose || VOID.has(name)) continue;
    if (RAW.has(name)) {
      const re = new RegExp(`</${name}\\s*>`, 'i');
      const mm = re.exec(src.slice(i));
      const end = mm ? i + mm.index : src.length;
      el.raw = src.slice(i, end);
      if (mm) { el.close = mm[0]; i = end + mm[0].length; } else i = end;
      continue;
    }
    stack.push({ name, kids: el.kids });
  }
  return root;
}

const isInline = (n: N): boolean =>
  n.k === 'text' || (n.k === 'el' && INLINE.has(n.name) && n.raw === undefined && n.kids.every(isInline));

/** One line of text and inline tags, with white space collapsed the way a browser would show it. */
function inlineText(n: N): string {
  if (n.k === 'text') return n.text.replace(/\s+/g, ' ');
  if (n.k !== 'el') return '';
  if (n.raw !== undefined) return n.open + n.raw + n.close;
  return n.open + n.kids.map(inlineText).join('') + n.close;
}

export function formatHtml(src: string, indent: 2 | 4 | 'tab'): string {
  const unit = indent === 'tab' ? '\t' : ' '.repeat(indent);
  const lines: string[] = [];
  const push = (d: number, t: string) => lines.push(unit.repeat(d) + t);

  const rawBlock = (el: Extract<N, { k: 'el' }>, d: number) => {
    const body = el.raw ?? '';
    if (el.name === 'script' || el.name === 'style') {
      const ls = body.replace(/\r\n?/g, '\n').split('\n');
      const startsOnTagLine = ls[0].trim() !== ''; // its indent comes from the tag, not from the code, so it does not count
      while (ls.length && ls[0].trim() === '') ls.shift();
      while (ls.length && ls[ls.length - 1].trim() === '') ls.pop();
      if (ls.length === 0) { push(d, el.open + el.close); return; }
      const measured = ls.filter((l, k) => l.trim() !== '' && !(startsOnTagLine && k === 0));
      const common = measured.length ? Math.min(...measured.map((l) => /^[ \t]*/.exec(l)![0].length)) : 0;
      push(d, el.open);
      for (const l of ls) lines.push(l.trim() === '' ? '' : unit.repeat(d + 1) + (startsOnTagLine && l === ls[0] ? l : l.slice(common)).replace(/\s+$/, ''));
      push(d, el.close);
    } else {
      push(d, el.open + body + el.close); // pre and textarea: white space matters, so nothing is changed
    }
  };

  const children = (kids: N[], d: number) => {
    let run: N[] = [];
    const flush = () => {
      const t = run.map(inlineText).join('').replace(/\s+/g, ' ').trim();
      if (t) push(d, t);
      run = [];
    };
    for (const n of kids) {
      if (isInline(n)) { run.push(n); continue; }
      flush();
      if (n.k === 'comment' || n.k === 'decl' || n.k === 'stray') push(d, n.raw);
      else if (n.k === 'el') element(n, d);
    }
    flush();
  };

  const element = (el: Extract<N, { k: 'el' }>, d: number) => {
    if (el.raw !== undefined) { rawBlock(el, d); return; }
    if (el.kids.length === 0) { push(d, el.open + el.close); return; }
    if (el.kids.every(isInline)) {
      const t = el.kids.map(inlineText).join('').replace(/\s+/g, ' ').trim();
      if (t.length + el.open.length + el.close.length <= 100) { push(d, el.open + t + el.close); return; }
    }
    push(d, el.open);
    children(el.kids, d + 1);
    if (el.close) push(d, el.close);
  };

  children(parse(src.replace(/\r\n?/g, '\n')), 0);
  return lines.join('\n');
}
