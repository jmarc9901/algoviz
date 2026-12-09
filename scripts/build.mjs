// Build the static site into dist/ for GitHub Pages.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const entries = [
  "index.html",
  "styles.css",
  "app.js",
  "labs.js",
  "plugin-api.js",
  "embed.js",
  "embed.html",
  "docs.css",
  "sw.js",
  "manifest.webmanifest",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "screenshot.png",
  "screenshot-lab.png",
  "screenshot-mobile.png",
  "sitemap.xml",
  "robots.txt",
  "plugins",
  "langs",
  "algorithms",
];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const entry of entries) {
  const source = join(root, entry);
  if (!existsSync(source)) {
    throw new Error(`Missing static entry: ${entry}`);
  }
  cpSync(source, join(dist, entry), { recursive: true });
}

// Prevent GitHub Pages from running Jekyll on the artifact.
writeFileSync(join(dist, ".nojekyll"), "");

console.log(`Built ${entries.length} entries into dist/`);
