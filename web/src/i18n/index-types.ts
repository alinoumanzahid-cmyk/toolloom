// The part of the translation helpers that is safe to use in the browser (it does not pull in the translation files).
export type Ui = Record<string, string>;

export function t(ui: Ui, key: string, vars?: Record<string, string | number>): string {
  const raw = ui[key] ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : raw;
}
