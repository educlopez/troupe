export type Gender = "female" | "male" | "nonbinary" | "unspecified";

export type Kind = "person" | "animal" | "effect" | "bot";

export type ShaderVariant = "mesh" | "dither" | "grain" | "warp" | "swirl" | "waves";

export type BotVariant =
  | "pebble"
  | "bell"
  | "lantern"
  | "flask"
  | "cloud"
  | "acorn"
  | "pear"
  | "shell"
  | "mushroom"
  | "rocket";

export type BotMaterialName = "flat" | "clay" | "glaze" | "fluffy" | "glass";

export type BotFeeling =
  | "idle"
  | "listening"
  | "thinking"
  | "working"
  | "happy"
  | "done"
  | "angry"
  | "surprised"
  | "sleepy"
  | "curious"
  | "confused"
  | "error";

export type FaunaSpecies =
  | "cat"
  | "dog"
  | "fox"
  | "owl"
  | "panda"
  | "rabbit"
  | "bear"
  | "frog";

export type ShaderAppearance = {
  engine: "shader";
  variant: ShaderVariant;
  /** Frozen on the seed when false. Motion is off when the user prefers reduced motion. */
  animated?: boolean;
  /**
   * The bot face on this circle: the same eyes, gaze and feelings.
   * Off unless set. The fill stays the shader.
   */
  face?: boolean;
  /** Used when `face` is on. Same vocabulary as the bots. */
  feeling?: BotFeeling;
};

export type BotAppearance = {
  engine: "bot";
  body: BotVariant;
  material?: BotMaterialName;
  feeling?: BotFeeling;
  /** One fixed pose when false. Motion follows the system reduced-motion setting. */
  animated?: boolean;
  color?: string;
  followPointer?: boolean;
};

export type FaunaAppearance = {
  engine: "fauna";
  species: FaunaSpecies;
};

export type PhotoAppearance = {
  engine: "photo";
  /**
   * Catalog key (`people/….webp` / `animals/….webp`) or absolute URL.
   * Browser URLs are built with `resolvePhotoSrc` / `setAssetBase`.
   */
  src: string;
};

export type Appearance = ShaderAppearance | BotAppearance | FaunaAppearance | PhotoAppearance;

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
