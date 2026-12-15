const LABELS: Record<string, string> = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' };

export const formatLabel = (mime: string): string => LABELS[mime] ?? mime;

/** A short, plain-language warning about what changes when converting between two formats. */
export function convertNote(from: string, to: string): string {
  if (from === to) return 'Already in this format. The image was saved again without changing its type.';
  if (to === 'image/jpeg' && (from === 'image/png' || from === 'image/webp')) {
    return 'Transparent areas become white because JPG cannot be transparent.';
  }
  if (to === 'image/png' && from === 'image/jpeg') return 'PNG is lossless, so the file is usually larger than the JPG.';
  return '';
}
