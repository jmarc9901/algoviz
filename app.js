"use strict";

/* ==========================================================================
   AlgoViz — sorting algorithm visualization engine
   --------------------------------------------------------------------------
   Each algorithm is a generator that receives a COPY of the array and yields
   "frames": snapshots of the array plus the indices being compared, swapped,
   written, used as a pivot or already sorted. Every frame also carries the
   active pseudocode line and the algorithm variables for the inspector.

   Interaction:
   - Changing the algorithm keeps the same input so runs are comparable.
   - Changing size or pattern generates a new seeded array.
   - Dragging (or keyboard-editing) a bar rebuilds the run on release.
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
    line: opts.line !== undefined ? opts.line : null,
    vars: opts.vars ? { ...opts.vars } : null,
  };
}

const allIdx = (n) => Array.from({ length: n }, (_, i) => i);

function* bubbleSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield makeFrame(arr, { compare: [j, j + 1], line: 3, vars: { i, j, swapped } });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        yield makeFrame(arr, { swap: [j, j + 1], line: 4, vars: { i, j, swapped } });
      }
    }
    if (!swapped) break; // already sorted
  }
  yield makeFrame(arr, { sorted: allIdx(n), line: 6 });
}

function* selectionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  const sorted = [];
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      yield makeFrame(arr, { compare: [j, min], line: 3, vars: { i, j, min } });
      if (arr[j] < arr[min]) min = j;
    }
    if (min !== i) {
      [arr[i], arr[min]] = [arr[min], arr[i]];
      yield makeFrame(arr, { swap: [i, min], line: 5, vars: { i, min } });
    }
    sorted.push(i);
    yield makeFrame(arr, { sorted, line: 6, vars: { i, min } });
  }
  yield makeFrame(arr, { sorted: allIdx(n), line: 7 });
}

function* insertionSort(input) {
  const arr = input.slice();
  const n = arr.length;
  // Adjacent-swap variant: every intermediate frame stays a valid
  // permutation, so the bars never show duplicated or missing values.
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0 && arr[j - 1] > arr[j]) {
      yield makeFrame(arr, { compare: [j - 1, j], line: 3, vars: { i, j } });
      [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
      yield makeFrame(arr, { swap: [j - 1, j], line: 4, vars: { i, j } });
      j--;
    }
    yield makeFrame(arr, { sorted: allIdx(i + 1), line: 6, vars: { i, j } });
  }
  yield makeFrame(arr, { sorted: allIdx(n), line: 7 });
}

function* mergeSort(input) {
  const arr = input.slice();
  const aux = new Array(arr.length);
  yield* mergeRec(arr, aux, 0, arr.length - 1, 0);
  yield makeFrame(arr, { sorted: allIdx(arr.length), line: 12 });
}

function* mergeRec(arr, aux, lo, hi, depth) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  yield* mergeRec(arr, aux, lo, mid, depth + 1);
  yield* mergeRec(arr, aux, mid + 1, hi, depth + 1);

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
    yield makeFrame(arr, {
      compare: [i, j],
      line: 8,
      vars: { lo, hi, mid, i, j, depth },
    });
    if (aux[j] < aux[i]) merged[t++] = aux[j++];
    else merged[t++] = aux[i++];
  }
  while (i <= mid) merged[t++] = aux[i++];
  while (j <= hi) merged[t++] = aux[j++];

  for (let k = 0; k < merged.length; k++) arr[lo + k] = merged[k];
  const range = Array.from({ length: merged.length }, (_, k) => lo + k);
  yield makeFrame(arr, {
    write: range,
    line: 11,
    vars: { lo, hi, mid, writes: merged.length, depth },
  });
}

function* quickSort(input) {
  const arr = input.slice();
  yield* quickRec(arr, 0, arr.length - 1, 0);
  yield makeFrame(arr, { sorted: allIdx(arr.length), line: 9 });
}

function* quickRec(arr, lo, hi, depth) {
  if (lo >= hi) return;
  const pivotVal = arr[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    yield makeFrame(arr, {
      compare: [j, hi],
      pivot: hi,
      line: 4,
      vars: { lo, hi, i, j, depth },
    });
    if (arr[j] < pivotVal) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      yield makeFrame(arr, {
        swap: [i, j],
        pivot: hi,
        line: 5,
        vars: { lo, hi, i, j, depth },
      });
      i++;
    }
  }
  [arr[i], arr[hi]] = [arr[hi], arr[i]];
  yield makeFrame(arr, {
    swap: [i, hi],
    pivot: i,
    line: 6,
    vars: { lo, hi, i, depth },
  });
  yield* quickRec(arr, lo, i - 1, depth + 1);
  yield* quickRec(arr, i + 1, hi, depth + 1);
}

function* heapSort(input) {
  const arr = input.slice();
  const n = arr.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* siftDown(arr, i, n);
  const sorted = [];
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    yield makeFrame(arr, { swap: [0, end], line: 3, vars: { end, size: end + 1 } });
    sorted.push(end);
    yield makeFrame(arr, { sorted, line: 4, vars: { end } });
    yield* siftDown(arr, 0, end);
  }
  yield makeFrame(arr, { sorted: allIdx(n), line: 11 });
}

function* siftDown(arr, i, size) {
  for (;;) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < size) {
      yield makeFrame(arr, {
        compare: [l, largest],
        line: 8,
        vars: { i, size, largest, l, r },
      });
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < size) {
      yield makeFrame(arr, {
        compare: [r, largest],
        line: 9,
        vars: { i, size, largest, l, r },
      });
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest === i) break;
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    yield makeFrame(arr, {
      swap: [i, largest],
      line: 10,
      vars: { i, size, largest, l, r },
    });
    i = largest;
  }
}

/* ------------------------- Algorithm metadata ---------------------------- */

const ALGORITHM_DEFS = [
  {
    id: "bubble",
    name: "Bubble Sort",
    pseudocode: [
      "for i ← 0 to n−2",
      "  swapped ← false",
      "  for j ← 0 to n−i−2",
      "    compare a[j] and a[j+1]",
      "    if a[j] > a[j+1] then swap",
      "  if not swapped then break",
      "return a",
    ],
    gen: bubbleSort,
  },
  {
    id: "selection",
    name: "Selection Sort",
    pseudocode: [
      "for i ← 0 to n−2",
      "  min ← i",
      "  for j ← i+1 to n−1",
      "    compare a[j] and a[min]",
      "    if a[j] < a[min] then min ← j",
      "  if min ≠ i then swap a[i], a[min]",
      "  mark a[i] as sorted",
      "return a",
    ],
    gen: selectionSort,
  },
  {
    id: "insertion",
    name: "Insertion Sort",
    pseudocode: [
      "for i ← 1 to n−1",
      "  j ← i",
      "  while j > 0 and a[j−1] > a[j]",
      "    compare a[j−1] and a[j]",
      "    swap a[j−1], a[j]",
      "    j ← j−1",
      "  mark a[0..i] as sorted",
      "return a",
    ],
    gen: insertionSort,
  },
  {
    id: "merge",
    name: "Merge Sort",
    pseudocode: [
      "sort(lo, hi)",
      "  if lo ≥ hi: return",
      "  mid ← ⌊(lo+hi)/2⌋",
      "  sort(lo, mid)",
      "  sort(mid+1, hi)",
      "  copy a[lo..hi] to aux",
      "  i ← lo; j ← mid+1; k ← lo",
      "  while i ≤ mid and j ≤ hi",
      "    compare aux[i], aux[j]",
      "    write smaller value to merged",
      "  copy remaining values",
      "  write merged block back to a[lo..hi]",
      "return a",
    ],
    gen: mergeSort,
  },
  {
    id: "quick",
    name: "Quick Sort",
    pseudocode: [
      "sort(lo, hi)",
      "  if lo ≥ hi: return",
      "  pivot ← a[hi]; i ← lo",
      "  for j ← lo to hi−1",
      "    compare a[j] and pivot",
      "    if a[j] < pivot then swap a[i], a[j]; i ← i+1",
      "  swap a[i], a[hi]",
      "  sort(lo, i−1)",
      "  sort(i+1, hi)",
      "return a",
    ],
    gen: quickSort,
  },
  {
    id: "heap",
    name: "Heap Sort",
    pseudocode: [
      "build max-heap",
      "  for i ← ⌊n/2⌋−1 down to 0: siftDown(i, n)",
      "for end ← n−1 down to 1",
      "  swap a[0], a[end]",
      "  mark a[end] as sorted",
      "  siftDown(0, end)",
      "siftDown(i, size):",
      "  largest ← i; l ← 2i+1; r ← 2i+2",
      "  if l < size and a[l] > a[largest] then largest ← l",
      "  if r < size and a[r] > a[largest] then largest ← r",
      "  if largest ≠ i then swap a[i], a[largest]; i ← largest",
      "return a",
    ],
    gen: heapSort,
  },
];

const ALGORITHMS = Object.fromEntries(ALGORITHM_DEFS.map((def) => [def.name, def.gen]));
const ALGO_BY_ID = Object.fromEntries(ALGORITHM_DEFS.map((def) => [def.id, def]));
const ALGO_BY_NAME = Object.fromEntries(ALGORITHM_DEFS.map((def) => [def.name, def]));
const PATTERN_KEYS = ["random", "nearly", "reversed", "few", "sorted"];

/* --------------------------------- i18n ---------------------------------- */

const I18N = {
  en: {
    appTitle: "AlgoViz — Sorting Algorithm Visualizer",
    metaDescription:
      "AlgoViz: interactive step-by-step sorting algorithm visualizer with benchmark, manual bar editing, pseudocode and zero dependencies.",
    subtitle: "Step-by-step sorting algorithm visualizer · 100% offline",
    algorithm: "Algorithm",
    size: "Size",
    speed: "Speed",
    data: "Data",
    generate: "Generate",
    play: "▶ Play",
    pause: "⏸ Pause",
    back: "◀ Back",
    stepButton: "Step",
    reset: "Reset",
    share: "🔗 Share",
    exportPng: "⬇ PNG",
    install: "⬇ Install",
    showCode: "Code & variables",
    copied: "Link copied!",
    copyPrompt: "Copy this link:",
    "stat.comparisons": "Comparisons",
    "stat.swaps": "Swaps",
    "stat.writes": "Writes",
    "stat.step": "Step",
    "stat.state": "State",
    "state.ready": "ready",
    "state.running": "running…",
    "state.paused": "paused",
    "state.editing": "editing…",
    "state.sorted": "✓ sorted",
    "legend.compare": "comparing",
    "legend.swap": "swap",
    "legend.write": "write",
    "legend.pivot": "pivot",
    "legend.sorted": "sorted",
    timeline: "Animation progress",
    "viz.label": "Array bars",
    "viz.barLabel": "Bar {index}",
    "viz.barValue": "Value {value}",
    hint: "💡 Drag any bar up or down to edit its value. With the visualization focused, use ←/→ to pick a bar and ↑/↓ to change it.",
    "viz.desc": "Step {step} of {total}. {operation}",
    "op.compare": "Comparing positions {a} and {b}.",
    "op.swap": "Swapping positions {a} and {b}.",
    "op.write": "Writing position {pos}.",
    "op.sorted": "All elements are sorted.",
    "op.ready": "Ready.",
    pseudocode: "Pseudocode",
    variables: "Variables",
    noVariables: "No active variables",
    "bench.title": "📊 Benchmark",
    "bench.intro": "Run every algorithm on the same data and compare operations and time.",
    "bench.compare": "Compare algorithms",
    "bench.thAlgorithm": "Algorithm",
    "bench.thComparisons": "Comparisons",
    "bench.thSwaps": "Swaps",
    "bench.thWrites": "Writes",
    "bench.thOps": "Operations",
    "bench.thOpsRelative": "Operations (relative)",
    "bench.thTime": "Time (ms)",
    "bench.note":
      "Data: {size} elements · pattern: {pattern}{edited}. The highlighted row has the fewest operations (deterministic). Time is the median of several runs and is indicative only. Theoretical order: O(n²) for Bubble/Selection/Insertion, O(n log n) for Merge/Quick/Heap.",
    "bench.edited": " · manually edited",
    "bench.fastest": "Fastest time",
    footer: "AlgoViz · built with vanilla JavaScript, no dependencies and no network connection.",
    skip: "Skip to visualization",
    switchLanguage: "Switch language",
    noscript: "AlgoViz needs JavaScript to animate the algorithms.",
    "pattern.random": "Random",
    "pattern.nearly": "Nearly sorted",
    "pattern.reversed": "Reversed",
    "pattern.few": "Few unique values",
    "pattern.sorted": "Already sorted",
    "tooltip.back": "Previous frame",
    "tooltip.play": "Play or pause",
    "tooltip.step": "Next frame",
  },
  es: {
    appTitle: "AlgoViz — Visualizador de Algoritmos de Ordenamiento",
    metaDescription:
      "AlgoViz: visualizador interactivo paso a paso de algoritmos de ordenamiento con benchmark, edición manual de barras, pseudocódigo y cero dependencias.",
    subtitle: "Visualizador paso a paso de algoritmos de ordenamiento · 100% offline",
    algorithm: "Algoritmo",
    size: "Tamaño",
    speed: "Velocidad",
    data: "Datos",
    generate: "Generar",
    play: "▶ Reproducir",
    pause: "⏸ Pausar",
    back: "◀ Atrás",
    stepButton: "Paso a paso",
    reset: "Reiniciar",
    share: "🔗 Compartir",
    exportPng: "⬇ PNG",
    install: "⬇ Instalar",
    showCode: "Código y variables",
    copied: "¡Enlace copiado!",
    copyPrompt: "Copia este enlace:",
    "stat.comparisons": "Comparaciones",
    "stat.swaps": "Intercambios",
    "stat.writes": "Escrituras",
    "stat.step": "Paso",
    "stat.state": "Estado",
    "state.ready": "listo",
    "state.running": "ejecutando…",
    "state.paused": "pausado",
    "state.editing": "editando…",
    "state.sorted": "✓ ordenado",
    "legend.compare": "comparando",
    "legend.swap": "intercambio",
    "legend.write": "escritura",
    "legend.pivot": "pivote",
    "legend.sorted": "ordenado",
    timeline: "Progreso de la animación",
    "viz.label": "Barras del array",
    "viz.barLabel": "Barra {index}",
    "viz.barValue": "Valor {value}",
    hint: "💡 Arrastra cualquier barra hacia arriba o abajo para editar su valor. Con el visualizador enfocado, usa ←/→ para elegir una barra y ↑/↓ para cambiarla.",
    "viz.desc": "Paso {step} de {total}. {operation}",
    "op.compare": "Comparando las posiciones {a} y {b}.",
    "op.swap": "Intercambiando las posiciones {a} y {b}.",
    "op.write": "Escribiendo la posición {pos}.",
    "op.sorted": "Todos los elementos están ordenados.",
    "op.ready": "Listo.",
    pseudocode: "Pseudocódigo",
    variables: "Variables",
    noVariables: "Sin variables activas",
    "bench.title": "📊 Benchmark",
    "bench.intro":
      "Ejecuta todos los algoritmos sobre los mismos datos y compara operaciones y tiempo.",
    "bench.compare": "Comparar algoritmos",
    "bench.thAlgorithm": "Algoritmo",
    "bench.thComparisons": "Comparaciones",
    "bench.thSwaps": "Intercambios",
    "bench.thWrites": "Escrituras",
    "bench.thOps": "Operaciones",
    "bench.thOpsRelative": "Operaciones (relativo)",
    "bench.thTime": "Tiempo (ms)",
    "bench.note":
      "Datos: {size} elementos · patrón: {pattern}{edited}. La fila resaltada tiene el menor número de operaciones (métrica determinista). El tiempo es la mediana de varias ejecuciones y solo es orientativo. Orden teórico: O(n²) para Bubble/Selection/Insertion, O(n log n) para Merge/Quick/Heap.",
    "bench.edited": " · datos editados a mano",
    "bench.fastest": "Tiempo más bajo",
    footer: "AlgoViz · implementado en JavaScript puro, sin dependencias ni conexión a internet.",
    skip: "Saltar al visualizador",
    switchLanguage: "Cambiar idioma",
    noscript: "AlgoViz necesita JavaScript para animar los algoritmos.",
    "pattern.random": "Aleatorios",
    "pattern.nearly": "Casi ordenados",
    "pattern.reversed": "Invertidos",
    "pattern.few": "Pocos valores",
    "pattern.sorted": "Ya ordenados",
    "tooltip.back": "Fotograma anterior",
    "tooltip.play": "Reproducir o pausar",
    "tooltip.step": "Fotograma siguiente",
  },
};

const state = {
  lang: "en",
  seed: "",
  showCode: true,
  stateKey: "ready",
};

function t(key, vars) {
  const dict = I18N[state.lang] || I18N.en;
  let value = dict[key] ?? I18N.en[key] ?? key;
  if (vars) {
    value = value.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
  }
  return value;
}

function detectLang() {
  const language = (typeof navigator !== "undefined" && navigator.language) || "en";
  return String(language).toLowerCase().startsWith("es") ? "es" : "en";
}

/* --------------------------- Seeded generation --------------------------- */

function hashSeed(value) {
  let hash = 2166136261 >>> 0;
  const text = String(value);
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function newSeed() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    return buffer[0].toString(36);
  }
  return Math.random().toString(36).slice(2, 10);
}

function sanitizeSeed(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,32}$/.test(value) ? value : null;
}

function clampInt(value, min, max) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function generateArray(size, pattern, seed) {
  const n = Math.max(0, Math.floor(Number(size) || 0));
  const random = mulberry32(hashSeed(seed ?? "algoviz"));
  const arr = Array.from({ length: n }, () => Math.floor(random() * 95) + 5);
  const byAsc = (a, b) => a - b;
  switch (pattern) {
    case "nearly": {
      arr.sort(byAsc);
      const swaps = Math.max(1, Math.floor(n / 12));
      for (let k = 0; k < swaps; k++) {
        const a = Math.floor(random() * n);
        const b = Math.floor(random() * n);
        [arr[a], arr[b]] = [arr[b], arr[a]];
      }
      break;
    }
    case "reversed":
      arr.sort((a, b) => b - a);
      break;
    case "few": {
      const values = [15, 35, 60, 85, 100];
      for (let i = 0; i < n; i++) arr[i] = values[Math.floor(random() * values.length)];
      break;
    }
    case "sorted":
      arr.sort(byAsc);
      break;
    default:
      break;
  }
  return arr;
}

/* ------------------------------- DOM refs -------------------------------- */

const $ = (id) => document.getElementById(id);

const vizEl = $("viz");
const sizeSlider = $("size");
const speedSlider = $("speed");
const algoSelect = $("algo");
const patternSelect = $("pattern");
const timeline = $("timeline");
const codePanel = $("codePanel");
const pseudocodeEl = $("pseudocode");
const varsEl = $("vars");

/* ------------------------------- Runtime --------------------------------- */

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
let lastBenchmarkMeta = null;
let nudgeTimer = null;
let urlTimer = null;
let bound = false;

const MIN_VAL = 5;
const MAX_VAL = 100;
const PREFS_KEY = "algoviz.prefs.v1";

function delayMs() {
  // slider 0..100 -> 200ms..2ms (higher value = faster)
  const value = Number(speedSlider.value);
  return Math.round(200 - (value / 100) * 198);
}

function setState(key) {
  state.stateKey = key;
  $("statState").textContent = t(`state.${key}`);
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  const button = $("btnPlay");
  button.textContent = t("play");
  button.classList.remove("primary");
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
    bar.setAttribute("role", "slider");
    bar.setAttribute("aria-orientation", "vertical");
    bar.setAttribute("aria-label", t("viz.barLabel", { index: i + 1 }));
    bar.setAttribute("aria-valuemin", String(MIN_VAL));
    bar.setAttribute("aria-valuemax", String(MAX_VAL));
    bar.tabIndex = i === 0 ? 0 : -1;
    vizEl.appendChild(bar);
    bars.push(bar);
  }
}

function syncBarHeights() {
  const max = Math.max(...baseArray, 1);
  for (let i = 0; i < bars.length; i++) {
    bars[i].style.height = `${(baseArray[i] / max) * 100}%`;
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
    const value = frame.arr[i];
    const height = `${(value / max) * 100}%`;
    if (bar.style.height !== height) bar.style.height = height;

    let className = "bar";
    if (sorted.has(i)) className += " sorted";
    else if (swapping.has(i)) className += " swap";
    else if (writing.has(i)) className += " write";
    else if (i === pivot) className += " pivot";
    else if (comparing.has(i)) className += " compare";
    if (bar.className !== className) bar.className = className;

    if (Number(bar.getAttribute("aria-valuenow")) !== value) {
      bar.setAttribute("aria-valuenow", String(value));
      bar.setAttribute("aria-valuetext", t("viz.barValue", { value }));
    }
  }

  updateStats();
  updateInspector(frame);
  updateAria(frame);
  scheduleUrlUpdate();
}

function operationText(frame) {
  if (frame.compare && frame.compare.length >= 2) {
    return t("op.compare", { a: frame.compare[0] + 1, b: frame.compare[1] + 1 });
  }
  if (frame.swap && frame.swap.length >= 2) {
    return t("op.swap", { a: frame.swap[0] + 1, b: frame.swap[1] + 1 });
  }
  if (frame.write && frame.write.length) {
    return t("op.write", { pos: frame.write.map((i) => i + 1).join(", ") });
  }
  if (frame.sorted && frame.sorted.length === frame.arr.length && frame.arr.length > 0) {
    return t("op.sorted");
  }
  return t("op.ready");
}

function updateAria(frame) {
  const desc = $("vizDesc");
  if (!desc) return;
  const step = frames.length ? Math.min(idx + 1, frames.length) : 0;
  desc.textContent = t("viz.desc", {
    step,
    total: frames.length,
    operation: operationText(frame),
  });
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
  if (k === frames.length - 1) setState("sorted");
  else if (k === 0) setState("ready");
  else setState("paused");
}

function nextFrame() {
  if (!frames.length) return;
  if (idx >= frames.length - 1) {
    stop();
    setState("sorted");
    return;
  }
  seek(idx + 1);
  if (idx >= frames.length - 1) {
    setState("sorted");
    stop();
  } else {
    setState("running");
  }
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
  setState("ready");
  renderPseudocode();
  render(frames[0]);
  lastBenchmark = [];
  lastBenchmarkMeta = null;
  $("benchResults").replaceChildren();
  savePrefs();
}

function reset(options = {}) {
  const keepSeed = options.keepSeed === true;
  stop();
  if (!keepSeed) state.seed = newSeed();
  baseArray = generateArray(Number(sizeSlider.value), patternSelect.value, state.seed);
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

  const button = $("btnPlay");
  button.textContent = t("pause");
  button.classList.add("primary");
  $("btnStep").disabled = true;
  setState("running");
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
  setState("paused");
}

/* -------------------- Manual bar editing (drag) -------------------------- */

function valueFromY(y) {
  const rect = vizEl.getBoundingClientRect();
  const ratio = 1 - (y - rect.top) / rect.height; // 0 bottom -> 1 top
  const value = MIN_VAL + Math.max(0, Math.min(1, ratio)) * (MAX_VAL - MIN_VAL);
  return Math.round(value);
}

function startEdit(index) {
  if (!frames.length) return;
  if (!Number.isInteger(index) || index < 0 || index >= baseArray.length) return;
  flushNudge();
  stop();
  seek(0); // editing always starts from the untouched input
  editing = { index };
  vizEl.classList.add("editing");
  setState("editing");
}

function applyEdit(y) {
  if (!editing) return;
  const value = valueFromY(y);
  if (baseArray[editing.index] === value) return;
  baseArray[editing.index] = value;
  baseEdited = true;

  // Update bar heights in place. Frames are only rebuilt on pointer release,
  // so dragging stays smooth even with hundreds of elements.
  syncBarHeights();
  if (bars[editing.index]) bars[editing.index].className = "bar write";
}

function endEdit() {
  if (!editing) return;
  editing = null;
  vizEl.classList.remove("editing");
  rebuild();
}

function scheduleNudgeRebuild() {
  if (nudgeTimer) clearTimeout(nudgeTimer);
  nudgeTimer = setTimeout(() => {
    nudgeTimer = null;
    rebuild();
  }, 180);
}

function flushNudge() {
  if (!nudgeTimer) return;
  clearTimeout(nudgeTimer);
  nudgeTimer = null;
  rebuild();
}

function nudgeBar(index, delta) {
  if (!frames.length) return;
  if (!Number.isInteger(index) || index < 0 || index >= baseArray.length) return;
  stop();
  if (idx !== 0) seek(0);
  const next = Math.max(MIN_VAL, Math.min(MAX_VAL, baseArray[index] + delta));
  if (next === baseArray[index]) return;
  baseArray[index] = next;
  baseEdited = true;
  syncBarHeights();
  if (bars[index]) {
    bars[index].className = "bar write";
    bars[index].setAttribute("aria-valuenow", String(next));
    bars[index].setAttribute("aria-valuetext", t("viz.barValue", { value: next }));
  }
  setState("editing");
  scheduleNudgeRebuild();
}

vizEl.addEventListener("pointerdown", (event) => {
  const bar = event.target.closest(".bar");
  if (!bar) return;
  startEdit(Number(bar.dataset.index));
  if (typeof vizEl.setPointerCapture === "function") {
    try {
      vizEl.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic events may not have an active pointer */
    }
  }
  applyEdit(event.clientY);
  event.preventDefault();
});
vizEl.addEventListener("pointermove", (event) => {
  if (editing) applyEdit(event.clientY);
});
vizEl.addEventListener("pointerup", (event) => {
  if (!editing) return;
  if (typeof vizEl.releasePointerCapture === "function") {
    try {
      vizEl.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer may already be released */
    }
  }
  endEdit();
});
vizEl.addEventListener("pointercancel", endEdit);
vizEl.addEventListener("lostpointercapture", endEdit);

/* ----------------------- Keyboard bar navigation ------------------------- */

function focusBar(index) {
  if (!bars.length) return;
  const target = Math.max(0, Math.min(index, bars.length - 1));
  bars.forEach((bar, i) => {
    bar.tabIndex = i === target ? 0 : -1;
  });
  bars[target].focus();
}

vizEl.addEventListener("focusin", (event) => {
  const bar = event.target && event.target.closest ? event.target.closest(".bar") : null;
  if (!bar) return;
  const index = Number(bar.dataset.index);
  bars.forEach((item, i) => {
    item.tabIndex = i === index ? 0 : -1;
  });
});

vizEl.addEventListener("focusout", (event) => {
  if (event.relatedTarget && vizEl.contains && vizEl.contains(event.relatedTarget)) return;
  flushNudge();
});

vizEl.addEventListener("keydown", (event) => {
  const bar = event.target && event.target.closest ? event.target.closest(".bar") : null;
  if (!bar) return;
  const index = Number(bar.dataset.index);
  if (event.code === "ArrowLeft" || event.code === "ArrowRight") {
    event.preventDefault();
    event.stopPropagation();
    focusBar(index + (event.code === "ArrowRight" ? 1 : -1));
  } else if (event.code === "ArrowUp" || event.code === "ArrowDown") {
    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 5 : 1;
    nudgeBar(index, event.code === "ArrowUp" ? step : -step);
  } else if (event.code === "Home" || event.code === "End") {
    event.preventDefault();
    event.stopPropagation();
    focusBar(event.code === "Home" ? 0 : bars.length - 1);
  } else if (event.code === "PageUp" || event.code === "PageDown") {
    event.preventDefault();
    event.stopPropagation();
    nudgeBar(index, event.code === "PageUp" ? 10 : -10);
  }
});

/* ------------------------------ Pseudocode ------------------------------- */

function formatVar(value) {
  if (Array.isArray(value)) return `[${value.join(", ")}]`;
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

function renderPseudocode() {
  const def = ALGO_BY_NAME[algoSelect.value];
  if (!def || !pseudocodeEl) return;
  $("codeAlgo").textContent = def.name;
  pseudocodeEl.replaceChildren();
  def.pseudocode.forEach((line, i) => {
    const item = document.createElement("li");
    item.dataset.line = String(i);
    item.textContent = line;
    pseudocodeEl.appendChild(item);
  });
  updateInspector(frames[idx]);
}

function updateInspector(frame) {
  if (!pseudocodeEl || !varsEl) return;
  const active = frame && frame.line !== null ? frame.line : -1;
  for (const item of pseudocodeEl.children) {
    item.classList.toggle("active", Number(item.dataset.line) === active);
  }

  varsEl.replaceChildren();
  const entries = frame && frame.vars ? Object.entries(frame.vars) : [];
  if (!entries.length) {
    const term = document.createElement("dt");
    term.className = "muted";
    term.textContent = "—";
    const description = document.createElement("dd");
    description.className = "muted";
    description.textContent = t("noVariables");
    varsEl.append(term, description);
    return;
  }
  for (const [key, value] of entries) {
    const term = document.createElement("dt");
    term.textContent = key;
    const description = document.createElement("dd");
    description.textContent = formatVar(value);
    varsEl.append(term, description);
  }
}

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
    const start = performance.now();
    consume(gen, input);
    const delta = performance.now() - start;
    times.push(delta);
    elapsed += delta;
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
  lastBenchmark = results;
  lastBenchmarkMeta = {
    size: input.length,
    pattern: patternSelect.value,
    edited: baseEdited,
  };
  renderBenchmark();
}

function renderBenchmark() {
  if (!lastBenchmark.length || !lastBenchmarkMeta) return;

  const results = lastBenchmark;
  const minOps = Math.min(...results.map((r) => r.ops));
  const maxOps = Math.max(...results.map((r) => r.ops), 1);
  const minTime = Math.min(...results.map((r) => r.time));
  const locale = state.lang === "es" ? "es" : "en";
  const fmt = (n) => n.toLocaleString(locale);
  const patternLabel = t(`pattern.${lastBenchmarkMeta.pattern}`);
  const editedNote = lastBenchmarkMeta.edited ? t("bench.edited") : "";

  let html = `<div class="bench-scroll">
    <table class="bench-table">
      <thead>
        <tr>
          <th>${t("bench.thAlgorithm")}</th>
          <th>${t("bench.thComparisons")}</th>
          <th>${t("bench.thSwaps")}</th>
          <th>${t("bench.thWrites")}</th>
          <th>${t("bench.thOps")}</th>
          <th style="width: 30%">${t("bench.thOpsRelative")}</th>
          <th>${t("bench.thTime")}</th>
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
          isFastestTime ? ` <span class="fastest" title="${t("bench.fastest")}">⚡</span>` : ""
        }</td>
      </tr>`;
  }

  html += `</tbody></table></div>
    <p class="bench-note">
      ${t("bench.note", {
        size: fmt(lastBenchmarkMeta.size),
        pattern: patternLabel,
        edited: editedNote,
      })}
    </p>`;

  $("benchResults").innerHTML = html;
}

/* --------------------------- Preferences / URL --------------------------- */

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function savePrefs() {
  try {
    const def = ALGO_BY_NAME[algoSelect.value];
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        lang: state.lang,
        algo: def ? def.id : "bubble",
        size: Number(sizeSlider.value),
        speed: Number(speedSlider.value),
        pattern: patternSelect.value,
        seed: state.seed,
        showCode: state.showCode,
      }),
    );
  } catch {
    /* localStorage can be unavailable in private/embedded contexts */
  }
}

function parseUrlValues(raw) {
  if (typeof raw !== "string" || !raw) return null;
  const values = raw.split(".").map(Number);
  if (values.length < 8 || values.length > 120) return null;
  if (!values.every((value) => Number.isInteger(value) && value >= MIN_VAL && value <= MAX_VAL)) {
    return null;
  }
  return values;
}

function parseUrlState() {
  let params;
  try {
    params = new URLSearchParams(location.search);
  } catch {
    return {};
  }
  const algo = params.get("algo");
  const pattern = params.get("pattern");
  const language = params.get("lang");
  return {
    algo: ALGO_BY_ID[algo] ? algo : null,
    size: clampInt(params.get("size"), 8, 120),
    speed: clampInt(params.get("speed"), 0, 100),
    pattern: PATTERN_KEYS.includes(pattern) ? pattern : null,
    seed: sanitizeSeed(params.get("seed")),
    values: parseUrlValues(params.get("values")),
    lang: language === "es" || language === "en" ? language : null,
    step: clampInt(params.get("step"), 0, 1_000_000),
  };
}

function buildShareUrl() {
  const params = new URLSearchParams();
  const def = ALGO_BY_NAME[algoSelect.value];
  params.set("algo", def ? def.id : "bubble");
  params.set("size", String(sizeSlider.value));
  params.set("speed", String(speedSlider.value));
  params.set("pattern", patternSelect.value);
  params.set("seed", state.seed);
  params.set("lang", state.lang);
  if (baseEdited) params.set("values", baseArray.join("."));
  if (idx > 0) params.set("step", String(idx));
  const base = location.href.split(/[?#]/)[0];
  return `${base}?${params.toString()}`;
}

function updateUrl() {
  try {
    history.replaceState(null, "", buildShareUrl());
  } catch {
    /* file:// and sandboxed contexts may disallow replaceState */
  }
}

function scheduleUrlUpdate(delay = 250) {
  if (urlTimer) clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    urlTimer = null;
    updateUrl();
  }, delay);
}

function flashButton(button, text) {
  if (!button) return;
  if (!button.dataset.originalText) button.dataset.originalText = button.textContent;
  button.textContent = text;
  setTimeout(() => {
    button.textContent = button.dataset.originalText;
    delete button.dataset.originalText;
  }, 1600);
}

function copyShareLink() {
  const url = buildShareUrl();
  updateUrl();
  const done = () => flashButton($("btnShare"), t("copied"));
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(url)
      .then(done)
      .catch(() => {
        if (typeof window !== "undefined" && window.prompt) window.prompt(t("copyPrompt"), url);
        done();
      });
  } else if (typeof window !== "undefined" && window.prompt) {
    window.prompt(t("copyPrompt"), url);
    done();
  }
}

/* ----------------------------- PNG export -------------------------------- */

function drawVizToCanvas(scale = 2) {
  if (!bars.length || typeof getComputedStyle !== "function") return null;
  const rect = vizEl.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext && canvas.getContext("2d");
  if (!context) return null;
  context.scale(scale, scale);

  context.fillStyle = getComputedStyle(vizEl).backgroundColor || "#0f1220";
  context.fillRect(0, 0, width, height);

  for (const bar of bars) {
    const barRect = bar.getBoundingClientRect();
    const style = getComputedStyle(bar);
    const x = barRect.left - rect.left;
    const y = barRect.top - rect.top;
    const w = Math.max(1, barRect.width);
    const h = Math.max(1, barRect.height);
    context.fillStyle = style.backgroundColor || "#38bdf8";
    if (typeof context.roundRect === "function") {
      context.beginPath();
      context.roundRect(x, y, w, h, 2);
      context.fill();
    } else {
      context.fillRect(x, y, w, h);
    }
  }
  return canvas;
}

function exportPng() {
  const canvas = drawVizToCanvas(2);
  if (!canvas) return;
  const def = ALGO_BY_NAME[algoSelect.value];
  const name = `algoviz-${def ? def.id : "sort"}-${state.seed}-${idx}.png`;
  const download = (url) => {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };
  if (typeof canvas.toBlob === "function" && typeof URL.createObjectURL === "function") {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      download(url);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  } else {
    download(canvas.toDataURL("image/png"));
  }
}

/* ------------------------------- i18n UI --------------------------------- */

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t("appTitle");
  const description = $("metaDesc");
  if (description) description.setAttribute("content", t("metaDescription"));

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-aria]")) {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  }
  for (const element of document.querySelectorAll("[data-i18n-title]")) {
    element.setAttribute("title", t(element.dataset.i18nTitle));
  }

  for (const option of patternSelect.children) {
    option.textContent = t(`pattern.${option.value}`);
  }

  const playButton = $("btnPlay");
  if (playButton) playButton.textContent = timer ? t("pause") : t("play");
  for (const bar of bars) {
    bar.setAttribute("aria-label", t("viz.barLabel", { index: Number(bar.dataset.index) + 1 }));
    const value = Number(bar.getAttribute("aria-valuenow"));
    if (Number.isFinite(value)) {
      bar.setAttribute("aria-valuetext", t("viz.barValue", { value }));
    }
  }
  const langButton = $("btnLang");
  if (langButton) {
    const targetLanguage = state.lang === "en" ? "ES" : "EN";
    langButton.textContent = targetLanguage;
    langButton.title = t("switchLanguage");
    langButton.setAttribute("aria-label", `${t("switchLanguage")} (${targetLanguage})`);
  }
  setState(state.stateKey);
  if (lastBenchmarkMeta) renderBenchmark();
  if (frames.length) render(frames[idx]);
}

function setLanguage(next) {
  state.lang = next === "es" ? "es" : "en";
  applyLanguage();
  savePrefs();
  scheduleUrlUpdate();
}

/* --------------------------- PWA / install ------------------------------- */

let installPrompt = null;

function setupInstall() {
  if (typeof window === "undefined") return;
  const button = $("btnInstall");
  if (!button) return;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
  });
  button.addEventListener("click", () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt = null;
    button.hidden = true;
  });
}

function registerServiceWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  if (typeof window === "undefined" || !window.addEventListener) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      /* offline file:// usage and unsupported browsers are fine */
    });
  });
}

/* -------------------------------- Init ----------------------------------- */

function bindEvents() {
  if (bound) return;
  bound = true;

  let regenTimer = null;

  // Size: regenerate the array live with a small debounce.
  sizeSlider.addEventListener("input", () => {
    $("sizeVal").textContent = sizeSlider.value;
    clearTimeout(regenTimer);
    regenTimer = setTimeout(() => reset(), 120);
  });

  // Speed: apply instantly, even while playing.
  speedSlider.addEventListener("input", () => {
    $("speedVal").textContent = speedSlider.value;
    restartTimer();
    savePrefs();
    scheduleUrlUpdate();
  });

  $("btnGen").addEventListener("click", () => reset());
  $("btnPlay").addEventListener("click", play);
  $("btnBack").addEventListener("click", prevFrame);
  $("btnStep").addEventListener("click", () => {
    stop();
    if (idx >= frames.length - 1) seek(0);
    nextFrame();
  });
  $("btnReset").addEventListener("click", () => reset());
  $("btnBench").addEventListener("click", runBenchmark);
  $("btnShare").addEventListener("click", copyShareLink);
  $("btnExport").addEventListener("click", exportPng);
  $("btnLang").addEventListener("click", () => {
    setLanguage(state.lang === "en" ? "es" : "en");
  });
  $("toggleCode").addEventListener("change", () => {
    state.showCode = $("toggleCode").checked;
    codePanel.hidden = !state.showCode;
    savePrefs();
  });

  if (timeline) {
    timeline.addEventListener("input", () => {
      stop();
      seek(Number(timeline.value));
    });
  }

  // Keep the same input when switching algorithms: comparing runs is the
  // whole point of the visualizer.
  algoSelect.addEventListener("change", () => {
    stop();
    rebuild();
    scheduleUrlUpdate();
  });
  patternSelect.addEventListener("change", () => reset());

  // Keyboard shortcuts (ignored while typing in a control or editing a bar).
  document.addEventListener("keydown", (event) => {
    const target = event.target || {};
    const tag = target.tagName || "";
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tag)) return;
    if (target.closest && target.closest("#viz")) return;
    if (event.code === "Space") {
      event.preventDefault();
      play();
    } else if (event.code === "ArrowRight") {
      event.preventDefault();
      stop();
      nextFrame();
    } else if (event.code === "ArrowLeft") {
      event.preventDefault();
      prevFrame();
    } else if (event.code === "Home") {
      event.preventDefault();
      stop();
      seek(0);
    } else if (event.code === "End") {
      event.preventDefault();
      stop();
      seek(frames.length - 1);
    }
  });
}

function init() {
  if (!algoSelect.children.length) {
    for (const def of ALGORITHM_DEFS) {
      const option = document.createElement("option");
      option.value = def.name;
      option.textContent = def.name;
      algoSelect.appendChild(option);
    }
  }
  if (!patternSelect.children.length) {
    for (const key of PATTERN_KEYS) {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = t(`pattern.${key}`);
      patternSelect.appendChild(option);
    }
  }

  const prefs = loadPrefs() || {};
  const url = parseUrlState();
  state.lang = url.lang || (prefs.lang === "es" || prefs.lang === "en" ? prefs.lang : detectLang());
  state.seed = url.seed || sanitizeSeed(prefs.seed) || newSeed();
  state.showCode = typeof prefs.showCode === "boolean" ? prefs.showCode : true;

  const algoDef =
    (url.algo && ALGO_BY_ID[url.algo]) ||
    (prefs.algo && ALGO_BY_ID[prefs.algo]) ||
    ALGO_BY_ID.bubble;
  algoSelect.value = algoDef.name;

  const size = url.values ? url.values.length : (url.size ?? clampInt(prefs.size, 8, 120) ?? 40);
  const speed = url.speed ?? clampInt(prefs.speed, 0, 100) ?? 60;
  const pattern = url.pattern || (PATTERN_KEYS.includes(prefs.pattern) ? prefs.pattern : "random");
  sizeSlider.value = String(size);
  speedSlider.value = String(speed);
  patternSelect.value = pattern;

  $("sizeVal").textContent = String(size);
  $("speedVal").textContent = String(speed);
  $("toggleCode").checked = state.showCode;
  codePanel.hidden = !state.showCode;

  applyLanguage();

  baseArray = url.values ? url.values.slice() : generateArray(size, pattern, state.seed);
  baseEdited = Boolean(url.values);
  rebuild();

  const step = url.step ?? 0;
  if (step > 0) seek(step);

  bindEvents();
  savePrefs();
  updateUrl();
  setupInstall();
  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);

/* Public API for embeds, demos, automated screenshots and tests. */
if (typeof window !== "undefined") {
  window.AlgoViz = {
    seek,
    play,
    pause,
    reset,
    step: nextFrame,
    back: prevFrame,
    benchmark: runBenchmark,
    nudgeBar,
    setLanguage,
    buildShareUrl,
    generateArray,
    t,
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
