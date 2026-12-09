export type Gender = "female" | "male" | "nonbinary" | "unspecified";

export type Kind = "person" | "animal" | "effect";

export type EffectVariant =
  | "bloom"
  | "horizon"
  | "orbit"
  | "poster"
  | "tessera"
  | "cut"
  | "dither";

export type FaunaSpecies =
  | "cat"
  | "dog"
  | "fox"
  | "owl"
  | "panda"
  | "rabbit"
  | "bear"
  | "frog";

export type EffectAppearance = {
  engine: "effect";
  variant: EffectVariant;
};

export type FaunaAppearance = {
  engine: "fauna";
  species: FaunaSpecies;
};

export type PhotoAppearance = {
  engine: "photo";
  /**
   * Catalog key (`people/….png` / `animals/….png`) or absolute URL.
   * Browser URLs are built with `resolvePhotoSrc` / `setAssetBase`.
   */
  src: string;
};

export type Appearance = EffectAppearance | FaunaAppearance | PhotoAppearance;

export type TroupeMember = {
  id: string;
  name: string;
  handle?: string;
  gender: Gender;
  kind: Kind;
  /** `human`, or an animal species (`cat`, `dog`, …), or `abstract`. */
  species: string;
  role?: string;
  traits: readonly string[];
  palette?: readonly string[];
  appearance: Appearance;
};

export const DEFAULT_PALETTE = [
  "#92A1C6",
  "#146A7C",
  "#F0AB3D",
  "#C271B4",
  "#C20D90",
] as const;
