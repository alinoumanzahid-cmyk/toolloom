const MAP: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', þ: 'th', ł: 'l', ı: 'i', '&': ' and ' };
const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'is', 'it']);

export type SlugOptions = { separator?: '-' | '_'; lowercase?: boolean; maxLength?: number; removeStopWords?: boolean };

/** Turns a title into a web address part: accents removed, symbols dropped, words joined by a dash. */
export function slugify(text: string, o: SlugOptions = {}): string {
  const sep = o.separator ?? '-';
  const lower = o.lowercase ?? true;
  let s = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[ßæœøđðþłıÆŒØĐÐÞŁ&]/g, (c) => MAP[c.toLowerCase()] ?? c);
  s = s.replace(/['’`]/g, '');
  if (lower) s = s.toLowerCase();
  let words = s.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (o.removeStopWords) {
    const kept = words.filter((w) => !STOP.has(w.toLowerCase()));
    if (kept.length) words = kept;
  }
  const full = words.join(sep);
  let out = full;
  const max = o.maxLength;
  if (max && full.length > max) {
    out = full.slice(0, max);
    // End on a whole word when that keeps at least half of the allowed length.
    const cut = out.lastIndexOf(sep);
    if (full[max] !== sep && cut >= max / 2) out = out.slice(0, cut);
    while (out.endsWith(sep)) out = out.slice(0, -1);
  }
  return out;
}
