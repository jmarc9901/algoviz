// Build the static site into dist/ for GitHub Pages.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const files = [
  "index.html",
  "styles.css",
  "app.js",
  "favicon.svg",
  "screenshot.png",
  "screenshot-mobile.png",
];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const file of files) {
  const source = join(root, file);
  if (!existsSync(source)) {
    throw new Error(`Missing static file: ${file}`);
  }
  cpSync(source, join(dist, file));
}

// Prevent GitHub Pages from running Jekyll on the artifact.
writeFileSync(join(dist, ".nojekyll"), "");

console.log(`Built ${files.length} files into dist/`);
