#!/usr/bin/env node
/**
 * Copy package photo assets into an app's public folder.
 *
 * Usage:
 *   node scripts/copy-assets.mjs [targetDir]
 *   npx troupe-avatars-copy-assets public/troupe-assets
 *
 * Default target: ./public/troupe-assets
 */
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(here, "..");
const source = join(packageRoot, "assets");
const target = resolve(process.cwd(), process.argv[2] ?? "public/troupe-assets");

if (!existsSync(join(source, "people")) || !existsSync(join(source, "animals"))) {
  console.error(`troupe-avatars: missing assets at ${source}`);
  process.exit(1);
}

mkdirSync(dirname(target), { recursive: true });
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(join(source, "people"), join(target, "people"), { recursive: true });
cpSync(join(source, "animals"), join(target, "animals"), { recursive: true });

console.log(`troupe-avatars: copied assets → ${target}`);
