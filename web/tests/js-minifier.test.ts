import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { minifyJs } from '@/lib/dev/js';

type Case = { name: string; input: { code: string; rename: boolean }; expected: { result: unknown } };
const file = fileURLToPath(new URL('../../tools-spec/vectors/javascript-minifier.json', import.meta.url));
const cases = (JSON.parse(readFileSync(file, 'utf8')) as { cases: Case[] }).cases;

describe('javascript minifier: minified code behaves like the original', () => {
  for (const c of cases) {
    it(c.name, async () => {
      const wrapped = `globalThis.__result = (function () {\n${c.input.code}\n})();`;
      const r = await minifyJs(wrapped, { rename: c.input.rename, module: false });
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.after).toBeLessThan(r.before); // the expected results come from running the original in Node
      new Function(r.text)();
      expect((globalThis as { __result?: unknown }).__result).toEqual(c.expected.result);
    });
  }
  it('reports a syntax error with line and column', async () => {
    const r = await minifyJs('const a = 1;\nconst b = ;', { rename: true, module: false });
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.line).toBe(2); expect(r.column).toBeGreaterThan(0); }
  });
  it('module mode also shortens top-level names but keeps exports', async () => {
    const code = 'import { x } from "./y.js"; const longName = x + 1; export const total = longName * 2; console.log(longName);';
    const script = await minifyJs(code, { rename: true, module: false });
    const mod = await minifyJs(code, { rename: true, module: true });
    expect(script.ok && script.text.includes('longName')).toBe(true);
    expect(mod.ok && !mod.text.includes('longName') && mod.text.includes('export const total')).toBe(true);
  });
  it('keeps top-level names and can keep inner names', async () => {
    const code = 'function outerName(longParameter) { var innerValue = longParameter + 1; return innerValue; }';
    const keep = await minifyJs(code, { rename: false, module: false });
    const ren = await minifyJs(code, { rename: true, module: false });
    expect(keep.ok && keep.text.includes('longParameter')).toBe(true);
    expect(ren.ok && ren.text.includes('outerName') && !ren.text.includes('longParameter')).toBe(true);
  });
  it('refuses huge input', async () => {
    expect((await minifyJs('a'.repeat(2_000_001), { rename: true, module: false })).ok).toBe(false);
  });
});
