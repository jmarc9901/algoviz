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
    "app.js",
    "favicon.svg",
    "manifest.webmanifest",
    "icon-192.png",
    "icon-512.png",
  ]) {
    assert.ok(source.includes(asset), `service worker is missing ${asset}`);
    assert.ok(existsSync(file(asset)), `missing app-shell asset: ${asset}`);
  }
  assert.match(source, /self\.skipWaiting\(\)/);
  assert.match(source, /request\.mode === "navigate"/);
  const { version } = JSON.parse(readFileSync(file("package.json"), "utf8"));
  assert.match(source, new RegExp(`algoviz-v${version.replaceAll(".", "\\.")}`));
});

test("index.html connects the manifest, icons and app script", () => {
  const html = readFileSync(file("index.html"), "utf8");
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="icon-192\.png"/);
  assert.match(html, /<script src="app\.js"><\/script>/);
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
