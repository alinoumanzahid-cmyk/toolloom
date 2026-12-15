export type RangeResult = { ok: true; groups: number[][] } | { ok: false; error: string };

/**
 * Parses a page list such as "1, 3-5, 8" for a document with `pageCount` pages (pages start at 1).
 * Each comma separated item becomes one group, in the order typed. Overlaps and repeats are allowed.
 */
export function parseRanges(input: string, pageCount: number): RangeResult {
  if (input.trim() === '') return { ok: false, error: 'Type the pages, for example 1, 3-5, 8.' };
  const groups: number[][] = [];
  for (const raw of input.split(',')) {
    const t = raw.trim();
    const m = /^([0-9]+)$/.exec(t) ?? /^([0-9]+)\s*-\s*([0-9]+)$/.exec(t);
    if (!m) return { ok: false, error: t === '' ? 'There is an empty item. Remove the extra comma.' : `"${t}" is not a page or a range. Use numbers like 3 or 3-5.` };
    const a = Number(m[1]);
    const b = Number(m[2] ?? m[1]);
    if (a < 1 || b > pageCount) return { ok: false, error: `Pages must be between 1 and ${pageCount}.` };
    if (a > b) return { ok: false, error: `"${t}" goes backwards. Write it as ${b}-${a}.` };
    groups.push(Array.from({ length: b - a + 1 }, (_, i) => a + i));
  }
  return { ok: true, groups };
}

export type PagesResult = { ok: true; pages: number[] } | { ok: false; error: string };

/** The pages left after deleting the listed ones, in document order. */
export function pagesAfterDelete(pageCount: number, input: string): PagesResult {
  const r = parseRanges(input, pageCount);
  if (!r.ok) return r;
  const gone = new Set(r.groups.flat());
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => !gone.has(p));
  return pages.length > 0 ? { ok: true, pages } : { ok: false, error: 'That would delete every page. A PDF needs at least one page.' };
}

/** [first, last] page of each part when splitting every `every` pages. */
export function splitEvery(pageCount: number, every: number): { parts: [number, number][] } {
  const parts: [number, number][] = [];
  for (let s = 1; s <= pageCount; s += every) parts.push([s, Math.min(s + every - 1, pageCount)]);
  return { parts };
}

/** Where each merged file's pages start in the combined document (1-based). */
export function mergePlan(pageCounts: number[]): { total: number; starts: number[] } {
  let at = 1;
  const starts = pageCounts.map((n) => { const s = at; at += n; return s; });
  return { total: at - 1, starts };
}
