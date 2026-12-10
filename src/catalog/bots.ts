import type { Appearance, BotVariant, TroupeMember } from "../types";

export const botStyles = {
  pebble: {
    engine: "bot",
    body: "pebble",
    material: "clay",
    feeling: "idle",
    animated: false,
    color: "#c4b5a0",
  },
  bell: {
    engine: "bot",
    body: "bell",
    material: "glaze",
    feeling: "idle",
    animated: false,
    color: "#e7a15a",
  },
  lantern: {
    engine: "bot",
    body: "lantern",
    material: "glass",
    feeling: "idle",
    animated: false,
    color: "#f4d35e",
  },
  flask: {
    engine: "bot",
    body: "flask",
    material: "glass",
    feeling: "idle",
    animated: false,
    color: "#7eb6ff",
  },
  cloud: {
    engine: "bot",
    body: "cloud",
    material: "fluffy",
    feeling: "idle",
    animated: false,
    color: "#d5e4ff",
  },
  acorn: {
    engine: "bot",
    body: "acorn",
    material: "clay",
    feeling: "idle",
    animated: false,
    color: "#c47a3a",
  },
  pear: {
    engine: "bot",
    body: "pear",
    material: "clay",
    feeling: "idle",
    animated: false,
    color: "#c4c24a",
  },
  shell: {
    engine: "bot",
    body: "shell",
    material: "glaze",
    feeling: "idle",
    animated: false,
    color: "#f0c9b0",
  },
  mushroom: {
    engine: "bot",
    body: "mushroom",
    material: "fluffy",
    feeling: "idle",
    animated: false,
    color: "#e26d9a",
  },
  rocket: {
    engine: "bot",
    body: "rocket",
    material: "flat",
    feeling: "idle",
    animated: false,
    color: "#ef6f4c",
  },
} as const satisfies Record<string, Appearance>;

function member(key: keyof typeof botStyles, name: string, role: string): TroupeMember {
  return {
    id: `bot-${botStyles[key].body}`,
    name,
    gender: "unspecified",
    kind: "bot",
    species: "bot",
    role,
    traits: [botStyles[key].body, "still"],
    appearance: botStyles[key],
  };
}

export const bots = {
  pebble: member("pebble", "Pebble", "Quiet agent"),
  bell: member("bell", "Bell", "Call agent"),
  lantern: member("lantern", "Lantern", "Night agent"),
  flask: member("flask", "Flask", "Lab agent"),
  cloud: member("cloud", "Cloud", "Weather agent"),
  acorn: member("acorn", "Acorn", "Field agent"),
  pear: member("pear", "Pear", "Orchard agent"),
  shell: member("shell", "Shell", "Shore agent"),
  mushroom: member("mushroom", "Mushroom", "Grove agent"),
  rocket: member("rocket", "Rocket", "Launch agent"),
} as const satisfies Record<string, TroupeMember>;

export const BOT_VARIANTS = Object.values(botStyles).map((item) => item.body) as BotVariant[];
