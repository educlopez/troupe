/** Deterministic string hash for seed → index / color picks. */
export function hashCode(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function pickIndex(seed: string, length: number): number {
  if (length <= 0) return 0;
  return hashCode(seed) % length;
}

export function pickFrom<T>(seed: string, items: readonly T[]): T {
  return items[pickIndex(seed, items.length)]!;
}
