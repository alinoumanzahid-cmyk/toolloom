export type FormatOptions = {
  trimLines: boolean;
  collapseSpaces: boolean;
  removeEmptyLines: boolean;
  removeDuplicates: boolean;
  sortLines: boolean;
  joinLines: boolean;
};

export const FORMAT_STEPS: { key: keyof FormatOptions; label: string }[] = [
  { key: 'trimLines', label: 'Trim spaces at the start and end of each line' },
  { key: 'collapseSpaces', label: 'Replace repeated spaces and tabs with one space' },
  { key: 'removeEmptyLines', label: 'Remove empty lines' },
  { key: 'removeDuplicates', label: 'Remove duplicate lines' },
  { key: 'sortLines', label: 'Sort lines A to Z' },
  { key: 'joinLines', label: 'Join all lines into one paragraph' },
];

/** Steps run in the order listed above. */
export function formatText(text: string, o: FormatOptions): string {
  let lines = text.replace(/\r\n?/g, '\n').split('\n');
  if (o.trimLines) lines = lines.map((l) => l.trim());
  if (o.collapseSpaces) lines = lines.map((l) => l.replace(/[ \t]+/g, ' '));
  if (o.removeEmptyLines) lines = lines.filter((l) => l.trim() !== '');
  if (o.removeDuplicates) lines = [...new Set(lines)];
  if (o.sortLines) lines = lines.map((l, i) => ({ l, i, k: l.toLowerCase() })).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.i - b.i)).map((x) => x.l);
  if (o.joinLines) return lines.map((l) => l.trim()).filter((l) => l !== '').join(' ');
  return lines.join('\n');
}
