/** The file name for a converted video: the old name without its extension, plus the new one. */
export function outputName(name: string, ext: string): string {
  const stem = name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'video';
  return `${stem}.${ext}`;
}

export function hasExtension(name: string, exts: string[]): boolean {
  const n = name.toLowerCase();
  return exts.some((e) => n.endsWith(e));
}
