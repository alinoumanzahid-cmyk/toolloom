export type TextPiece = { str: string; hasEOL?: boolean };

/** Joins the pieces of text pdf.js finds on a page into readable lines. */
export function piecesToText(items: TextPiece[]): string {
  let out = '';
  for (const it of items) {
    out += it.str;
    if (it.hasEOL) out += '\n';
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** All pages, each under a "Page n" heading when `headings` is true. */
export function joinPages(pages: string[], headings: boolean): string {
  return pages.map((t, i) => (headings ? `--- Page ${i + 1} ---\n${t}` : t)).join('\n\n').trim();
}

export function hasAnyText(pages: string[]): boolean {
  return pages.some((p) => /\S/.test(p));
}
