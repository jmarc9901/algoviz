"use strict";

/* ==========================================================================
   AlgoViz — motor de visualización de algoritmos de ordenamiento
   --------------------------------------------------------------------------
   Cada algoritmo es un generador que recibe UNA COPIA del array y va
   produciendo "frames": instantáneas del array + resaltados (comparación,
   intercambio, escritura, pivote, ordenado). El animador solo renderiza
   frames; los contadores (comparaciones, intercambios, escrituras) se
   calculan a partir del tipo de frame. Esto hace que visualización y
   benchmark compartan exactamente el mismo código.

   Interacción:
   - Cambiar tamaño / patrón / algoritmo regenera el array al instante.
   - Arrastrar sobre una barra edita su valor manualmente.
   ========================================================================== */

/* --------------------------- Generadores de frames ----------------------- */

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
    if (!swapped) break; // ya está ordenado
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
  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      yield makeFrame(arr, { compare: [j, j + 1] });
      arr[j + 1] = arr[j];
      yield makeFrame(arr, { write: [j + 1] });
      j--;
    }
    arr[j + 1] = key;
    yield makeFrame(arr, { write: [j + 1] });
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
  for (let k = lo; k <= hi; k++) aux[k] = arr[k];
  let i = lo;
  let j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) {
      arr[k] = aux[j++];
      yield makeFrame(arr, { write: [k] });
    } else if (j > hi) {
      arr[k] = aux[i++];
      yield makeFrame(arr, { write: [k] });
    } else {
      yield makeFrame(arr, { compare: [i, j] });
      if (aux[j] < aux[i]) {
        arr[k] = aux[j++];
        yield makeFrame(arr, { write: [k] });
      } else {
        arr[k] = aux[i++];
        yield makeFrame(arr, { write: [k] });
      }
    }
  }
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

/* --------------------------- Generación de datos ------------------------- */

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

/* ------------------------------- Animación ------------------------------- */

const $ = (id) => document.getElementById(id);

const vizEl = $("viz");
const sizeSlider = $("size");
const speedSlider = $("speed");
const algoSelect = $("algo");
const patternSelect = $("pattern");

let frames = [];
let idx = 0;
let timer = null;
let counters = { compare: 0, swap: 0, write: 0 };
let baseArray = []; // array base (también editable arrastrando las barras)
let editing = null; // { index } mientras se arrastra una barra

function delayMs() {
  // slider 0..100 -> 200ms..2ms (a mayor valor, más rápido)
  const v = Number(speedSlider.value);
  return Math.round(200 - (v / 100) * 198);
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  $("btnPlay").textContent = "▶ Reproducir";
  $("btnPlay").classList.remove("primary");
  $("btnStep").disabled = false;
}

function render(frame) {
  const n = frame.arr.length;
  const max = Math.max(...frame.arr, 1);
  const comparing = new Set(frame.compare || []);
  const swapping = new Set(frame.swap || []);
  const writing = new Set(frame.write || []);
  const pivot = frame.pivot;
  const sorted = new Set(frame.sorted);

  vizEl.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.dataset.index = String(i);
    bar.style.height = `${(frame.arr[i] / max) * 100}%`;
    if (sorted.has(i)) bar.classList.add("sorted");
    else if (swapping.has(i)) bar.classList.add("swap");
    else if (writing.has(i)) bar.classList.add("write");
    else if (i === pivot) bar.classList.add("pivot");
    else if (comparing.has(i)) bar.classList.add("compare");
    vizEl.appendChild(bar);
  }

  $("statCmp").textContent = counters.compare;
  $("statSwap").textContent = counters.swap;
  $("statWrite").textContent = counters.write;
  $("statStep").textContent = `${idx} / ${frames.length}`;
}

function nextFrame() {
  if (idx >= frames.length) {
    stop();
    $("statState").textContent = "✓ ordenado";
    return;
  }
  const f = frames[idx];
  idx += 1;
  if (f.compare) counters.compare++;
  if (f.swap) counters.swap++;
  if (f.write) counters.write++;
  $("statState").textContent = "ejecutando…";
  render(f);
}

function rebuild() {
  // Reconstruye los frames a partir del array base actual
  const gen = ALGORITHMS[algoSelect.value];
  frames = [...gen(baseArray.slice())];
  idx = 0;
  counters = { compare: 0, swap: 0, write: 0 };
  $("statState").textContent = "listo";
  render(frames[0]);
  $("benchResults").innerHTML = "";
}

function reset() {
  stop();
  baseArray = generateArray(Number(sizeSlider.value), patternSelect.value);
  rebuild();
}

function play() {
  if (timer) {
    stop();
    return;
  }
  if (idx >= frames.length) reset();
  $("btnPlay").textContent = "⏸ Pausar";
  $("btnPlay").classList.add("primary");
  $("btnStep").disabled = true;
  timer = setInterval(nextFrame, delayMs());
}

/* -------------------- Edición manual de barras (drag) -------------------- */

const MIN_VAL = 5;
const MAX_VAL = 100;

function valueFromY(y) {
  const rect = vizEl.getBoundingClientRect();
  const ratio = 1 - (y - rect.top) / rect.height; // 0 abajo -> 1 arriba
  const v = MIN_VAL + Math.max(0, Math.min(1, ratio)) * (MAX_VAL - MIN_VAL);
  return Math.round(v);
}

function startEdit(index) {
  stop();
  baseArray = frames[0].arr.slice(); // sincroniza el array base con lo mostrado
  editing = { index };
  vizEl.classList.add("editing");
}

function applyEdit(y) {
  if (!editing) return;
  const v = valueFromY(y);
  baseArray[editing.index] = v;
  rebuild();
}

function endEdit() {
  if (!editing) return;
  editing = null;
  vizEl.classList.remove("editing");
}

vizEl.addEventListener("pointerdown", (e) => {
  const bar = e.target.closest(".bar");
  if (!bar) return;
  startEdit(Number(bar.dataset.index));
  bar.setPointerCapture(e.pointerId);
  applyEdit(e.clientY);
  e.preventDefault();
});
vizEl.addEventListener("pointermove", (e) => {
  if (editing) applyEdit(e.clientY);
});
vizEl.addEventListener("pointerup", endEdit);
vizEl.addEventListener("pointercancel", endEdit);

/* ------------------------------- Benchmark ------------------------------- */

function runBenchmark() {
  const size = Math.min(Number(sizeSlider.value), 120);
  const base = generateArray(size, "random");
  const results = [];

  for (const [name, gen] of Object.entries(ALGORITHMS)) {
    const t0 = performance.now();
    let compare = 0;
    let swap = 0;
    let write = 0;
    for (const f of gen(base.slice())) {
      if (f.compare) compare++;
      if (f.swap) swap++;
      if (f.write) write++;
    }
    results.push({
      name,
      compare,
      swap,
      write,
      ops: compare + swap + write,
      time: performance.now() - t0,
    });
  }

  results.sort((a, b) => a.time - b.time);
  const bestOps = Math.min(...results.map((r) => r.ops)) || 1;
  const bestTime = results[0].time || 0.001;

  const fmt = (n) => n.toLocaleString("es");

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

  for (const r of results) {
    const isBestTime = r.time === bestTime;
    html += `
      <tr class="${isBestTime ? "best" : ""}">
        <td>${r.name}</td>
        <td class="num">${fmt(r.compare)}</td>
        <td class="num">${fmt(r.swap)}</td>
        <td class="num">${fmt(r.write)}</td>
        <td class="num">${fmt(r.ops)}</td>
        <td>
          <div class="bench-bar" style="width: ${Math.max(2, (r.ops / bestOps) * 100)}%"></div>
        </td>
        <td class="num">${r.time.toFixed(2)}</td>
      </tr>`;
  }

  html += `</tbody></table></div>
    <p style="color: var(--muted); font-size: 0.85rem; margin-top: 0.6rem;">
      Datos: ${fmt(size)} elementos aleatorios · la fila resaltada es la más rápida.
      Orden teórico de operaciones: O(n²) para Bubble/Selection/Insertion, O(n log n) para Merge/Quick/Heap.
    </p>`;

  $("benchResults").innerHTML = html;
}

/* -------------------------------- Init ----------------------------------- */

function init() {
  for (const name of Object.keys(ALGORITHMS)) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    algoSelect.appendChild(opt);
  }

  let regenTimer = null;

  // Tamaño: regenera el array en vivo (con un pequeño debounce)
  sizeSlider.addEventListener("input", () => {
    $("sizeVal").textContent = sizeSlider.value;
    clearTimeout(regenTimer);
    regenTimer = setTimeout(reset, 120);
  });

  // Velocidad: se aplica al instante, incluso durante la reproducción
  speedSlider.addEventListener("input", () => {
    $("speedVal").textContent = speedSlider.value;
    if (timer) {
      stop();
      play();
    }
  });

  $("btnGen").addEventListener("click", reset);
  $("btnPlay").addEventListener("click", play);
  $("btnStep").addEventListener("click", () => {
    if (idx >= frames.length) reset();
    nextFrame();
  });
  $("btnReset").addEventListener("click", reset);
  $("btnBench").addEventListener("click", runBenchmark);

  // Cambiar algoritmo o patrón regenera la animación
  algoSelect.addEventListener("change", reset);
  patternSelect.addEventListener("change", reset);

  reset();
}

document.addEventListener("DOMContentLoaded", init);
