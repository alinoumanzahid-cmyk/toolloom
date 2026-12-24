import type { ReactNode } from 'react';

export function Field({ label, value, onChange, type = 'number', hint }: { label: string; value: string; onChange: (v: string) => void; type?: string; hint?: string }) {
  return (
    <label className="field">
      <span>{label}{hint && <small className="muted"> {hint}</small>}</span>
      <input type={type} step={type === 'number' ? 'any' : undefined} inputMode={type === 'number' ? 'decimal' : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="calc-card" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export const num = (s: string): number | null => (s.trim() === '' || !Number.isFinite(Number(s)) ? null : Number(s));
/** For optional fields: an empty box counts as 0; text that is not a number is still an error. */
export const numOrZero = (s: string): number | null => (s.trim() === '' ? 0 : num(s));
