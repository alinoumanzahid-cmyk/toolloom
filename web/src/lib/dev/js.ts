export type JsMinify =
  | { ok: true; text: string; before: number; after: number }
  | { ok: false; message: string; line?: number; column?: number };

export const MAX_JS_CHARS = 2_000_000;

/** Terser is large (about 1 MB), so it is only downloaded when someone presses Minify. */
let terser: Promise<typeof import('terser')> | null = null;

export async function minifyJs(code: string, o: { rename: boolean; module: boolean }): Promise<JsMinify> {
  if (code.length > MAX_JS_CHARS) return { ok: false, message: 'The code is too long. Use 2 million characters or fewer.' };
  terser ??= import('terser');
  const { minify } = await terser;
  try {
    const r = await minify(code, { module: o.module, compress: true, mangle: o.rename, format: { comments: false } });
    const text = r.code ?? '';
    return { ok: true, text, before: code.length, after: text.length };
  } catch (e) {
    const x = e as { message?: string; line?: number; col?: number };
    return { ok: false, message: x.message ?? 'The code could not be read.', line: x.line, column: typeof x.col === 'number' ? x.col + 1 : undefined };
  }
}
