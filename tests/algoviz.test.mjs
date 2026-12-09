import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { dispatchDocument, getEl, loadApp } from "./dom-stub.mjs";

const APP_PATH = fileURLToPath(new URL("../app.js", import.meta.url));
const PLUGIN_API_PATH = fileURLToPath(new URL("../plugin-api.js", import.meta.url));
const GNOME_PLUGIN_PATH = fileURLToPath(new URL("../plugins/gnome-sort.js", import.meta.url));
const FR_LANGUAGE_PATH = fileURLToPath(new URL("./fixtures/fr-language.js", import.meta.url));

const PROBE = `;globalThis.__test = {
  ALGORITHMS,
  ALGORITHM_DEFS,
  ALGO_BY_ID,
  ALGO_BY_NAME,
  PATTERN_KEYS,
  I18N,
  generateArray,
  init,
  reset,
  rebuild,
  startEdit,
  applyEdit,
  endEdit,
  valueFromY,
  runBenchmark,
  seek,
  nextFrame,
  prevFrame,
  play,
  pause,
  nudgeBar,
  setLanguage,
  registerAlgorithm,
  buildShareUrl,
  buildEmbedUrl,
  buildEmbedSnippet,
  buildClassroomUrl,
  applyMode,
  prepareRace,
  computeBigO,
  createChallenge,
  encodeGif: encodeGifFromIndexed,
  toggleSound,
  t,
  get frames() { return frames; },
  get baseArray() { return baseArray.slice(); },
  get index() { return idx; },
  get counters() { return { ...counters }; },
  get total() { return frames.length; },
  get prefix() { return prefix; },
  get lastBenchmark() { return lastBenchmark; },
  get lastBenchmarkMeta() { return lastBenchmarkMeta; },
  get lang() { return state.lang; },
  get seed() { return state.seed; },
  get stateKey() { return state.stateKey; },
  get sound() { return state.sound; },
  get embed() { return state.embed; },
  get classroom() { return state.classroom ? { ...state.classroom } : null; },
  get languageCodes() { return LANGUAGE_CODES.slice(); },
  get bodyClasses() { return [...document.body.classList._set]; },
  get prefsRaw() { return localStorage.getItem(PREFS_KEY); },
  get documentLang() { return document.documentElement.lang; },
  get search() { return location.search; },
};`;

function freshApp(options = {}) {
  const app = loadApp(APP_PATH, PROBE, {
    ...options,
    prelude: [PLUGIN_API_PATH, GNOME_PLUGIN_PATH, ...(options.prelude || [])],
  }).__test;
  getEl("algo").value = "Bubble Sort";
  getEl("pattern").value = "random";
  getEl("size").value = "40";
  getEl("speed").value = "60";
  app.init();
  return app;
}

const byAsc = (a, b) => a - b;
const isSorted = (arr) => arr.every((v, i) => i === 0 || arr[i - 1] <= v);
const plainCounters = (c) => ({ compare: c.compare, swap: c.swap, write: c.write });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("every algorithm sorts, preserves the input and emits valid frames", () => {
  const app = freshApp();

  for (const [name, gen] of Object.entries(app.ALGORITHMS)) {
    const def = app.ALGO_BY_NAME[name];
    for (const n of [0, 1, 2, 3, 8, 31, 64]) {
      const input = Array.from({ length: n }, () => Math.floor(Math.random() * 95) + 5);
      const expected = [...input].sort(byAsc);

      let last = null;
      let frameCount = 0;

      for (const frame of gen(input)) {
        last = frame;
        frameCount += 1;

        assert.deepEqual(
          [...frame.arr].sort(byAsc),
          expected,
          `${name} (n=${n}): a frame is not a permutation of the input`,
        );

        for (const i of [...(frame.compare || []), ...(frame.swap || []), ...(frame.write || [])]) {
          assert.ok(
            Number.isInteger(i) && i >= 0 && i < n,
            `${name} (n=${n}): index ${i} is out of range`,
          );
        }
        if (frame.pivot !== null) {
          assert.ok(frame.pivot >= 0 && frame.pivot < n, `${name} (n=${n}): invalid pivot`);
        }

        assert.ok(
          frame.line === null ||
            (Number.isInteger(frame.line) && frame.line >= 0 && frame.line < def.pseudocode.length),
          `${name} (n=${n}): invalid pseudocode line ${frame.line}`,
        );
        assert.ok(
          frame.vars === null || (typeof frame.vars === "object" && !Array.isArray(frame.vars)),
          `${name} (n=${n}): invalid vars payload`,
        );
      }

      assert.ok(frameCount > 0, `${name} (n=${n}): emitted no frames`);
      assert.ok(isSorted(last.arr), `${name} (n=${n}): final frame is not sorted`);
    }
  }
});

test("data patterns are generated correctly and seeds are reproducible", () => {
  const app = freshApp();

  const reversed = app.generateArray(40, "reversed");
  assert.ok(reversed.every((v, i) => i === 0 || reversed[i - 1] >= v));

  const sorted = app.generateArray(40, "sorted");
  assert.ok(isSorted(sorted));

  const few = app.generateArray(80, "few");
  assert.ok(few.every((v) => [15, 35, 60, 85, 100].includes(v)));

  const first = app.generateArray(30, "random", "seed-42");
  const second = app.generateArray(30, "random", "seed-42");
  const other = app.generateArray(30, "random", "seed-43");
  assert.deepEqual(first, second);
  assert.notDeepEqual(first, other);
});

test("URL state restores a deterministic run and produces shareable links", () => {
  const app = freshApp({
    search: "?algo=quick&size=24&pattern=reversed&seed=test123&lang=en&step=7",
  });

  assert.equal(getEl("algo").value, "Quick Sort");
  assert.equal(getEl("size").value, "24");
  assert.equal(getEl("speed").value, "60");
  assert.equal(getEl("pattern").value, "reversed");
  assert.equal(app.lang, "en");
  assert.equal(app.baseArray.length, 24);
  assert.deepEqual(app.baseArray, app.generateArray(24, "reversed", "test123"));
  assert.equal(app.index, Math.min(7, app.total - 1));

  const url = app.buildShareUrl();
  assert.match(url, /algo=quick/);
  assert.match(url, /size=24/);
  assert.match(url, /pattern=reversed/);
  assert.match(url, /seed=test123/);
  assert.match(url, /lang=en/);
  assert.match(url, /step=/);
  assert.doesNotMatch(url, /values=/);
});

test("manual edits survive a shared URL exactly", () => {
  const values = [12, 90, 44, 7, 65, 31, 88, 19, 53, 100, 5, 72, 26, 61, 38, 84, 14, 49, 95, 23];
  const app = freshApp({
    search: `?algo=insertion&size=20&pattern=random&seed=edited&lang=en&step=3&values=${values.join(".")}`,
  });

  assert.equal(getEl("size").value, "20");
  assert.deepEqual([...app.baseArray], values);
  assert.equal(app.index, 3);
  assert.match(app.buildShareUrl(), /values=12\.90\.44/);

  // A reset clears the manual edits from the URL.
  app.reset();
  assert.doesNotMatch(app.buildShareUrl(), /values=/);
});

test("preferences persist and restore language, algorithm and code panel", () => {
  const app = freshApp({
    prefs: {
      lang: "es",
      algo: "merge",
      size: 32,
      speed: 70,
      pattern: "few",
      seed: "prefseed",
      showCode: false,
    },
  });

  assert.equal(app.lang, "es");
  assert.equal(getEl("algo").value, "Merge Sort");
  assert.equal(getEl("size").value, "32");
  assert.equal(getEl("speed").value, "70");
  assert.equal(getEl("pattern").value, "few");
  assert.equal(app.seed, "prefseed");
  assert.equal(getEl("codePanel").hidden, true);
  assert.equal(app.baseArray.length, 32);

  const saved = JSON.parse(app.prefsRaw);
  assert.equal(saved.lang, "es");
  assert.equal(saved.algo, "merge");
  assert.equal(saved.showCode, false);
  assert.equal(saved.seed, "prefseed");
});

test("language toggle updates UI strings and re-renders the benchmark", () => {
  const app = freshApp({ lang: "en-US" });
  assert.deepEqual(Object.keys(app.I18N.en).sort(), Object.keys(app.I18N.es).sort());
  assert.notEqual(app.t("hint"), "hint");
  assert.equal(app.lang, "en");
  assert.equal(app.documentLang, "en");
  assert.equal(getEl("statState").textContent, "ready");
  assert.equal(getEl("btnPlay").textContent, "▶ Play");

  getEl("pattern").value = "sorted";
  app.reset();
  app.runBenchmark();
  assert.match(getEl("benchResults").innerHTML, /Already sorted/);

  app.setLanguage("es");
  assert.equal(app.lang, "es");
  assert.equal(app.documentLang, "es");
  assert.equal(getEl("statState").textContent, "listo");
  assert.equal(getEl("btnPlay").textContent, "▶ Reproducir");
  assert.equal(getEl("btnLang").textContent, "EN");
  assert.equal(getEl("btnLang")._attributes["aria-label"], "Cambiar idioma (English)");
  assert.equal(getEl("viz").children[0]._attributes["aria-label"], "Barra 1");
  assert.match(getEl("benchResults").innerHTML, /Ya ordenados/);

  app.setLanguage("en");
  assert.equal(getEl("btnLang").textContent, "ES");
  assert.equal(getEl("btnLang")._attributes["aria-label"], "Switch language (Español)");
});

test("plugin API registers separate algorithm files and community language packs", () => {
  const app = freshApp({ lang: "fr-FR", prelude: [FR_LANGUAGE_PATH] });
  const gnome = app.ALGO_BY_ID.gnome;
  assert.ok(gnome, "the bundled gnome plugin was not registered");
  assert.equal(gnome.plugin, true);
  assert.match(gnome.complexity, /O\(/);
  assert.ok([...getEl("algo").children].some((option) => option.value === "Gnome Sort"));

  assert.ok(app.languageCodes.includes("fr"));
  assert.equal(app.lang, "fr");
  assert.equal(app.t("play"), "▶ Lire");
  assert.equal(app.documentLang, "fr");
  app.setLanguage("en");
  assert.equal(app.t("play"), "▶ Play");
});

test("runtime algorithm registration updates every algorithm picker", () => {
  const app = freshApp();
  function* runtimeSort(input) {
    const arr = input.slice();
    yield {
      arr: arr.slice(),
      compare: null,
      swap: null,
      write: null,
      pivot: null,
      sorted: arr.map((_, index) => index),
      line: 0,
      vars: null,
    };
  }
  app.registerAlgorithm({
    id: "runtime",
    name: "Runtime Sort",
    complexity: "O(n)",
    pseudocode: ["return a"],
    gen: runtimeSort,
  });
  assert.ok(app.ALGO_BY_ID.runtime);
  for (const id of ["algo", "canvasAlgo", "classroomAlgo"]) {
    assert.ok(
      [...getEl(id).children].some((option) => option.value === "Runtime Sort"),
      `#${id} did not receive the runtime algorithm`,
    );
  }
});

test("embed and classroom links preserve the current experiment", () => {
  const app = freshApp();
  getEl("algo").value = "Merge Sort";
  getEl("size").value = "32";
  getEl("pattern").value = "few";
  app.reset();

  const embed = new URL(app.buildEmbedUrl());
  assert.equal(embed.searchParams.get("embed"), "1");
  assert.equal(embed.searchParams.get("algo"), "merge");
  assert.equal(embed.searchParams.get("size"), "32");
  assert.equal(embed.searchParams.get("pattern"), "few");
  const snippet = app.buildEmbedSnippet();
  assert.match(snippet, /<iframe/);
  assert.match(snippet, /<algoviz-embed/);
  assert.match(snippet, /embed\.js/);

  const classroom = new URL(
    app.buildClassroomUrl({
      title: "Week 1 · Merge",
      algoId: "quick",
      size: 40,
      pattern: "reversed",
      seed: "class123",
      speed: 70,
    }),
  );
  assert.equal(classroom.searchParams.get("classroom"), "1");
  assert.equal(classroom.searchParams.get("preset"), "Week 1 · Merge");
  assert.equal(classroom.searchParams.get("algo"), "quick");
  assert.equal(classroom.searchParams.get("size"), "40");
  assert.equal(classroom.searchParams.get("pattern"), "reversed");
  assert.equal(classroom.searchParams.get("seed"), "class123");
});

test("classroom and embed URL modes apply their focus layouts", () => {
  const classroomApp = freshApp({
    search: "?classroom=1&preset=Week%201&algo=merge&size=32&pattern=few&seed=class123&lang=es",
  });
  assert.equal(classroomApp.classroom.title, "Week 1");
  assert.ok(classroomApp.bodyClasses.includes("classroom-mode"));
  assert.equal(getEl("algo").value, "Merge Sort");
  assert.equal(getEl("algo").disabled, true);
  assert.equal(getEl("size").disabled, true);
  assert.match(classroomApp.buildShareUrl(), /classroom=1/);
  assert.match(classroomApp.buildShareUrl(), /preset=Week(\+|%20)1/);

  const embedApp = freshApp({ search: "?embed=1&algo=quick&size=32&seed=embed123" });
  assert.equal(embedApp.embed, true);
  assert.ok(embedApp.bodyClasses.includes("embed-mode"));
  assert.equal(getEl("embedOpen").hidden, false);
  assert.match(embedApp.buildShareUrl(), /embed=1/);
});

test("pseudocode and variable inspector follow the active frame", () => {
  const app = freshApp();
  assert.ok(getEl("pseudocode").children.length > 0, "pseudocode was not rendered");

  const frameIndex = app.frames.findIndex((frame) => frame.vars && frame.line !== null);
  assert.ok(frameIndex > 0, "no frame with vars/line metadata");
  app.seek(frameIndex);

  const active = getEl("pseudocode").children.filter((li) => li.classList.contains("active"));
  assert.equal(active.length, 1, "exactly one pseudocode line should be active");
  assert.equal(active[0].dataset.line, String(app.frames[frameIndex].line));
  assert.ok(getEl("vars").children.length > 0, "variables were not rendered");

  app.seek(0);
  const emptyVars = getEl("vars").children;
  assert.equal(emptyVars.length, 2);
  assert.equal(emptyVars[0].tagName, "DT");
  assert.equal(emptyVars[1].tagName, "DD");
  assert.equal(emptyVars[1].textContent, "No active variables");
});

test("bars expose slider semantics and support keyboard nudging", async () => {
  const app = freshApp();
  const bar = getEl("viz").children[0];
  assert.equal(bar._attributes.role, "slider");
  assert.equal(bar._attributes["aria-orientation"], "vertical");
  assert.equal(bar._attributes["aria-label"], "Bar 1");
  assert.equal(bar._attributes["aria-valuemin"], "5");
  assert.equal(bar._attributes["aria-valuemax"], "100");
  assert.equal(bar._attributes["aria-valuenow"], String(app.baseArray[0]));
  assert.equal(bar._attributes["aria-valuetext"], `Value ${app.baseArray[0]}`);
  assert.equal(bar.tabIndex, 0);

  const before = app.baseArray[0];
  const delta = before < 100 ? 5 : -5;
  getEl("viz").dispatch("keydown", {
    target: bar,
    code: delta > 0 ? "ArrowUp" : "ArrowDown",
    shiftKey: true,
  });
  await wait(260);

  assert.equal(app.baseArray[0], Math.min(100, Math.max(5, before + delta)));
  assert.equal(app.frames[0].arr[0], app.baseArray[0]);
  assert.equal(bar._attributes["aria-valuenow"], String(app.baseArray[0]));
  assert.equal(bar._attributes["aria-valuetext"], `Value ${app.baseArray[0]}`);
});

test("dragging edits exactly one bar and rebuilds the run", () => {
  const app = freshApp();
  app.reset();

  const before = app.baseArray;
  app.startEdit(0);
  assert.equal(app.index, 0, "editing should rewind to the initial frame");
  app.applyEdit(0); // top of the chart -> maximum value
  app.endEdit();

  assert.equal(app.baseArray[0], 100);
  assert.equal(app.frames[0].arr[0], 100);
  assert.deepEqual(app.baseArray.slice(1), before.slice(1));

  app.startEdit(2);
  app.applyEdit(100); // bottom -> minimum value
  app.endEdit();
  assert.equal(app.baseArray[2], 5);
});

test("timeline is reversible and counters stay consistent", () => {
  const app = freshApp();
  app.reset();

  const total = app.total;
  assert.ok(total > 2, "expected several frames");

  app.seek(total - 1);
  assert.equal(app.index, total - 1);
  assert.deepEqual(plainCounters(app.counters), plainCounters(app.prefix[total]));
  assert.ok(isSorted(app.frames[total - 1].arr));

  app.prevFrame();
  assert.equal(app.index, total - 2);
  assert.deepEqual(plainCounters(app.counters), plainCounters(app.prefix[total - 1]));

  app.seek(0);
  assert.deepEqual(plainCounters(app.counters), { compare: 0, swap: 0, write: 0 });
  assert.deepEqual([...app.frames[0].arr], [...app.baseArray]);

  app.seek(-10);
  assert.equal(app.index, 0);
  app.seek(10_000);
  assert.equal(app.index, total - 1);
});

test("benchmark uses the current data and keeps bars within 100%", () => {
  const app = freshApp();
  getEl("pattern").value = "sorted";
  getEl("size").value = "40";
  app.reset();
  app.runBenchmark();

  const html = getEl("benchResults").innerHTML;
  for (const name of Object.keys(app.ALGORITHMS)) {
    assert.ok(html.includes(name), `benchmark is missing ${name}`);
  }

  const bubble = app.lastBenchmark.find((r) => r.name === "Bubble Sort");
  assert.ok(bubble, "missing Bubble Sort result");
  assert.equal(bubble.swap, 0, "sorted input should require no swaps in bubble sort");

  const widths = [...html.matchAll(/width:\s*([\d.]+)%/g)].map((m) => Number(m[1]));
  assert.ok(widths.length > 0, "benchmark did not render any bars");
  assert.ok(
    widths.every((w) => w <= 100 + 1e-9),
    `benchmark bar overflow: ${widths.join(", ")}`,
  );
  assert.match(html, /class="best"/);
  assert.match(html, /Already sorted/);
});

test("changing the size slider regenerates the array", async () => {
  const app = freshApp();
  app.reset();

  getEl("size").value = "80";
  getEl("size").dispatch("input");
  await wait(250);
  assert.equal(app.frames[0].arr.length, 80);

  getEl("size").value = "40";
  getEl("size").dispatch("input");
  await wait(250);
  assert.equal(app.frames[0].arr.length, 40);
});

test("changing the algorithm keeps the same input data", () => {
  const app = freshApp();
  app.reset();
  const array = app.baseArray;

  getEl("algo").value = "Heap Sort";
  getEl("algo").dispatch("change");

  assert.deepEqual([...app.baseArray], [...array]);
  assert.equal(getEl("codeAlgo").textContent, "Heap Sort");
  assert.ok(app.frames[app.total - 1].arr.every((v, i, a) => i === 0 || a[i - 1] <= v));
});

test("play and pause update the state", async () => {
  const app = freshApp();
  app.seek(0);
  app.play();
  assert.equal(getEl("statState").textContent, "running…");
  await wait(40);
  app.pause();
  assert.equal(getEl("statState").textContent, "paused");
  assert.ok(app.index >= 0);

  // Pressing play at the last frame replays the same array, not a new one.
  const array = app.baseArray;
  app.seek(app.total - 1);
  app.play();
  assert.equal(app.index, 0);
  assert.deepEqual([...app.baseArray], [...array]);
  app.pause();
});

test("keyboard shortcuts step through frames", () => {
  const app = freshApp();
  app.reset();
  app.seek(0);

  dispatchDocument("keydown", { code: "ArrowRight", target: { tagName: "BODY" } });
  assert.equal(app.index, 1);

  dispatchDocument("keydown", { code: "ArrowLeft", target: { tagName: "BODY" } });
  assert.equal(app.index, 0);

  dispatchDocument("keydown", { code: "End", target: { tagName: "BODY" } });
  assert.equal(app.index, app.total - 1);

  dispatchDocument("keydown", { code: "Home", target: { tagName: "BODY" } });
  assert.equal(app.index, 0);

  // Shortcuts must not fire while typing in a control.
  dispatchDocument("keydown", { code: "ArrowRight", target: { tagName: "INPUT" } });
  assert.equal(app.index, 0);

  // Shortcuts must not fire while a bar is focused (bars handle their own keys).
  dispatchDocument("keydown", {
    code: "ArrowRight",
    target: { tagName: "DIV", closest: () => ({}) },
  });
  assert.equal(app.index, 0);
});

test("racing mode prepares one fair lane per algorithm with sorted final frames", () => {
  const app = freshApp();
  const race = app.prepareRace(app.baseArray);

  assert.equal(race.lanes.length, app.ALGORITHM_DEFS.length);
  assert.ok(race.opStep >= 1);
  assert.deepEqual(
    [...race.lanes.map((lane) => lane.id)].sort(),
    [...app.ALGORITHM_DEFS.map((definition) => definition.id)].sort(),
  );

  for (const lane of race.lanes) {
    assert.ok(lane.total > 0, `${lane.name} produced no frames`);
    assert.ok(lane.final, `${lane.name} has no final frame`);
    assert.ok(isSorted(lane.final.arr), `${lane.name} did not finish sorted`);
    assert.equal(lane.ops, lane.compare + lane.swap + lane.write);
  }
});

test("Big-O Lab fits empirical growth and computes timing confidence intervals", () => {
  const app = freshApp();
  const lab = app.computeBigO([16, 32, 64], "random", "ops");

  assert.deepEqual([...lab.sizes], [16, 32, 64]);
  assert.equal(lab.results.length, app.ALGORITHM_DEFS.length);
  for (const result of lab.results) {
    assert.equal(result.points.length, 3);
    assert.ok(Number.isFinite(result.fit.exponent));
    assert.ok(result.fit.r2 >= 0 && result.fit.r2 <= 1);
    assert.match(result.theory, /^O\(/);
  }
  const bubble = lab.results.find((result) => result.id === "bubble");
  const merge = lab.results.find((result) => result.id === "merge");
  assert.ok(bubble.fit.exponent > 1.5, `unexpected bubble exponent ${bubble.fit.exponent}`);
  assert.ok(merge.fit.exponent > 0.5, `unexpected merge exponent ${merge.fit.exponent}`);

  const timed = app.computeBigO([16, 32], "random", "time");
  for (const result of timed.results) {
    for (const point of result.points) {
      assert.ok(point.time > 0);
      assert.ok(point.ci >= 0);
    }
  }
});

test("challenge mode is seeded and reproducible", () => {
  const app = freshApp();
  const first = app.createChallenge({
    algoId: "quick",
    seed: "challenge1",
    size: 24,
    pattern: "reversed",
  });
  assert.equal(first.def.id, "quick");
  assert.equal(first.size, 24);
  assert.equal(first.array.length, 24);
  assert.equal(first.frames[0].arr.length, 24);
  assert.ok(isSorted(first.frames[first.frames.length - 1].arr));

  const a = app.createChallenge({ seed: "same-seed" });
  const b = app.createChallenge({ seed: "same-seed" });
  assert.equal(a.def.id, b.def.id);
  assert.deepEqual([...a.array], [...b.array]);
});

test("GIF encoder writes a valid GIF89a container", () => {
  const app = freshApp();
  const first = new Uint8Array([0, 1, 1, 0]);
  const second = new Uint8Array([1, 1, 0, 0]);
  const bytes = app.encodeGif([first, second], 2, 2, 10);

  assert.equal(String.fromCharCode(...bytes.slice(0, 6)), "GIF89a");
  assert.equal(bytes[bytes.length - 1], 0x3b);
  assert.ok(bytes.length > 80);
});

test("sound toggle updates state, button semantics and preferences", () => {
  const app = freshApp();
  assert.equal(app.sound, false);
  app.toggleSound();
  assert.equal(app.sound, true);
  assert.equal(getEl("btnSound")._attributes["aria-pressed"], "true");
  assert.match(getEl("btnSound").textContent, /Sound/);
  assert.equal(JSON.parse(app.prefsRaw).sound, true);

  app.toggleSound();
  assert.equal(app.sound, false);
  assert.equal(getEl("btnSound")._attributes["aria-pressed"], "false");
  assert.equal(JSON.parse(app.prefsRaw).sound, false);

  const restored = freshApp({ prefs: { sound: true } });
  assert.equal(restored.sound, true);
  assert.equal(getEl("btnSound")._attributes["aria-pressed"], "true");
  assert.match(getEl("btnSound").textContent, /Sound/);
});
