import { hashCode, pickFrom, pickIndex } from "../hash";
import { DEFAULT_PALETTE } from "../types";

export function tone(seed: string, palette: readonly string[] = DEFAULT_PALETTE): string {
  return pickFrom(seed, palette);
}

/** 0..1 deterministic float from a seed label. */
export function unit(seed: string): number {
  return (hashCode(seed) % 10_000) / 10_000;
}

export function unitRange(seed: string, min: number, max: number): number {
  return min + unit(seed) * (max - min);
}

export function pickTone(
  seed: string,
  count: number,
  palette: readonly string[] = DEFAULT_PALETTE,
): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(palette[pickIndex(`${seed}-${i}`, palette.length)]!);
  }
  return out;
}
