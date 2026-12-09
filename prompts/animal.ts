/**
 * Photographic animal avatar prompts — same Untitled UI framing as people.
 * ~3 variants per common species for product UI casts.
 */

export type AnimalSpecies =
  | "dog"
  | "cat"
  | "horse"
  | "chameleon"
  | "fish"
  | "bird";

export type AnimalSettingKey =
  | "park"
  | "home"
  | "studio"
  | "stable"
  | "garden"
  | "aquarium"
  | "branch"
  | "meadow";

export const ANIMAL_SETTINGS: Record<
  AnimalSettingKey,
  { place: string; lighting: string }
> = {
  park: {
    place: "leafy park, grass and trees softly out of focus",
    lighting: "soft daylight, open shade",
  },
  home: {
    place: "bright home interior, sofa or window softly out of focus",
    lighting: "north-window daylight, even and clean",
  },
  studio: {
    place:
      "small photography studio with a mottled paper backdrop, not a flat gray sweep",
    lighting: "soft key + gentle fill",
  },
  stable: {
    place: "wooden stable doorway, hay and boards softly out of focus",
    lighting: "soft daylight from the open door",
  },
  garden: {
    place: "lush garden foliage and leaves softly out of focus",
    lighting: "dappled shade, no harsh noon sun",
  },
  aquarium: {
    place: "soft aquarium blue-green bokeh, gentle bubbles out of focus",
    lighting: "soft underwater aquarium glow",
  },
  branch: {
    place: "tree branch with leaves softly out of focus",
    lighting: "soft morning daylight",
  },
  meadow: {
    place: "open meadow, blurred grass and sky",
    lighting: "golden-hour sidelight, warm but not orange",
  },
};

export type AnimalSlots = {
  species: AnimalSpecies;
  /** Breed / color / pattern — keep photographic and specific. */
  look: string;
  setting: AnimalSettingKey;
  extras?: string;
};

export const ANIMAL_LOOK = [
  "Subject is photogenic and healthy — premium pet / wildlife portrait quality for UI avatars.",
  "Natural fur, scales, feathers, or skin texture — not plastic CGI, not cartoon, not illustration.",
].join(" ");

export const ANIMAL_FRAME = [
  "Square 1:1 crop for a product UI avatar, Untitled UI framing.",
  "Medium close-up of the animal's head and upper body — not a full-body shot that shrinks the face.",
  "Face centered, looking toward the camera. Generous headroom: about 12–18% empty space above the head or ears; subject must not touch the top edge.",
  "Crop so a circle mask still shows soft environment at the corners.",
  "Photoreal lifestyle / nature photography. Real environment in the background, softly out of focus — never a solid gray or white cyclorama unless setting is studio.",
  "No text, no watermark, no logo, no border, no collage, not CGI, not anthropomorphic clothing.",
].join(" ");

export function animalPrompt(slots: AnimalSlots): string {
  const scene = ANIMAL_SETTINGS[slots.setting];
  const extras = slots.extras ? ` ${slots.extras}` : "";
  return [
    `Photoreal portrait of a ${slots.look}.`,
    ANIMAL_LOOK,
    `Background: ${scene.place}. Lighting: ${scene.lighting}.${extras}`,
    ANIMAL_FRAME,
  ].join(" ");
}

/** Dogs */
export const DOG_GOLDEN: AnimalSlots = {
  species: "dog",
  look: "friendly adult golden retriever with warm honey coat, soft eyes",
  setting: "park",
};
export const DOG_BLACK_LAB: AnimalSlots = {
  species: "dog",
  look: "sleek adult black Labrador with shiny coat, alert ears",
  setting: "home",
};
export const DOG_CORGI: AnimalSlots = {
  species: "dog",
  look: "adult Pembroke Welsh corgi with tan and white coat, big ears upright",
  setting: "studio",
};

/** Cats */
export const CAT_ORANGE: AnimalSlots = {
  species: "cat",
  look: "adult orange tabby cat with green eyes, soft striped fur",
  setting: "home",
};
export const CAT_GRAY: AnimalSlots = {
  species: "cat",
  look: "adult British shorthair cat with plush blue-gray fur, round face",
  setting: "studio",
};
export const CAT_TUXEDO: AnimalSlots = {
  species: "cat",
  look: "adult black-and-white tuxedo cat with bright yellow eyes",
  setting: "park",
};

/** Horses */
export const HORSE_BAY: AnimalSlots = {
  species: "horse",
  look: "adult bay horse with dark mane, calm eye, white star on forehead",
  setting: "stable",
};
export const HORSE_WHITE: AnimalSlots = {
  species: "horse",
  look: "adult white gray horse with soft mane, dark eyes",
  setting: "meadow",
};
export const HORSE_BLACK: AnimalSlots = {
  species: "horse",
  look: "adult black horse with glossy coat and flowing mane",
  setting: "studio",
};

/** Chameleons */
export const CHAMELEON_GREEN: AnimalSlots = {
  species: "chameleon",
  look: "adult green veiled chameleon on a thin branch, one eye toward camera",
  setting: "garden",
};
export const CHAMELEON_PATTERNED: AnimalSlots = {
  species: "chameleon",
  look: "adult panther chameleon with teal and orange patterning, perched on a stick",
  setting: "studio",
};
export const CHAMELEON_YELLOW: AnimalSlots = {
  species: "chameleon",
  look: "adult chameleon with yellow-green scales, curled tail visible, facing camera",
  setting: "garden",
};

/** Fish */
export const FISH_BETTA: AnimalSlots = {
  species: "fish",
  look: "adult blue-red betta fish with flowing fins, facing slightly toward camera",
  setting: "aquarium",
};
export const FISH_GOLDFISH: AnimalSlots = {
  species: "fish",
  look: "adult orange fancy goldfish with rounded body and soft fins",
  setting: "aquarium",
};
export const FISH_KOI: AnimalSlots = {
  species: "fish",
  look: "adult koi fish with white, orange, and black patches, head toward camera",
  setting: "aquarium",
};

/** Birds */
export const BIRD_PARROT: AnimalSlots = {
  species: "bird",
  look: "adult scarlet macaw parrot with red, yellow, and blue feathers, head turned to camera",
  setting: "branch",
};
export const BIRD_CANARY: AnimalSlots = {
  species: "bird",
  look: "adult yellow canary bird with soft plumage, perched, facing camera",
  setting: "studio",
};
export const BIRD_OWL: AnimalSlots = {
  species: "bird",
  look: "adult barn owl with white face and mottled wings, looking at camera",
  setting: "branch",
};
