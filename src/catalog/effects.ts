import type { Appearance, EffectVariant, TroupeMember } from "../types";

export const effectStyles = {
  bloom: { engine: "effect", variant: "bloom" },
  horizon: { engine: "effect", variant: "horizon" },
  orbit: { engine: "effect", variant: "orbit" },
  poster: { engine: "effect", variant: "poster" },
  tessera: { engine: "effect", variant: "tessera" },
  cut: { engine: "effect", variant: "cut" },
  dither: { engine: "effect", variant: "dither" },
} as const satisfies Record<string, Appearance>;

export const effects = {
  bloom: {
    id: "effect-bloom",
    name: "Bloom",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Soft generative fallback",
    traits: ["organic", "blur", "bloom"],
    appearance: effectStyles.bloom,
  },
  horizon: {
    id: "effect-horizon",
    name: "Horizon",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Banded generative fallback",
    traits: ["ribbons", "horizon"],
    appearance: effectStyles.horizon,
  },
  orbit: {
    id: "effect-orbit",
    name: "Orbit",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Arc generative fallback",
    traits: ["arcs", "orbit"],
    appearance: effectStyles.orbit,
  },
  poster: {
    id: "effect-poster",
    name: "Poster",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Frame generative fallback",
    traits: ["frames", "poster"],
    appearance: effectStyles.poster,
  },
  tessera: {
    id: "effect-tessera",
    name: "Tessera",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Lattice generative fallback",
    traits: ["diamonds", "tessera"],
    appearance: effectStyles.tessera,
  },
  cut: {
    id: "effect-cut",
    name: "Cut",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Chevron generative fallback",
    traits: ["chevrons", "cut"],
    appearance: effectStyles.cut,
  },
  dither: {
    id: "effect-dither",
    name: "Dither",
    gender: "unspecified",
    kind: "effect",
    species: "abstract",
    role: "Halftone generative fallback",
    traits: ["bayer", "dither", "halftone"],
    appearance: effectStyles.dither,
  },
} as const satisfies Record<string, TroupeMember>;

export const EFFECT_VARIANTS = Object.values(effectStyles).map(
  (item) => item.variant,
) as EffectVariant[];
