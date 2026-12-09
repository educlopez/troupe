import { cast } from "./catalog";
import { pickFrom } from "./hash";
import { resolvePhotoSrc } from "./media";
import type { Gender, Kind, TroupeMember } from "./types";

export type Query = {
  kind?: Kind | readonly Kind[];
  gender?: Gender | readonly Gender[];
  species?: string | readonly string[];
  traits?: readonly string[];
  id?: string;
};

function includes<T>(hay: T | readonly T[] | undefined, needle: T): boolean {
  if (hay == null) return true;
  return Array.isArray(hay) ? hay.includes(needle) : hay === needle;
}

export function query(
  filters: Query = {},
  pool: readonly TroupeMember[] = cast,
): TroupeMember[] {
  return pool.filter((member) => {
    if (filters.id && member.id !== filters.id) return false;
    if (!includes(filters.kind, member.kind)) return false;
    if (!includes(filters.gender, member.gender)) return false;
    if (!includes(filters.species, member.species)) return false;
    if (filters.traits?.length) {
      const set = new Set(member.traits);
      if (!filters.traits.every((trait) => set.has(trait))) return false;
    }
    return true;
  });
}

export function get(id: string): TroupeMember | undefined {
  return cast.find((member) => member.id === id);
}

/** Deterministic pick from the catalog (optionally filtered). */
export function pick(seed: string, filters?: Query): TroupeMember {
  const matches = query(filters ?? {});
  if (matches.length === 0) {
    throw new Error("troupe: no members match that query");
  }
  return pickFrom(seed, matches);
}

/** Resolved `<img src>` for photo members. SVG engines return `undefined`. */
export function memberSrc(
  member: TroupeMember,
  _seed = member.name,
): string | undefined {
  if (member.appearance.engine === "photo") {
    return resolvePhotoSrc(member.appearance.src);
  }
  return undefined;
}
