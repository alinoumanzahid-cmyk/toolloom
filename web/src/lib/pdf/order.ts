/** Moves the item at `from` to position `to` (both 0-based) and returns a new list. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length || to < 0 || to >= list.length) return list.slice();
  const out = list.slice();
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item);
  return out;
}

export const reverseOrder = <T,>(list: T[]): T[] => list.slice().reverse();

export function removeItem<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index);
}

/** True when the order is 1, 2, 3 ... n with nothing moved or removed. */
export function isUnchanged(order: number[], pageCount: number): boolean {
  return order.length === pageCount && order.every((p, i) => p === i + 1);
}
