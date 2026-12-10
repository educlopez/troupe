import { validateAvatar, type AvatarDefinition } from "open-bot-avatar";
import type { BotVariant } from "../types";

function disk(cx: number, cy: number, r: number): string {
  const top = `${cx} ${cy - r}`;
  return `M${top}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
}

const RAW = {
  pebble: {
    version: 1,
    id: "pebble",
    name: "Pebble",
    body: {
      path: `${disk(50, 50, 10)} M12 50C12 36 28 28 50 28C72 28 88 36 88 50C88 64 72 72 50 72C28 72 12 64 12 50Z`,
    },
    eyes: { x: 50, y: 50, spacing: 13, scale: 0.85 },
  },
  bell: {
    version: 1,
    id: "bell",
    name: "Bell",
    body: {
      path: `${disk(50, 84, 6)} M47 12C45 12 44 16 46 18C38 22 32 32 32 46C30 58 22 68 16 74C14 78 20 80 32 80H68C80 80 86 78 84 74C78 68 70 58 68 46C68 32 62 22 54 18C56 16 55 12 53 12C51 10 49 10 47 12Z`,
    },
    eyes: { x: 50, y: 48, spacing: 11, scale: 0.7 },
  },
  lantern: {
    version: 1,
    id: "lantern",
    name: "Lantern",
    body: {
      path: `M18 40C28 24 36 16 44 13C46 9 54 9 56 13C64 16 72 24 82 40Z M32 34C24 42 22 54 24 66C26 76 34 80 42 80H58C66 80 74 76 76 66C78 54 76 42 68 34C60 30 40 30 32 34Z M24 74H76L80 88H20Z`,
    },
    eyes: { x: 50, y: 54, spacing: 13, scale: 0.82 },
  },
  flask: {
    version: 1,
    id: "flask",
    name: "Flask",
    body: {
      path: `M30 12H70V20H30Z M34 16H66V64C66 78 58 88 50 88C42 88 34 78 34 64V16Z`,
    },
    eyes: { x: 50, y: 42, spacing: 11, scale: 0.6 },
  },
  cloud: {
    version: 1,
    id: "cloud",
    name: "Cloud",
    body: {
      path: [disk(50, 66, 18), disk(30, 62, 14), disk(70, 62, 14), disk(40, 48, 13), disk(62, 46, 12)].join(" "),
    },
    eyes: { x: 50, y: 64, spacing: 12, scale: 0.85 },
  },
  acorn: {
    version: 1,
    id: "acorn",
    name: "Acorn",
    body: {
      path: `M47 12H53C55 16 56 20 56 24C72 26 86 34 88 46C90 56 50 64 50 64C50 64 10 56 12 46C14 34 28 26 44 24C44 20 45 16 47 12Z M16 52C12 70 22 88 50 90C78 88 88 70 84 52C68 60 32 60 16 52Z`,
    },
    eyes: { x: 50, y: 72, spacing: 13, scale: 0.8 },
  },
  pear: {
    version: 1,
    id: "pear",
    name: "Pear",
    body: {
      path: `M48 12H52V28H48Z M44 24C42 30 34 38 30 50C20 62 22 80 34 88C42 90 58 90 66 88C78 80 80 62 70 50C66 38 58 30 56 24C52 20 48 20 44 24Z`,
    },
    eyes: { x: 50, y: 70, spacing: 12, scale: 0.78 },
  },
  shell: {
    version: 1,
    id: "shell",
    name: "Shell",
    body: {
      path: "M50 20C60 18 68 30 74 36C84 28 92 40 90 52C92 64 82 74 70 76C76 86 62 90 50 88C38 90 24 86 30 76C18 74 8 64 10 52C8 40 16 28 26 36C32 30 40 18 50 20Z",
    },
    eyes: { x: 50, y: 46, spacing: 12, scale: 0.85 },
  },
  mushroom: {
    version: 1,
    id: "mushroom",
    name: "Mushroom",
    body: {
      path: "M12 50C14 16 86 16 88 50Z M36 46H64V76Q50 90 36 76Z",
    },
    eyes: { x: 50, y: 34, spacing: 15, scale: 0.9 },
  },
  rocket: {
    version: 1,
    id: "rocket",
    name: "Rocket",
    body: {
      path: "M50 8C66 26 72 42 72 54V68H28V54C28 42 34 26 50 8Z M28 56L12 80L32 70Z M72 56L88 80L68 70Z M36 64H64V88H36Z",
    },
    eyes: { x: 50, y: 42, spacing: 11, scale: 0.78 },
  },
} as const;

function checked(id: BotVariant): AvatarDefinition {
  const result = validateAvatar(RAW[id]);
  if (!result.ok) {
    throw new Error(`troupe bot ${id}: ${result.errors.join("; ")}`);
  }
  return result.value;
}

export const BOT_FACES: Record<BotVariant, AvatarDefinition> = {
  pebble: checked("pebble"),
  bell: checked("bell"),
  lantern: checked("lantern"),
  flask: checked("flask"),
  cloud: checked("cloud"),
  acorn: checked("acorn"),
  pear: checked("pear"),
  shell: checked("shell"),
  mushroom: checked("mushroom"),
  rocket: checked("rocket"),
};
