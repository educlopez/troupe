#!/usr/bin/env node
/** Build dist when tsup is present (workspace / local). Skip on plain consumer installs. */
import { access } from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tsupPkg = join(root, "node_modules", "tsup", "package.json");

try {
  await access(tsupPkg);
} catch {
  process.exit(0);
}

const child = spawn("npx", ["tsup"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => process.exit(code ?? 1));
