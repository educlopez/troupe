/**
 * Untitled UI–like photographic avatar prompt.
 * Swap the slots; keep the frame/quality lines so the crop stays usable in a circle.
 */

export type Subject = "woman" | "man" | "nonbinary adult";

export type AgeBand =
  | "early 20s"
  | "late 20s"
  | "early 30s"
  | "late 30s"
  | "early 40s"
  | "early 50s"
  | "early 60s";

export type SettingKey =
  | "cafe"
  | "city"
  | "loft"
  | "studio"
  | "park"
  | "office"
  | "kitchen"
  | "rooftop"
  | "bookstore"
  | "overcast-street";

export const SETTINGS: Record<SettingKey, { place: string; lighting: string }> = {
  cafe: {
    place:
      "neighborhood cafe interior, wood tables, cups and a window in soft bokeh",
    lighting: "soft daylight from a large window, camera-left",
  },
  city: {
    place: "city sidewalk with blurred storefronts and passing traffic",
    lighting: "golden-hour sidelight, warm but not sunset-orange",
  },
  loft: {
    place: "bright loft apartment, plants and a sofa out of focus behind the subject",
    lighting: "north-window daylight, even and clean",
  },
  studio: {
    place:
      "small photography studio with a mottled paper backdrop, not a flat gray sweep",
    lighting: "soft key + gentle fill, fashion-catalog not passport lighting",
  },
  park: {
    place: "leafy urban park, trees and path in shallow depth of field",
    lighting: "dappled shade, no harsh noon sun on the face",
  },
  office: {
    place: "modern open office, desks and screens softly blurred",
    lighting: "indoor mixed light, flattering, not fluorescent-green",
  },
  kitchen: {
    place: "home kitchen, shelves and a window behind the subject",
    lighting: "morning window light",
  },
  rooftop: {
    place: "city rooftop terrace, skyline bokeh",
    lighting: "late afternoon, open shade",
  },
  bookstore: {
    place: "independent bookstore aisle, shelves out of focus",
    lighting: "warm interior lamps plus window light",
  },
  "overcast-street": {
    place: "quiet residential street on an overcast day",
    lighting: "soft overcast, no hard shadows",
  },
};

export type PortraitSlots = {
  subject: Subject;
  ageBand: AgeBand;
  /** Hair, skin, glasses, jewelry — keep it specific and photographic. */
  features: string;
  wardrobe: string;
  setting: SettingKey;
  extras?: string;
};

export const LOOK = [
  "Subject is strikingly good-looking and photogenic — premium UI-kit faces, like Untitled UI avatars: defined features, healthy glow, well-groomed.",
  "Attractive in a natural lifestyle way, not a beauty campaign: keep pores and real skin, no airbrush, no heavy glam makeup, no plastic CGI face.",
].join(" ");

export const FRAME = [
  "Square 1:1 crop for a product UI avatar, Untitled UI / Unsplash framing.",
  "Medium close-up, camera a step back — not a tight beauty crop, not a selfie that fills the frame with the face.",
  "Eyes sit on the upper third. Generous headroom: about 12–18% empty space above the hair, hair must not touch the top edge.",
  "Include both shoulders and upper chest; crop around mid-sternum so a circle mask still shows environment at the corners.",
  "Subject looking at the camera, slight natural smile, posture relaxed and upright.",
  "Photoreal lifestyle photography. Real environment in the background, softly out of focus — never a solid gray or white cyclorama unless setting is studio.",
  "Natural skin texture, visible pores, no beauty-filter plastic skin, no glam makeup, no fashion-editorial posing.",
  "No text, no watermark, no logo, no border, no collage, no split lighting, not CGI.",
].join(" ");

export function portraitPrompt(slots: PortraitSlots): string {
  const scene = SETTINGS[slots.setting];
  const extras = slots.extras ? ` ${slots.extras}` : "";
  return [
    `Photoreal headshot of a ${slots.ageBand} ${slots.subject} with ${slots.features}, wearing ${slots.wardrobe}.`,
    LOOK,
    `Background: ${scene.place}. Lighting: ${scene.lighting}.${extras}`,
    FRAME,
  ].join(" ");
}

/** Approved look — woman / late 20s / cafe. */
export const TEST_WOMAN_CAFE: PortraitSlots = {
  subject: "woman",
  ageBand: "late 20s",
  features:
    "medium-brown skin, dark glossy wavy shoulder-length hair, symmetrical features, no glasses, small gold hoops",
  wardrobe: "a simple oatmeal knit sweater",
  setting: "cafe",
};

export const BATCH_LOFT_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "light-tan East Asian skin, long straight dark hair with a center part, symmetrical features, no glasses",
  wardrobe: "a cream silk shirt",
  setting: "loft",
};

export const BATCH_CITY_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "late 20s",
  features:
    "deep brown skin, neat waist-length box braids, symmetrical features, gold hoops, no glasses",
  wardrobe: "a white linen shirt",
  setting: "city",
};

export const BATCH_CAFE_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "late 20s",
  features:
    "olive skin, short dark hair, light well-groomed stubble, symmetrical features, no glasses",
  wardrobe: "a navy henley",
  setting: "cafe",
};

export const BATCH_OFFICE_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 30s",
  features:
    "light East Asian skin, neat short black hair, clean-shaven, symmetrical features, no glasses",
  wardrobe: "a charcoal button-down shirt",
  setting: "office",
};

export const BATCH_PARK_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 40s",
  features:
    "deep brown skin, short faded hair, neat short beard, symmetrical features, no glasses",
  wardrobe: "an olive overshirt over a black tee",
  setting: "park",
};

export const BATCH2_BOOKSTORE_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 50s",
  features:
    "medium-brown South Asian skin, shoulder-length salt-and-pepper dark hair, thin gold-rim glasses, symmetrical features",
  wardrobe: "a rust knit cardigan over a cream tee",
  setting: "bookstore",
};

export const BATCH2_KITCHEN_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 60s",
  features:
    "fair Northern European skin, short silver hair, neat gray stubble, blue eyes, no glasses, distinguished and photogenic",
  wardrobe: "a faded chambray shirt",
  setting: "kitchen",
};

export const BATCH2_LOFT_HIJAB: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "olive Levantine skin, a well-styled matte charcoal hijab with generous space above it so fabric does not touch the top edge, subtle makeup, no glasses",
  wardrobe: "a black turtleneck",
  setting: "loft",
};

export const BATCH2_ROOFTOP_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 20s",
  features:
    "tan Latino skin, short dark curly hair, clean-shaven, symmetrical features, no glasses",
  wardrobe: "a light denim jacket over a white tee",
  setting: "rooftop",
};

export const BATCH2_STUDIO_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 40s",
  features:
    "fair skin, honey-blonde hair in a loose low bun, light freckles, no glasses, symmetrical features",
  wardrobe: "a black merino knit",
  setting: "studio",
};

export const BATCH2_STREET_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "late 30s",
  features:
    "medium-brown South Asian skin, short black hair, well-groomed short beard, no glasses, symmetrical features",
  wardrobe: "a camel overcoat over a navy sweater",
  setting: "overcast-street",
};

export const BATCH2_PARK_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 20s",
  features:
    "light-brown Latina skin, long dark wavy hair, small gold hoops, no glasses, symmetrical features",
  wardrobe: "a sage hoodie",
  setting: "park",
};

export const BATCH2_OFFICE_NB: PortraitSlots = {
  subject: "nonbinary adult",
  ageBand: "early 30s",
  features:
    "light East Asian skin, sharp undercut with dark hair on top, round tortoiseshell glasses, symmetrical features",
  wardrobe: "an oatmeal overshirt",
  setting: "office",
};

/** Blondes, redheads, strawberry & auburn — hair-color variety. */
export const BATCH3_BLONDE_LOFT_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "late 20s",
  features:
    "fair Scandinavian skin, long ash-blonde hair with soft waves, blue-gray eyes, no glasses, symmetrical features",
  wardrobe: "a soft white linen blouse",
  setting: "loft",
};

export const BATCH3_GINGER_ROOFTOP_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "fair Irish skin, natural ginger-red hair in a loose shoulder-length cut, light freckles across nose and cheeks, green eyes, no glasses",
  wardrobe: "a forest-green crewneck sweater",
  setting: "rooftop",
};

export const BATCH3_RED_CITY_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "late 20s",
  features:
    "fair skin, short copper-red hair, light freckles, neat short ginger beard, no glasses, symmetrical features",
  wardrobe: "a charcoal wool coat over a grey tee",
  setting: "city",
};

export const BATCH3_SANDY_OFFICE_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 40s",
  features:
    "fair Northern European skin, short sandy-blonde hair, light stubble, blue eyes, no glasses, symmetrical features",
  wardrobe: "a light blue oxford shirt",
  setting: "office",
};

export const BATCH3_STRAWBERRY_PARK_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 20s",
  features:
    "fair skin, long strawberry-blonde hair with natural highlights, soft freckles, no glasses, symmetrical features",
  wardrobe: "a dusty-rose hoodie",
  setting: "park",
};

export const BATCH3_AUBURN_CAFE_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "late 30s",
  features:
    "light skin, rich auburn hair in soft waves past the shoulders, warm hazel eyes, no glasses, symmetrical features",
  wardrobe: "a camel turtleneck",
  setting: "cafe",
};

export const BATCH3_GOLDEN_KITCHEN_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 30s",
  features:
    "fair skin, short golden-blond hair neatly side-parted, clean-shaven, symmetrical features, no glasses",
  wardrobe: "a navy crewneck sweater",
  setting: "kitchen",
};

export const BATCH3_COPPER_BOOKSTORE_NB: PortraitSlots = {
  subject: "nonbinary adult",
  ageBand: "early 20s",
  features:
    "fair skin, copper-auburn hair in a textured undercut, light freckles, round wire glasses, symmetrical features",
  wardrobe: "a burgundy corduroy shirt",
  setting: "bookstore",
};

/** Batch 4 — fill gaps toward 50. */
export const BATCH4_KITCHEN_BLACK_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 40s",
  features:
    "deep brown Black skin, natural dark curls at shoulder length, gold stud earrings, no glasses, symmetrical features",
  wardrobe: "a terracotta linen shirt",
  setting: "kitchen",
};

export const BATCH4_BOOKSTORE_BLACK_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 30s",
  features:
    "deep brown Black skin, short textured fade, clean-shaven, no glasses, symmetrical features",
  wardrobe: "a forest-green knit polo",
  setting: "bookstore",
};

export const BATCH4_CAFE_EAST_ASIAN_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 50s",
  features:
    "light East Asian skin, neat chin-length dark hair with a few silver strands, thin black glasses, symmetrical features",
  wardrobe: "a soft gray cardigan",
  setting: "cafe",
};

export const BATCH4_STUDIO_PLATINUM_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 50s",
  features:
    "fair skin, sleek platinum-blonde hair in a blunt bob, cool blue eyes, no glasses, symmetrical features",
  wardrobe: "a black blazer over a white tee",
  setting: "studio",
};

export const BATCH4_LOFT_REDHEAD_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 50s",
  features:
    "fair skin, shoulder-length copper-red hair with soft waves, freckles, no glasses, symmetrical features",
  wardrobe: "an olive utility shirt",
  setting: "loft",
};

export const BATCH4_OFFICE_MENA_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 40s",
  features:
    "olive Middle Eastern skin, short dark hair, well-groomed full beard, no glasses, symmetrical features",
  wardrobe: "a charcoal blazer over a white shirt",
  setting: "office",
};

export const BATCH4_STREET_LATINA_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "late 30s",
  features:
    "medium-brown Latina skin, chestnut-brown hair in a low ponytail, small hoops, no glasses, symmetrical features",
  wardrobe: "a navy peacoat",
  setting: "overcast-street",
};

export const BATCH4_PARK_INDIGENOUS_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 30s",
  features:
    "medium-brown Indigenous North American skin, long dark hair worn half-up, light stubble, no glasses, symmetrical features",
  wardrobe: "a flannel shirt over a black tee",
  setting: "park",
};

/** Batch 5 — 31–38. */
export const BATCH5_ROOFTOP_SOUTH_ASIAN_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 20s",
  features:
    "medium-brown South Asian skin, long dark straight hair, small gold nose stud, no glasses, symmetrical features",
  wardrobe: "a mustard sweater",
  setting: "rooftop",
};

export const BATCH5_KITCHEN_EAST_ASIAN_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 50s",
  features:
    "light East Asian skin, short salt-and-pepper black hair, neat gray stubble, no glasses, symmetrical features",
  wardrobe: "a soft navy henley",
  setting: "kitchen",
};

export const BATCH5_CAFE_BRUNETTE_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 30s",
  features:
    "fair skin, medium-brown wavy hair, light stubble, hazel eyes, no glasses, symmetrical features",
  wardrobe: "a cream knit sweater",
  setting: "cafe",
};

export const BATCH5_OFFICE_BLACK_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 20s",
  features:
    "deep brown Black skin, neat two-strand twists, gold hoops, no glasses, symmetrical features",
  wardrobe: "a lilac blouse",
  setting: "office",
};

export const BATCH5_CITY_BROWN_HAIR_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "fair skin, shoulder-length chestnut-brown hair, freckles, no glasses, symmetrical features",
  wardrobe: "a camel coat over a black turtleneck",
  setting: "city",
};

export const BATCH5_LOFT_BLACK_NB: PortraitSlots = {
  subject: "nonbinary adult",
  ageBand: "late 20s",
  features:
    "deep brown Black skin, short natural afro, small silver studs, no glasses, symmetrical features",
  wardrobe: "an olive overshirt",
  setting: "loft",
};

export const BATCH5_BOOKSTORE_GRAY_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 50s",
  features:
    "fair skin, short steel-gray hair, clean-shaven, thin wire glasses, symmetrical features",
  wardrobe: "a charcoal sweater",
  setting: "bookstore",
};

export const BATCH5_PARK_SE_ASIAN_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "light-tan Southeast Asian skin, long dark wavy hair, no glasses, symmetrical features",
  wardrobe: "a sage zip hoodie",
  setting: "park",
};

/** Batch 6 — 39–46. */
export const BATCH6_CITY_SE_ASIAN_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 20s",
  features:
    "light-tan Filipino skin, short dark hair with soft texture, clean-shaven, no glasses, symmetrical features",
  wardrobe: "a white tee under an open denim shirt",
  setting: "city",
};

export const BATCH6_CAFE_MIXED_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "light-brown mixed Black and White skin, short curly afro, gold hoops, no glasses, symmetrical features",
  wardrobe: "a soft pink blouse",
  setting: "cafe",
};

export const BATCH6_LOFT_CURLY_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 40s",
  features:
    "fair olive skin, dark curly hair, neat short beard, no glasses, symmetrical features",
  wardrobe: "a black turtleneck",
  setting: "loft",
};

export const BATCH6_KITCHEN_LATINA_ELDER: PortraitSlots = {
  subject: "woman",
  ageBand: "early 60s",
  features:
    "medium-brown Latina skin, short silver-streaked dark hair, warm smile lines, no glasses, symmetrical features",
  wardrobe: "a coral cardigan",
  setting: "kitchen",
};

export const BATCH6_ROOFTOP_EA_NB: PortraitSlots = {
  subject: "nonbinary adult",
  ageBand: "early 20s",
  features:
    "light East Asian skin, dark mullet with soft bangs, small hoop in one ear, no glasses, symmetrical features",
  wardrobe: "a charcoal hoodie",
  setting: "rooftop",
};

export const BATCH6_OFFICE_REDHEAD_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 40s",
  features:
    "fair skin, short auburn-red hair, light freckles, neat stubble, no glasses, symmetrical features",
  wardrobe: "a blue oxford shirt",
  setting: "office",
};

export const BATCH6_BOOKSTORE_HIJAB_YOUNG: PortraitSlots = {
  subject: "woman",
  ageBand: "early 20s",
  features:
    "medium-brown South Asian skin, a soft dusty-rose hijab with space above fabric so it does not touch the top edge, no glasses, symmetrical features",
  wardrobe: "a cream knit sweater",
  setting: "bookstore",
};

export const BATCH6_STREET_BLACK_MAN_ELDER: PortraitSlots = {
  subject: "man",
  ageBand: "early 50s",
  features:
    "deep brown Black skin, short salt-and-pepper fade, neat gray beard, no glasses, symmetrical features",
  wardrobe: "a brown leather jacket over a black tee",
  setting: "overcast-street",
};

/** Batch 7 — 47–50 (close at 50). */
export const BATCH7_STUDIO_CHESTNUT_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 40s",
  features:
    "fair skin, chin-length chestnut bob, hazel eyes, no glasses, symmetrical features",
  wardrobe: "a soft gray merino knit",
  setting: "studio",
};

export const BATCH7_LOFT_BLONDE_BRAIDS: PortraitSlots = {
  subject: "woman",
  ageBand: "late 20s",
  features:
    "deep brown Black skin, shoulder-length honey-blonde box braids, gold hoops, no glasses, symmetrical features",
  wardrobe: "a white tee under a denim jacket",
  setting: "loft",
};

export const BATCH7_PARK_GLASSES_MAN: PortraitSlots = {
  subject: "man",
  ageBand: "early 20s",
  features:
    "fair skin, short dark brown hair, round black glasses, clean-shaven, symmetrical features",
  wardrobe: "a forest-green hoodie",
  setting: "park",
};

export const BATCH7_CAFE_PIXIE_WOMAN: PortraitSlots = {
  subject: "woman",
  ageBand: "early 30s",
  features:
    "medium olive Latina skin, short dark pixie cut, small gold studs, no glasses, symmetrical features",
  wardrobe: "a rust turtleneck",
  setting: "cafe",
};
