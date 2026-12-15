export type MinifyResult = { text: string; before: number; after: number };

/** Characters that never need a space next to them in CSS. */
const NO_SPACE = new Set(['{', '}', ';', ',', '>']);

/**
 * Removes comments and unneeded spaces. Strings and url() contents are never touched.
 * Spaces are kept where CSS needs them: between values, around "and" in media queries, and before ":" (a space there means "any element" in a selector).
 */
export function minifyCss(css: string): MinifyResult {
  const s = css.replace(/\r\n?/g, '\n');
  let out = '';
  let pending = false;
  let paren = 0;
  const last = () => out[out.length - 1] ?? '';
  const emit = (t: string) => {
    if (pending && out !== '') {
      const p = last(), c = t[0];
      const dropped =
        NO_SPACE.has(p) || NO_SPACE.has(c) ||
        p === ':' || c === '!' || p === '(' || c === ')' ||
        (paren === 0 && (p === '+' || p === '~' || c === '+' || c === '~'));
      if (!dropped) out += ' ';
    }
    pending = false;
    out += t;
  };
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      i = end === -1 ? s.length : end + 2;
      pending = true;
    } else if (/\s/.test(c)) {
      pending = true; i++;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < s.length && s[j] !== c && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1;
      emit(s.slice(i, Math.min(j + 1, s.length)));
      i = Math.min(j + 1, s.length);
    } else if ((c === 'u' || c === 'U') && /^url\(\s*[^\s"')]/i.test(s.slice(i, i + 40))) {
      const end = s.indexOf(')', i);
      const stop = end === -1 ? s.length : end + 1;
      emit('url(' + s.slice(i + 4, stop - (end === -1 ? 0 : 1)).trim() + (end === -1 ? '' : ')'));
      i = stop;
    } else {
      if (c === '(') paren++;
      if (c === ')') paren = Math.max(0, paren - 1);
      if (c === ';' && last() === ';') { pending = false; i++; continue; }
      if (c === '}' && last() === ';') out = out.slice(0, -1);
      emit(c);
      i++;
    }
  }
  const text = out.trim();
  return { text, before: css.length, after: text.length };
}
