import { animals } from "./animals";
import { effects } from "./effects";
import { people } from "./people";
import type { TroupeMember } from "../types";

export { animals } from "./animals";
export { effects, effectStyles, EFFECT_VARIANTS } from "./effects";
export { people } from "./people";

export const troupe = {
  people,
  animals,
  effects,
} as const;

export const cast: TroupeMember[] = [
  ...Object.values(people),
  ...Object.values(animals),
  ...Object.values(effects),
];
