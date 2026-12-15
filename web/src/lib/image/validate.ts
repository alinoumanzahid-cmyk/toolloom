export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 100_000_000;

export type FileCheck = { ok: true } | { ok: false; reason: string };

export function checkFile(file: { name: string; type: string; size: number }): FileCheck {
  if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, reason: `${file.name}: unsupported type. Use JPG, PNG or WebP.` };
  }
  if (file.size === 0) return { ok: false, reason: `${file.name}: the file is empty.` };
  if (file.size > MAX_FILE_BYTES) return { ok: false, reason: `${file.name}: larger than 50 MB.` };
  return { ok: true };
}
