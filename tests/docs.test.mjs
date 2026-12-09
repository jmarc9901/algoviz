import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { algorithms } from "../scripts/docs-data.mjs";

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

test("documentation pages are generated in English and Spanish with SEO metadata", () => {
  assert.ok(existsSync(file("algorithms/index.html")));
  assert.ok(existsSync(file("algorithms/es/index.html")));

  for (const algorithm of algorithms) {
    for (const lang of ["en", "es"]) {
      const path =
        lang === "es" ? `algorithms/es/${algorithm.id}.html` : `algorithms/${algorithm.id}.html`;
      assert.ok(existsSync(file(path)), `missing documentation page: ${path}`);
      const html = readFileSync(file(path), "utf8");
      assert.match(html, new RegExp(`<html lang="${lang}"`));
      assert.match(html, new RegExp(`<h1>${algorithm.name}</h1>`));
      assert.match(html, /rel="canonical"/);
      assert.match(html, /hreflang="en"/);
      assert.match(html, /hreflang="es"/);
      assert.match(html, /application\/ld\+json/);
      assert.match(html, /docs\.css/);
      assert.match(html, new RegExp(`algo=${algorithm.id}`));
      assert.match(html, new RegExp(`lang=${lang}`));
    }
  }
});

test("documentation index, sitemap and robots.txt expose every algorithm", () => {
  const index = readFileSync(file("algorithms/index.html"), "utf8");
  const spanishIndex = readFileSync(file("algorithms/es/index.html"), "utf8");
  const sitemap = readFileSync(file("sitemap.xml"), "utf8");
  const robots = readFileSync(file("robots.txt"), "utf8");
  for (const algorithm of algorithms) {
    assert.match(index, new RegExp(`href="${algorithm.id}\\.html"`));
    assert.match(spanishIndex, new RegExp(`href="${algorithm.id}\\.html"`));
    assert.match(sitemap, new RegExp(`/algorithms/${algorithm.id}\\.html`));
    assert.match(sitemap, new RegExp(`/algorithms/es/${algorithm.id}\\.html`));
  }
  assert.match(sitemap, /\/embed\.html/);
  assert.match(robots, /Sitemap: https:\/\/jmarc9901\.github\.io\/algoviz\/sitemap\.xml/);
  const article = readFileSync("algorithms/bubble.html", "utf8");
  assert.match(article, /Juan Marcos Bravo Medina/);
  assert.match(article, /https:\/\/linktr\.ee\/iam_jmarc/);
  assert.match(article, /data-icon="bolt"/);
  assert.match(article, /rel="me noopener noreferrer"/);
});
