import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const file = (name) => fileURLToPath(new URL(name, root));

test("PWA manifest is valid and every icon exists", () => {
  const manifest = JSON.parse(readFileSync(file("manifest.webmanifest"), "utf8"));
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length >= 2);

  for (const icon of manifest.icons) {
    assert.ok(existsSync(file(icon.src)), `missing manifest icon: ${icon.src}`);
    assert.match(icon.sizes, /^\d+x\d+$/);
  }
});

test("service worker precaches the complete app shell", () => {
  const source = readFileSync(file("sw.js"), "utf8");
  for (const asset of [
    "index.html",
    "styles.css",
    "docs.css",
    "app.js",
    "labs.js",
    "plugin-api.js",
    "plugins/gnome-sort.js",
    "embed.js",
    "embed.html",
    "favicon.svg",
    "manifest.webmanifest",
    "icon-192.png",
    "icon-512.png",
    "algorithms/index.html",
    "algorithms/es/index.html",
  ]) {
    assert.ok(source.includes(asset), `service worker is missing ${asset}`);
    assert.ok(existsSync(file(asset)), `missing app-shell asset: ${asset}`);
  }
  assert.match(source, /self\.skipWaiting\(\)/);
  assert.match(source, /request\.mode === "navigate"/);
  const { version } = JSON.parse(readFileSync(file("package.json"), "utf8"));
  assert.match(source, new RegExp(`algoviz-v${version.replaceAll(".", "\\.")}`));
});

test("index uses the offline SVG icon system and credits the author", () => {
  const html = readFileSync(file("index.html"), "utf8");
  const css = readFileSync(file("styles.css"), "utf8");
  assert.match(html, /data-icon="play"/);
  assert.match(css, /--icon-play:/);
  assert.match(css, /--icon-pause:/);
  assert.match(css, /\[data-icon="compass"\]/);
  assert.match(html, /Juan Marcos Bravo Medina/);
  assert.match(html, /https:\/\/linktr\.ee\/iam_jmarc/);
  assert.match(html, /rel="me noopener noreferrer"/);
  assert.doesNotMatch(html, /🔗|🏁|🧭|🏫|📚/u);
});

test("index.html connects the manifest, icons, extension registry and app scripts", () => {
  const html = readFileSync(file("index.html"), "utf8");
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="icon-192\.png"/);
  assert.match(html, /<script src="plugin-api\.js"><\/script>/);
  assert.match(html, /<script src="plugins\/gnome-sort\.js"><\/script>/);
  assert.match(html, /<script src="app\.js"><\/script>/);
  assert.match(html, /<script src="labs\.js"><\/script>/);
});

test("index.html wires the phase 2 labs and export tools", () => {
  const html = readFileSync(file("index.html"), "utf8");
  for (const id of [
    "btnGif",
    "btnRace",
    "raceDialog",
    "raceLanes",
    "btnLab",
    "labDialog",
    "labCanvas",
    "labResults",
    "btnCanvasLab",
    "canvasDialog",
    "largeCanvas",
    "btnChallenge",
    "challengeDialog",
    "challengeViz",
    "btnSound",
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html is missing #${id}`);
  }
});

test("index.html wires the phase 3 embeds, classroom and explore labs", () => {
  const html = readFileSync(file("index.html"), "utf8");
  for (const id of [
    "btnEmbed",
    "embedDialog",
    "embedCode",
    "btnClassroom",
    "classroomDialog",
    "classroomBanner",
    "btnExitClassroom",
    "btnExplore",
    "exploreDialog",
    "pathCanvas",
    "dpGrid",
    "bstCanvas",
    "docsLink",
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html is missing #${id}`);
  }
  assert.match(html, /href="algorithms\/index\.html"/);
});
