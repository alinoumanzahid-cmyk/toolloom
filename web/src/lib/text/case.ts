export type CaseMode = 'upper' | 'lower' | 'title' | 'capitalize' | 'sentence' | 'camel' | 'pascal' | 'snake' | 'kebab' | 'constant';

export const CASE_MODES: { id: CaseMode; label: string }[] = [
  { id: 'upper', label: 'UPPER CASE' },
  { id: 'lower', label: 'lower case' },
  { id: 'title', label: 'Title Case' },
  { id: 'capitalize', label: 'Capitalize Each Word' },
  { id: 'sentence', label: 'Sentence case' },
  { id: 'camel', label: 'camelCase' },
  { id: 'pascal', label: 'PascalCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'constant', label: 'CONSTANT_CASE' },
];

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'the', 'to', 'up', 'yet']);

const upFirst = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/** Splits on spaces, punctuation and camelCase boundaries. */
export function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function titleCase(text: string): string {
  const parts = text.toLowerCase().split(/(\s+)/);
  const wordIdx = parts.map((p, i) => (/\S/.test(p) ? i : -1)).filter((i) => i >= 0);
  const first = wordIdx[0];
  const last = wordIdx[wordIdx.length - 1];
  return parts.map((p, i) => (/\S/.test(p) && (i === first || i === last || !SMALL.has(p)) ? upFirst(p) : p)).join('');
}

export function convertCase(mode: CaseMode, text: string): string {
  switch (mode) {
    case 'upper': return text.toUpperCase();
    case 'lower': return text.toLowerCase();
    case 'title': return titleCase(text);
    case 'capitalize': return text.toLowerCase().replace(/(^|\s)(\S)/g, (_, s: string, c: string) => s + c.toUpperCase());
    case 'sentence': return text.toLowerCase().replace(/(^\s*|[.!?]\s+)(\S)/g, (_, s: string, c: string) => s + c.toUpperCase());
    case 'camel': return splitWords(text).map((w, i) => (i === 0 ? w : upFirst(w))).join('');
    case 'pascal': return splitWords(text).map(upFirst).join('');
    case 'snake': return splitWords(text).join('_');
    case 'kebab': return splitWords(text).join('-');
    case 'constant': return splitWords(text).join('_').toUpperCase();
  }
}
