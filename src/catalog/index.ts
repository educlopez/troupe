import { animals } from "./animals";
import { bots } from "./bots";
import { effects } from "./effects";
import { people } from "./people";
import type { TroupeMember } from "../types";

export { animals } from "./animals";
export { bots, botStyles, BOT_VARIANTS } from "./bots";
export { effects, shaderStyles, SHADER_VARIANTS } from "./effects";
export { people } from "./people";

export const troupe = {
  people,
  animals,
  effects,
  bots,
} as const;

export const cast: TroupeMember[] = [
  ...Object.values(people),
  ...Object.values(animals),
  ...Object.values(effects),
  ...Object.values(bots),
];
