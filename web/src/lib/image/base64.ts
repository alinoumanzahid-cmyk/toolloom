/** Base64 text for the given bytes. */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}

/** Length of the base64 text for `n` bytes. */
export const base64Length = (n: number): number => 4 * Math.ceil(n / 3);

export const dataUri = (mime: string, base64: string): string => `data:${mime};base64,${base64}`;
export const htmlImgTag = (uri: string): string => `<img src="${uri}" alt="">`;
export const cssBackground = (uri: string): string => `background-image: url("${uri}");`;
