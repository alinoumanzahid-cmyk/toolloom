import { randomIndex } from './picker';

export const MAX_DICE = 100;
export const MAX_SIDES = 1000;

export type DiceSpec = { count: number; sides: number; modifier: number };
export type DiceParse = { ok: true; spec: DiceSpec } | { ok: false; error: string };

/** Reads dice notation such as d20, 2d6 or 3d8+2. */
export function parseDice(text: string): DiceParse {
  const m = /^(\d*)\s*d\s*(\d+)\s*(?:([+-])\s*(\d+))?$/i.exec(text.trim());
  if (!m) return { ok: false, error: 'Write dice like d20, 2d6 or 3d8+2.' };
  const count = m[1] === '' ? 1 : Number(m[1]), sides = Number(m[2]);
  if (count < 1 || count > MAX_DICE) return { ok: false, error: `Roll between 1 and ${MAX_DICE} dice at a time.` };
  if (sides < 2 || sides > MAX_SIDES) return { ok: false, error: `A die needs between 2 and ${MAX_SIDES} sides.` };
  const modifier = m[4] ? (m[3] === '-' ? -1 : 1) * Number(m[4]) : 0;
  return { ok: true, spec: { count, sides, modifier } };
}

export type Roll = { rolls: number[]; sum: number; total: number; spec: DiceSpec };

export function roll(spec: DiceSpec, pick: (n: number) => number = randomIndex): Roll {
  const rolls = Array.from({ length: spec.count }, () => pick(spec.sides) + 1);
  const sum = rolls.reduce((a, b) => a + b, 0);
  return { rolls, sum, total: sum + spec.modifier, spec };
}

export const describeDice = (s: DiceSpec): string => `${s.count}d${s.sides}${s.modifier ? (s.modifier > 0 ? '+' : '-') + Math.abs(s.modifier) : ''}`;

export const flipCoins = (count: number, pick: (n: number) => number = randomIndex): ('Heads' | 'Tails')[] =>
  Array.from({ length: count }, () => (pick(2) === 0 ? 'Heads' : 'Tails'));
