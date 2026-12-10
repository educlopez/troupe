import type { Appearance, ShaderVariant, TroupeMember } from "../types";

export const shaderStyles = {
  mesh: { engine: "shader", variant: "mesh", animated: false },
  dither: { engine: "shader", variant: "dither", animated: false },
  grain: { engine: "shader", variant: "grain", animated: false },
  warp: { engine: "shader", variant: "warp", animated: false },
  swirl: { engine: "shader", variant: "swirl", animated: false },
  waves: { engine: "shader", variant: "waves", animated: false },
} as const satisfies Record<string, Appearance>;

export const effects = {
  mesh: {
    id: "shader-mesh",
    name: "Mesh",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Soft color field",
    traits: ["mesh", "still"],
    appearance: shaderStyles.mesh,
  },
  dither: {
    id: "shader-dither",
    name: "Dither",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Ordered dither field",
    traits: ["dither", "still"],
    appearance: shaderStyles.dither,
  },
  grain: {
    id: "shader-grain",
    name: "Grain",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Grain gradient",
    traits: ["grain", "still"],
    appearance: shaderStyles.grain,
  },
  warp: {
    id: "shader-warp",
    name: "Warp",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Warped bands",
    traits: ["warp", "still"],
    appearance: shaderStyles.warp,
  },
  swirl: {
    id: "shader-swirl",
    name: "Swirl",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Twisted color",
    traits: ["swirl", "still"],
    appearance: shaderStyles.swirl,
  },
  waves: {
    id: "shader-waves",
    name: "Waves",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Banded waves",
    traits: ["waves", "still"],
    appearance: shaderStyles.waves,
  },
} as const satisfies Record<string, TroupeMember>;

export const SHADER_VARIANTS = Object.values(shaderStyles).map(
  (item) => item.variant,
) as ShaderVariant[];
