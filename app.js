"use strict";

/* ==========================================================================
   AlgoViz — sorting algorithm visualization engine
   --------------------------------------------------------------------------
   Each algorithm is a generator that receives a COPY of the array and yields
   "frames": snapshots of the array plus the indices being compared, swapped,
   written, used as a pivot or already sorted. The animator only renders
   frames; counters are derived from the frame type, so visualization and
   benchmark share exactly the same code.

   Interaction:
   - Changing size / pattern / algorithm regenerates the array instantly.
   - Dragging a bar edits its value and rebuilds the run on pointer release.
   - The timeline can scrub forward and backward because every frame is
     precomputed and counters are stored as a prefix table.
   ========================================================================== */

/* --------------------------- Frame generators ---------------------------- */

function makeFrame(arr, opts = {}) {
  return {
    arr: arr.slice(),
    compare: opts.compare || null,
    swap: opts.swap || null,
    write: opts.write || null,
    pivot: opts.pivot !== undefined ? opts.pivot : null,
    sorted: opts.sorted ? opts.sorted.slice() : [],
  };
}

const allIdx = (n) => Array.from({ length: n }, (_, i) => i);

function* bubbleSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield makeFrame(arr, { compare: [j, j + 1] });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        yield makeFrame(arr, { swap: [j, j + 1] });
        swapped = true;
      }
    }
    if (!swapped) break; // already sorted
  }
  yield makeFrame(arr, { sorted: allIdx(n) });
}

function* selectionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  const sorted = [];
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      yield makeFrame(arr, { compare: [j, min] });
      if (arr[j] < arr[min]) min = j;
    }
    if (min !== i) {
      [arr[i], arr[min]] = [arr[min], arr[i]];
      yield makeFrame(arr, { swap: [i, min] });
    }
    sorted.push(i);
    yield makeFrame(arr, { sorted });
  }
  yield makeFrame(arr, { sorted: allIdx(n) });
}

function* insertionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  // Adjacent-swap variant: every intermediate frame stays a valid
  // permutation, so the bars never show duplicated or missing values.
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0 && arr[j - 1] > arr[j]) {
      yield makeFrame(arr, { compare: [j - 1, j] });
      [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
      yield makeFrame(arr, { swap: [j - 1, j] });
      j--;
    }
    yield makeFrame(arr, { sorted: allIdx(i + 1) });
  }
  yield makeFrame(arr, { sorted: allIdx(n) });
}

function* mergeSort(input) {
  const arr = input.slice();
  const aux = new Array(arr.length);
  yield* mergeRec(arr, aux, 0, arr.length - 1);
  yield makeFrame(arr, { sorted: allIdx(arr.length) });
}

function* mergeRec(arr, aux, lo, hi) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  yield* mergeRec(arr, aux, lo, mid);
  yield* mergeRec(arr, aux, mid + 1, hi);

  // Copy the current (already sorted) halves into the auxiliary buffer.
  for (let k = lo; k <= hi; k++) aux[k] = arr[k];

  // Merge into a temporary block first. Committing the whole block at once
  // keeps every visible frame a valid permutation (no duplicated bars while
  // one half is being overwritten) and lets comparisons highlight the real
  // source positions in `arr`.
  const merged = new Array(hi - lo + 1);
  let i = lo;
  let j = mid + 1;
  let t = 0;
  while (i <= mid && j <= hi) {
    yield makeFrame(arr, { compare: [i, j] });
    if (aux[j] < aux[i]) merged[t++] = aux[j++];
    else merged[t++] = aux[i++];
  }
  while (i <= mid) merged[t++] = aux[i++];
  while (j <= hi) merged[t++] = aux[j++];

  for (let k = 0; k < merged.length; k++) arr[lo + k] = merged[k];
  const range = Array.from({ length: merged.length }, (_, k) => lo + k);
  yield makeFrame(arr, { write: range });
}

function* quickSort(input) {
  const arr = input.slice();
  yield* quickRec(arr, 0, arr.length - 1);
  yield makeFrame(arr, { sorted: allIdx(arr.length) });
}

function* quickRec(arr, lo, hi) {
  if (lo >= hi) return;
  const pivotVal = arr[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    yield makeFrame(arr, { compare: [j, hi], pivot: hi });
    if (arr[j] < pivotVal) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      yield makeFrame(arr, { swap: [i, j], pivot: hi });
      i++;
    }
  }
  [arr[i], arr[hi]] = [arr[hi], arr[i]];
  yield makeFrame(arr, { swap: [i, hi], pivot: i });
  yield* quickRec(arr, lo, i - 1);
  yield* quickRec(arr, i + 1, hi);
}

function* heapSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* siftDown(arr, i, n);
  const sorted = [];
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    yield makeFrame(arr, { swap: [0, end] });
    sorted.push(end);
    yield makeFrame(arr, { sorted });
    yield* siftDown(arr, 0, end);
  }
  yield makeFrame(arr, { sorted: allIdx(n) });
}

function* siftDown(arr, i, size) {
  while (true) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < size) {
      yield makeFrame(arr, { compare: [l, largest] });
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < size) {
      yield makeFrame(arr, { compare: [r, largest] });
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest === i) break;
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    yield makeFrame(arr, { swap: [i, largest] });
    i = largest;
  }
}

const ALGORITHMS = {
  "Bubble Sort": bubbleSort,
  "Selection Sort": selectionSort,
  "Insertion Sort": insertionSort,
  "Merge Sort": mergeSort,
  "Quick Sort": quickSort,
  "Heap Sort": heapSort,
};

/* --------------------------- Data generation ----------------------------- */

function generateArray(size, pattern) {
  const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
  const byAsc = (a, b) => a - b;
  switch (pattern) {
    case "nearly": {
      arr.sort(byAsc);
      const swaps = Math.max(1, Math.floor(size / 12));
      for (let k = 0; k < swaps; k++) {
        const a = Math.floor(Math.random() * size);
        const b = Math.floor(Math.random() * size);
        [arr[a], arr[b]] = [arr[b], arr[a]];
      }
      break;
    }
    case "reversed":
      arr.sort((a, b) => b - a);
      break;
    case "few": {
      const vals = [15, 35, 60, 85, 100];
      for (let i = 0; i < size; i++) arr[i] = vals[Math.floor(Math.random() * vals.length)];
      break;
    }
    case "sorted":
      arr.sort(byAsc);
      break;
    default: // random
      break;
  }
  return arr;
}

const PATTERN_LABELS = {
  random: "Aleatorios",
  nearly: "Casi ordenados",
  reversed: "Invertidos",
  few: "Pocos valores",
  sorted: "Ya ordenados",
};

/* ------------------------------- Animation ------------------------------- */

const $ = (id) => document.getElementById(id);

const vizEl = $("viz");
const sizeSlider = $("size");
const speedSlider = $("speed");
const algoSelect = $("algo");
const patternSelect = $("pattern");
const timeline = $("timeline");

let frames = [];
let prefix = []; // prefix[i] = counters after consuming frames[0..i-1]
let idx = 0;
let timer = null;
let counters = { compare: 0, swap: 0, write: 0 };
let baseArray = [];
let baseEdited = false;
let editing = null; // { index } while a bar is being dragged
let bars = []; // cached DOM bars, updated in place
let lastBenchmark = [];

function delayMs() {
  // slider 0..100 -> 200ms..2ms (higher value = faster)
  const v = Number(speedSlider.value);
  return Math.round(200 - (v / 100) * 198);
}

function setState(text) {
  $("statState").textContent = text;
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  const btn = $("btnPlay");
  btn.textContent = "▶ Reproducir";
  btn.classList.remove("primary");
  $("btnStep").disabled = false;
  $("btnBack").disabled = false;
}

function clearViz() {
  if (typeof vizEl.replaceChildren === "function") vizEl.replaceChildren();
  else vizEl.innerHTML = "";
}

function ensureBars(n) {
  if (bars.length === n) return;
  clearViz();
  bars = [];
  for (let i = 0; i < n; i++) {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.dataset.index = String(i);
    vizEl.appendChild(bar);
    bars.push(bar);
  }
}

function render(frame) {
  if (!frame) return;
  const n = frame.arr.length;
  const max = Math.max(...frame.arr, 1);
  const comparing = new Set(frame.compare || []);
  const swapping = new Set(frame.swap || []);
  const writing = new Set(frame.write || []);
  const pivot = frame.pivot;
  const sorted = new Set(frame.sorted);

  ensureBars(n);

  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const height = `${(frame.arr[i] / max) * 100}%`;
    if (bar.style.height !== height) bar.style.height = height;

    let className = "bar";
    if (sorted.has(i)) className += " sorted";
    else if (swapping.has(i)) className += " swap";
    else if (writing.has(i)) className += " write";
    else if (i === pivot) className += " pivot";
    else if (comparing.has(i)) className += " compare";
    if (bar.className !== className) bar.className = className;
  }

  updateStats();
}

function updateStats() {
  $("statCmp").textContent = counters.compare;
  $("statSwap").textContent = counters.swap;
  $("statWrite").textContent = counters.write;

  const total = frames.length;
  const stepText = total ? `${Math.min(idx + 1, total)} / ${total}` : "0 / 0";
  $("statStep").textContent = stepText;

  if (timeline) {
    timeline.max = String(Math.max(0, total - 1));
    timeline.value = String(idx);
    timeline.setAttribute("aria-valuetext", stepText);
  }
  const timelineVal = $("timelineVal");
  if (timelineVal) timelineVal.textContent = stepText;
}

function buildPrefix() {
  prefix = new Array(frames.length + 1);
  let compare = 0;
  let swap = 0;
  let write = 0;
  prefix[0] = { compare, swap, write };
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    if (frame.compare) compare++;
    if (frame.swap) swap++;
    if (frame.write) write += frame.write.length;
    prefix[i + 1] = { compare, swap, write };
  }
}

function seek(target) {
  if (!frames.length) return;
  const k = Math.max(0, Math.min(target, frames.length - 1));
  idx = k;
  counters = { ...prefix[k + 1] };
  render(frames[k]);
  if (k === frames.length - 1) setState("✓ ordenado");
  else if (k === 0) setState("listo");
  else setState("pausado");
}

function nextFrame() {
  if (!frames.length) return;
  if (idx >= frames.length - 1) {
    stop();
    setState("✓ ordenado");
    return;
  }
  seek(idx + 1);
  setState(idx >= frames.length - 1 ? "✓ ordenado" : "ejecutando…");
  if (idx >= frames.length - 1) stop();
}

function prevFrame() {
  if (!frames.length) return;
  stop();
  seek(idx - 1);
}

function rebuild() {
  stop();
  const gen = ALGORITHMS[algoSelect.value];
  const generated = [...gen(baseArray.slice())];
  // The first frame is the untouched input, so scrubbing to 0 shows the
  // starting state with zero operations counted.
  frames = [makeFrame(baseArray), ...generated];
  buildPrefix();
  idx = 0;
  counters = { compare: 0, swap: 0, write: 0 };
  setState("listo");
  render(frames[0]);
  $("benchResults").innerHTML = "";
}

function reset() {
  stop();
  baseArray = generateArray(Number(sizeSlider.value), patternSelect.value);
  baseEdited = false;
  rebuild();
}

function play() {
  if (timer) {
    pause();
    return;
  }
  if (!frames.length) return;
  if (idx >= frames.length - 1) seek(0);

  const btn = $("btnPlay");
  btn.textContent = "⏸ Pausar";
  btn.classList.add("primary");
  $("btnStep").disabled = true;
  setState("ejecutando…");
  timer = setInterval(nextFrame, delayMs());
}

function restartTimer() {
  if (!timer) return;
  clearInterval(timer);
  timer = setInterval(nextFrame, delayMs());
}

function pause() {
  if (!timer) return;
  stop();
  setState("pausado");
}

/* -------------------- Manual bar editing (drag) -------------------------- */

const MIN_VAL = 5;
const MAX_VAL = 100;

function valueFromY(y) {
  const rect = vizEl.getBoundingClientRect();
  const ratio = 1 - (y - rect.top) / rect.height; // 0 bottom -> 1 top
  const v = MIN_VAL + Math.max(0, Math.min(1, ratio)) * (MAX_VAL - MIN_VAL);
  return Math.round(v);
}

function startEdit(index) {
  if (!frames.length) return;
  if (!Number.isInteger(index) || index < 0 || index >= baseArray.length) return;
  stop();
  seek(0); // editing always starts from the untouched input
  editing = { index };
  vizEl.classList.add("editing");
  setState("editando…");
}

function applyEdit(y) {
  if (!editing) return;
  const value = valueFromY(y);
  if (baseArray[editing.index] === value) return;
  baseArray[editing.index] = value;
  baseEdited = true;

  // Update bar heights in place. Frames are only rebuilt on pointer release,
  // so dragging stays smooth even with hundreds of elements.
  const max = Math.max(...baseArray, 1);
  for (let i = 0; i < bars.length; i++) {
    bars[i].style.height = `${(baseArray[i] / max) * 100}%`;
  }
  if (bars[editing.index]) bars[editing.index].className = "bar write";
}

function endEdit() {
  if (!editing) return;
  editing = null;
  vizEl.classList.remove("editing");
  rebuild();
}

vizEl.addEventListener("pointerdown", (e) => {
  const bar = e.target.closest(".bar");
  if (!bar) return;
  startEdit(Number(bar.dataset.index));
  if (typeof vizEl.setPointerCapture === "function") {
    try {
      vizEl.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events may not have an active pointer */
    }
  }
  applyEdit(e.clientY);
  e.preventDefault();
});
vizEl.addEventListener("pointermove", (e) => {
  if (editing) applyEdit(e.clientY);
});
vizEl.addEventListener("pointerup", (e) => {
  if (!editing) return;
  if (typeof vizEl.releasePointerCapture === "function") {
    try {
      vizEl.releasePointerCapture(e.pointerId);
    } catch {
      /* pointer may already be released */
    }
  }
  endEdit();
});
vizEl.addEventListener("pointercancel", endEdit);
vizEl.addEventListener("lostpointercapture", endEdit);

/* ------------------------------- Benchmark ------------------------------- */

function countOps(gen, input) {
  let compare = 0;
  let swap = 0;
  let write = 0;
  for (const frame of gen(input)) {
    if (frame.compare) compare++;
    if (frame.swap) swap++;
    if (frame.write) write += frame.write.length;
  }
  return { compare, swap, write };
}

function consume(gen, input) {
  let last = null;
  for (const frame of gen(input)) last = frame;
  return last;
}

function medianTime(gen, input) {
  consume(gen, input); // warm-up
  const times = [];
  const targetMs = 12;
  let elapsed = 0;
  let reps = 0;
  while (elapsed < targetMs && reps < 80) {
    const t0 = performance.now();
    consume(gen, input);
    const dt = performance.now() - t0;
    times.push(dt);
    elapsed += dt;
    reps++;
  }
  times.sort((a, b) => a - b);
  return times.length ? times[Math.floor(times.length / 2)] : 0;
}

function runBenchmark() {
  if (!baseArray.length) return;

  // Compare all algorithms on the SAME current data, including manual edits.
  const input = baseArray.slice();
  const results = [];

  for (const [name, gen] of Object.entries(ALGORITHMS)) {
    const { compare, swap, write } = countOps(gen, input);
    results.push({
      name,
      compare,
      swap,
      write,
      ops: compare + swap + write,
      time: medianTime(gen, input),
    });
  }

  results.sort((a, b) => a.ops - b.ops || a.time - b.time);

  const minOps = Math.min(...results.map((r) => r.ops));
  const maxOps = Math.max(...results.map((r) => r.ops), 1);
  const minTime = Math.min(...results.map((r) => r.time));

  const fmt = (n) => n.toLocaleString("es");
  const patternLabel = PATTERN_LABELS[patternSelect.value] || patternSelect.value;
  const editedNote = baseEdited ? " · datos editados a mano" : "";

  let html = `<div class="bench-scroll">
    <table class="bench-table">
      <thead>
        <tr>
          <th>Algoritmo</th>
          <th>Comparaciones</th>
          <th>Intercambios</th>
          <th>Escrituras</th>
          <th>Operaciones</th>
          <th style="width: 30%">Operaciones (relativo)</th>
          <th>Tiempo (ms)</th>
        </tr>
      </thead>
      <tbody>`;

  for (const result of results) {
    const isBestOps = result.ops === minOps;
    const isFastestTime = result.time === minTime;
    // Normalize against the MAX, otherwise slow algorithms overflow the table.
    const width = Math.max(2, (result.ops / maxOps) * 100);
    html += `
      <tr class="${isBestOps ? "best" : ""}">
        <td>${result.name}</td>
        <td class="num">${fmt(result.compare)}</td>
        <td class="num">${fmt(result.swap)}</td>
        <td class="num">${fmt(result.write)}</td>
        <td class="num">${fmt(result.ops)}</td>
        <td><div class="bench-bar" style="width: ${width}%"></div></td>
        <td class="num">${result.time.toFixed(2)}${
          isFastestTime ? ' <span class="fastest" title="Tiempo más bajo">⚡</span>' : ""
        }</td>
      </tr>`;
  }

  html += `</tbody></table></div>
    <p class="bench-note">
      Datos: ${fmt(input.length)} elementos · patrón: ${patternLabel}${editedNote}.
      La fila resaltada tiene el menor número de operaciones (métrica determinista).
      El tiempo es la mediana de varias ejecuciones y solo es orientativo.
      Orden teórico: O(n²) para Bubble/Selection/Insertion, O(n log n) para Merge/Quick/Heap.
    </p>`;

  lastBenchmark = results;
  $("benchResults").innerHTML = html;
}

/* -------------------------------- Init ----------------------------------- */

function init() {
  for (const name of Object.keys(ALGORITHMS)) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    algoSelect.appendChild(option);
  }

  $("sizeVal").textContent = sizeSlider.value;
  $("speedVal").textContent = speedSlider.value;

  let regenTimer = null;

  // Size: regenerate the array live with a small debounce.
  sizeSlider.addEventListener("input", () => {
    $("sizeVal").textContent = sizeSlider.value;
    clearTimeout(regenTimer);
    regenTimer = setTimeout(reset, 120);
  });

  // Speed: apply instantly, even while playing.
  speedSlider.addEventListener("input", () => {
    $("speedVal").textContent = speedSlider.value;
    restartTimer();
  });

  $("btnGen").addEventListener("click", reset);
  $("btnPlay").addEventListener("click", play);
  $("btnBack").addEventListener("click", prevFrame);
  $("btnStep").addEventListener("click", () => {
    stop();
    if (idx >= frames.length - 1) seek(0);
    nextFrame();
  });
  $("btnReset").addEventListener("click", reset);
  $("btnBench").addEventListener("click", runBenchmark);

  if (timeline) {
    timeline.addEventListener("input", () => {
      stop();
      seek(Number(timeline.value));
    });
  }

  // Changing algorithm or pattern regenerates the animation.
  algoSelect.addEventListener("change", reset);
  patternSelect.addEventListener("change", reset);

  // Keyboard shortcuts (ignored while typing in a control).
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tag)) return;
    if (e.code === "Space") {
      e.preventDefault();
      play();
    } else if (e.code === "ArrowRight") {
      e.preventDefault();
      stop();
      nextFrame();
    } else if (e.code === "ArrowLeft") {
      e.preventDefault();
      prevFrame();
    } else if (e.code === "Home") {
      e.preventDefault();
      stop();
      seek(0);
    } else if (e.code === "End") {
      e.preventDefault();
      stop();
      seek(frames.length - 1);
    }
  });

  reset();
}

document.addEventListener("DOMContentLoaded", init);

/* Public, read-only-ish API for embeds, demos and automated screenshots. */
if (typeof window !== "undefined") {
  window.AlgoViz = {
    seek,
    play,
    pause,
    reset,
    step: nextFrame,
    back: prevFrame,
    benchmark: runBenchmark,
    get index() {
      return idx;
    },
    get total() {
      return frames.length;
    },
    get array() {
      return baseArray.slice();
    },
    get frames() {
      return frames;
    },
    get benchmarkResults() {
      return lastBenchmark;
    },
  };
}
