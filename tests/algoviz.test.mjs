import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { dispatchDocument, getEl, loadApp } from "./dom-stub.mjs";

const APP_PATH = fileURLToPath(new URL("../app.js", import.meta.url));

const PROBE = `;globalThis.__test = {
  ALGORITHMS,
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
  get frames() { return frames; },
  get baseArray() { return baseArray.slice(); },
  get index() { return idx; },
  get counters() { return { ...counters }; },
  get total() { return frames.length; },
  get prefix() { return prefix; },
  get lastBenchmark() { return lastBenchmark; },
};`;

function freshApp() {
  const app = loadApp(APP_PATH, PROBE).__test;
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

test("every algorithm sorts, preserves the input and emits valid frames", () => {
  const app = freshApp();

  for (const [name, gen] of Object.entries(app.ALGORITHMS)) {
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
      }

      assert.ok(frameCount > 0, `${name} (n=${n}): emitted no frames`);
      assert.ok(isSorted(last.arr), `${name} (n=${n}): final frame is not sorted`);
    }
  }
});

test("data patterns are generated correctly", () => {
  const app = freshApp();

  const reversed = app.generateArray(40, "reversed");
  assert.ok(reversed.every((v, i) => i === 0 || reversed[i - 1] >= v));

  const sorted = app.generateArray(40, "sorted");
  assert.ok(isSorted(sorted));

  const few = app.generateArray(80, "few");
  assert.ok(few.every((v) => [15, 35, 60, 85, 100].includes(v)));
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
  assert.match(html, /Ya ordenados/);
});

test("changing the size slider regenerates the array", async () => {
  const app = freshApp();
  app.reset();

  getEl("size").value = "80";
  getEl("size").dispatch("input");
  await new Promise((resolve) => setTimeout(resolve, 250));
  assert.equal(app.frames[0].arr.length, 80);

  getEl("size").value = "40";
  getEl("size").dispatch("input");
  await new Promise((resolve) => setTimeout(resolve, 250));
  assert.equal(app.frames[0].arr.length, 40);
});

test("play and pause update the state", async () => {
  const app = freshApp();
  app.seek(0);
  app.play();
  assert.equal(getEl("statState").textContent, "ejecutando…");
  await new Promise((resolve) => setTimeout(resolve, 40));
  app.pause();
  assert.equal(getEl("statState").textContent, "pausado");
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
});
