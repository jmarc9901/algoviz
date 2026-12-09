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

const CORE_ALGORITHM_DEFS = [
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

const PLUGIN_BUNDLE =
  typeof globalThis !== "undefined" && globalThis.AlgoVizPlugins
    ? globalThis.AlgoVizPlugins
    : { algorithms: [], languages: {}, makeFrame, allIdx };

const ALGORITHM_DEFS = CORE_ALGORITHM_DEFS.concat(
  PLUGIN_BUNDLE.algorithms.map((definition) => ({
    ...definition,
    plugin: true,
    category: definition.category || "Plugin",
    complexity: definition.complexity || "",
  })),
);
const ALGORITHMS = {};
const ALGO_BY_ID = {};
const ALGO_BY_NAME = {};
const PATTERN_KEYS = ["random", "nearly", "reversed", "few", "sorted"];
const ALGORITHM_COMPLEXITY = {
  bubble: "O(n²)",
  selection: "O(n²)",
  insertion: "O(n²)",
  merge: "O(n log n)",
  quick: "O(n log n)",
  heap: "O(n log n)",
};

function rebuildAlgorithmIndexes() {
  for (const key of Object.keys(ALGORITHMS)) delete ALGORITHMS[key];
  for (const key of Object.keys(ALGO_BY_ID)) delete ALGO_BY_ID[key];
  for (const key of Object.keys(ALGO_BY_NAME)) delete ALGO_BY_NAME[key];
  for (const definition of ALGORITHM_DEFS) {
    ALGORITHMS[definition.name] = definition.gen;
    ALGO_BY_ID[definition.id] = definition;
    ALGO_BY_NAME[definition.name] = definition;
    if (definition.complexity) ALGORITHM_COMPLEXITY[definition.id] = definition.complexity;
  }
}
rebuildAlgorithmIndexes();

function registerAlgorithm(definition) {
  if (!definition || typeof definition !== "object") {
    throw new TypeError("registerAlgorithm expects an object");
  }
  const id = String(definition.id || "").toLowerCase();
  if (!/^[a-z][a-z0-9-]{1,31}$/.test(id)) {
    throw new Error("Algorithm id must be lowercase letters, digits or dashes");
  }
  if (ALGO_BY_ID[id]) throw new Error(`Algorithm "${id}" is already registered`);
  if (!definition.name || typeof definition.name !== "string") {
    throw new Error("Algorithm name is required");
  }
  if (typeof definition.gen !== "function") {
    throw new Error("Algorithm gen must be a generator function");
  }
  if (!Array.isArray(definition.pseudocode) || !definition.pseudocode.length) {
    throw new Error("Algorithm pseudocode must be a non-empty array");
  }
  const normalized = {
    ...definition,
    id,
    name: definition.name.trim(),
    pseudocode: definition.pseudocode.map(String),
    complexity: definition.complexity || "",
    category: definition.category || "Plugin",
    plugin: true,
  };
  ALGORITHM_DEFS.push(normalized);
  rebuildAlgorithmIndexes();
  for (const select of [algoSelect, $("canvasAlgo"), $("classroomAlgo")]) {
    if (!select || !select.children.length) continue;
    if ([...select.children].some((option) => option.value === normalized.name)) continue;
    const option = document.createElement("option");
    option.value = normalized.name;
    option.textContent = normalized.name;
    select.appendChild(option);
  }
  return id;
}

const LAB_SIZES = [32, 64, 128, 256];
const LARGE_SIZES = [500, 1000, 2000];
const LARGE_MAX_VALUE = 100;
const GIF_PALETTE = [
  [15, 18, 32], // background
  [56, 189, 248], // bar
  [244, 63, 94], // compare
  [245, 158, 11], // swap
  [234, 179, 8], // write
  [192, 132, 252], // pivot
  [34, 197, 94], // sorted
  [232, 234, 246], // text
];
const GIF_COLOR_KEY = new Map(GIF_PALETTE.map(([r, g, b], index) => [`${r},${g},${b}`, index]));
const FRAME_COLORS = {
  background: "#0f1220",
  bar: "#38bdf8",
  compare: "#f43f5e",
  swap: "#f59e0b",
  write: "#eab308",
  pivot: "#c084fc",
  sorted: "#22c55e",
  text: "#e8eaf6",
};

/* --------------------------------- i18n ---------------------------------- */

const I18N = {
  en: {
    appTitle: "AlgoViz - Algorithm Visualizer, Labs and Classroom",
    metaDescription:
      "AlgoViz: interactive sorting visualizer with race mode, Big-O lab, pathfinding and DP labs, 1,000+ element canvas, GIF export, embeddable widget, classroom links and zero dependencies.",
    subtitle: "Step-by-step algorithm visualizer · 100% offline",
    algorithm: "Algorithm",
    size: "Size",
    speed: "Speed",
    data: "Data",
    generate: "Generate",
    play: "Play",
    pause: "Pause",
    back: "Back",
    stepButton: "Step",
    reset: "Reset",
    share: "Share",
    exportPng: "PNG",
    install: "Install",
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
    "state.sorted": "sorted",
    "legend.compare": "comparing",
    "legend.swap": "swap",
    "legend.write": "write",
    "legend.pivot": "pivot",
    "legend.sorted": "sorted",
    timeline: "Animation progress",
    "viz.label": "Array bars",
    "viz.barLabel": "Bar {index}",
    "viz.barValue": "Value {value}",
    hint: "Drag any bar up or down to edit its value. With the visualization focused, use ←/→ to pick a bar and ↑/↓ to change it.",
    "viz.desc": "Step {step} of {total}. {operation}",
    "op.compare": "Comparing positions {a} and {b}.",
    "op.swap": "Swapping positions {a} and {b}.",
    "op.write": "Writing position {pos}.",
    "op.sorted": "All elements are sorted.",
    "op.ready": "Ready.",
    pseudocode: "Pseudocode",
    variables: "Variables",
    noVariables: "No active variables",
    "bench.title": "Benchmark",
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
      "Data: {size} elements · pattern: {pattern}{edited}. The highlighted row has the fewest operations (deterministic). Time is the median of several runs and is indicative only. Theoretical orders include plugin algorithms too; the Big-O Lab lists them all.",
    "bench.edited": " · manually edited",
    "bench.fastest": "Fastest time",
    footer: "AlgoViz · built with vanilla JavaScript, no dependencies and no network connection.",
    credit: "Created by",
    "social.links": "All my links",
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
    close: "Close",
    exportGif: "GIF",
    soundOn: "Sound",
    soundOff: "Sound",
    "race.open": "Race",
    "race.title": "Race mode",
    "race.intro":
      "Run every available algorithm on the same array. Each lane advances by the same number of operations, so the algorithm that needs fewer operations crosses the finish line sooner.",
    "race.start": "Start race",
    "race.again": "Race again",
    "race.ready": "Ready.",
    "race.running": "Racing…",
    "race.done": "Race finished.",
    "race.winner": "Winner: {name}",
    "race.opsUnit": "ops",
    "race.laneOps": "{ops} ops · {compare} comparisons · {swap} swaps",
    "lab.open": "Big-O Lab",
    "lab.title": "Big-O Lab",
    "lab.intro":
      "Measure the same algorithms at several input sizes and fit their empirical growth on a log-log chart. The dashed lines are reference curves, not measurements.",
    "lab.pattern": "Pattern",
    "lab.metric": "Metric",
    "lab.metricOps": "Operations",
    "lab.metricTime": "Time (median ± 95% CI)",
    "lab.run": "Run lab",
    "lab.calculating": "Measuring…",
    "lab.done": "Lab complete.",
    "lab.chartLabel": "Log-log complexity chart",
    "lab.axisN": "Input size (n)",
    "lab.axisOps": "Operations",
    "lab.axisTime": "Time (ms)",
    "lab.thAlgorithm": "Algorithm",
    "lab.thExponent": "Fitted exponent",
    "lab.thFit": "R²",
    "lab.thTheory": "Theory",
    "lab.thValue": "Value at n={n}",
    "lab.thCi": "± {ci}",
    "lab.reference": "reference",
    "lab.quadratic": "n²",
    "lab.linearithmic": "n log n",
    "lab.note":
      "Sizes: {sizes} · pattern: {pattern}. The exponent is the slope of log(value) versus log(n); a value near 2 suggests quadratic growth and near 1 suggests linearithmic growth.",
    "canvas.open": "1,000+",
    "canvas.title": "1,000+ elements",
    "canvas.intro":
      "A streaming canvas renderer for large arrays. Frames are generated lazily instead of being stored, so the timeline is replaced by a simplified play/pause transport.",
    "canvas.start": "Start",
    "canvas.pause": "Pause",
    "canvas.reset": "Reset",
    "canvas.frames": "Frames",
    "canvas.comparisons": "Comparisons",
    "canvas.swaps": "Swaps",
    "canvas.writes": "Writes",
    "canvas.state": "State",
    "canvas.ready": "ready",
    "canvas.running": "streaming…",
    "canvas.sorted": "sorted",
    "canvas.stopped": "paused",
    "canvas.chartLabel": "Large array visualization",
    "canvas.note":
      "Streaming mode: {size} elements · pattern: {pattern}. Timeline seeking is disabled; the run is generated lazily.",
    "challenge.open": "Challenge",
    "challenge.title": "Which algorithm is this?",
    "challenge.intro":
      "Watch the animation and guess the algorithm. Then share the challenge with a friend.",
    "challenge.again": "New challenge",
    "challenge.share": "Share challenge",
    "challenge.correct": "Correct! It is {name}.",
    "challenge.wrong": "Not quite. It is {name}.",
    "challenge.shareCopied": "Challenge link copied!",
    "docs.open": "Algorithms",
    "embed.open": "Embed",
    "embed.title": "Embed AlgoViz",
    "embed.intro":
      "Copy an iframe or web component snippet. The embed keeps the current array, algorithm and language, works offline and does not load third-party code.",
    "embed.codeLabel": "Embed code",
    "embed.copy": "Copy embed code",
    "embed.openFull": "Open the full AlgoViz app",
    "classroom.open": "Classroom",
    "classroom.title": "Classroom mode",
    "classroom.intro":
      "Build a reproducible student link. Students open a preset assignment with the algorithm, size, pattern and seed locked, while play, step and speed stay available.",
    "classroom.name": "Assignment title",
    "classroom.create": "Create student link",
    "classroom.copy": "Copy link",
    "classroom.created": "Student link ready. Copy it to share.",
    "classroom.linkLabel": "Student link",
    "classroom.defaultTitle": "Sorting practice",
    "classroom.bannerMeta": "{algorithm} · {size} elements · {pattern}",
    "classroom.exit": "Exit classroom mode",
    "explore.open": "Explore",
    "explore.title": "Explore algorithms",
    "explore.intro":
      "Three interactive labs beyond sorting: pathfinding on a graph grid, the LCS dynamic programming table and a binary search tree.",
    "explore.tabPath": "Pathfinding",
    "explore.tabDp": "Dynamic programming",
    "explore.tabDs": "Data structures",
    "explore.algorithm": "Algorithm",
    "explore.newMaze": "New maze",
    "explore.run": "Run",
    "explore.pause": "Pause",
    "explore.pathLabel": "Pathfinding grid",
    "explore.path.ready": "Choose an algorithm and run the search.",
    "explore.path.running": "Exploring with {algorithm}…",
    "explore.path.found": "Path found in {length} steps.",
    "explore.path.blocked": "No path found. Generate another maze.",
    "explore.dp.left": "String A",
    "explore.dp.right": "String B",
    "explore.dp.run": "Compute LCS",
    "explore.dp.running": "Filling the table…",
    "explore.dp.done": "Table complete.",
    "explore.dp.result": "LCS length {length}: {sequence}",
    "explore.bst.value": "Value",
    "explore.bst.insert": "Insert",
    "explore.bst.random": "Random tree",
    "explore.bst.clear": "Clear",
    "explore.bst.label": "Binary search tree diagram",
    "explore.bst.empty": "The tree is empty. Insert a value.",
    "explore.bst.traversal": "In-order: {values}",
    "explore.bst.nodes": "{count} nodes",
  },
  es: {
    appTitle: "AlgoViz — Visualizador de Algoritmos, Laboratorios y Aula",
    metaDescription:
      "AlgoViz: visualizador interactivo con modo carrera, laboratorio Big-O, caminos y programación dinámica, canvas para 1.000+ elementos, exportación GIF, widget insertable, enlaces de aula y cero dependencias.",
    subtitle: "Visualizador paso a paso de algoritmos · 100% offline",
    algorithm: "Algoritmo",
    size: "Tamaño",
    speed: "Velocidad",
    data: "Datos",
    generate: "Generar",
    play: "Reproducir",
    pause: "Pausar",
    back: "Atrás",
    stepButton: "Paso a paso",
    reset: "Reiniciar",
    share: "Compartir",
    exportPng: "PNG",
    install: "Instalar",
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
    "state.sorted": "ordenado",
    "legend.compare": "comparando",
    "legend.swap": "intercambio",
    "legend.write": "escritura",
    "legend.pivot": "pivote",
    "legend.sorted": "ordenado",
    timeline: "Progreso de la animación",
    "viz.label": "Barras del array",
    "viz.barLabel": "Barra {index}",
    "viz.barValue": "Valor {value}",
    hint: "Arrastra cualquier barra hacia arriba o abajo para editar su valor. Con el visualizador enfocado, usa ←/→ para elegir una barra y ↑/↓ para cambiarla.",
    "viz.desc": "Paso {step} de {total}. {operation}",
    "op.compare": "Comparando las posiciones {a} y {b}.",
    "op.swap": "Intercambiando las posiciones {a} y {b}.",
    "op.write": "Escribiendo la posición {pos}.",
    "op.sorted": "Todos los elementos están ordenados.",
    "op.ready": "Listo.",
    pseudocode: "Pseudocódigo",
    variables: "Variables",
    noVariables: "Sin variables activas",
    "bench.title": "Benchmark",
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
      "Datos: {size} elementos · patrón: {pattern}{edited}. La fila resaltada tiene el menor número de operaciones (métrica determinista). El tiempo es la mediana de varias ejecuciones y solo es orientativo. Los órdenes teóricos incluyen también los algoritmos plugin; el laboratorio Big-O los muestra todos.",
    "bench.edited": " · datos editados a mano",
    "bench.fastest": "Tiempo más bajo",
    footer: "AlgoViz · implementado en JavaScript puro, sin dependencias ni conexión a internet.",
    credit: "Creado por",
    "social.links": "Todos mis enlaces",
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
    close: "Cerrar",
    exportGif: "GIF",
    soundOn: "Sonido",
    soundOff: "Sonido",
    "race.open": "Carrera",
    "race.title": "Modo carrera",
    "race.intro":
      "Ejecuta todos los algoritmos disponibles sobre el mismo array. Cada carril avanza la misma cantidad de operaciones, así que el algoritmo que necesita menos operaciones cruza antes la meta.",
    "race.start": "Iniciar carrera",
    "race.again": "Repetir carrera",
    "race.ready": "Listo.",
    "race.running": "En carrera…",
    "race.done": "Carrera terminada.",
    "race.winner": "Ganador: {name}",
    "race.opsUnit": "ops",
    "race.laneOps": "{ops} ops · {compare} comparaciones · {swap} intercambios",
    "lab.open": "Laboratorio Big-O",
    "lab.title": "Laboratorio Big-O",
    "lab.intro":
      "Mide los mismos algoritmos con varios tamaños de entrada y ajusta su crecimiento empírico en un gráfico log-log. Las líneas discontinuas son curvas de referencia, no mediciones.",
    "lab.pattern": "Patrón",
    "lab.metric": "Métrica",
    "lab.metricOps": "Operaciones",
    "lab.metricTime": "Tiempo (mediana ± IC 95%)",
    "lab.run": "Ejecutar laboratorio",
    "lab.calculating": "Midiendo…",
    "lab.done": "Laboratorio completado.",
    "lab.chartLabel": "Gráfico de complejidad log-log",
    "lab.axisN": "Tamaño de entrada (n)",
    "lab.axisOps": "Operaciones",
    "lab.axisTime": "Tiempo (ms)",
    "lab.thAlgorithm": "Algoritmo",
    "lab.thExponent": "Exponente ajustado",
    "lab.thFit": "R²",
    "lab.thTheory": "Teoría",
    "lab.thValue": "Valor en n={n}",
    "lab.thCi": "± {ci}",
    "lab.reference": "referencia",
    "lab.quadratic": "n²",
    "lab.linearithmic": "n log n",
    "lab.note":
      "Tamaños: {sizes} · patrón: {pattern}. El exponente es la pendiente de log(valor) frente a log(n); un valor cercano a 2 sugiere crecimiento cuadrático y cerca de 1, linealítmico.",
    "canvas.open": "1.000+",
    "canvas.title": "1.000+ elementos",
    "canvas.intro":
      "Renderizador canvas en streaming para arrays grandes. Los fotogramas se generan de forma perezosa en vez de almacenarse, así que la línea de tiempo se sustituye por un transporte simplificado de reproducir/pausar.",
    "canvas.start": "Iniciar",
    "canvas.pause": "Pausar",
    "canvas.reset": "Reiniciar",
    "canvas.frames": "Fotogramas",
    "canvas.comparisons": "Comparaciones",
    "canvas.swaps": "Intercambios",
    "canvas.writes": "Escrituras",
    "canvas.state": "Estado",
    "canvas.ready": "listo",
    "canvas.running": "streaming…",
    "canvas.sorted": "ordenado",
    "canvas.stopped": "pausado",
    "canvas.chartLabel": "Visualización de array grande",
    "canvas.note":
      "Modo streaming: {size} elementos · patrón: {pattern}. La búsqueda en la línea de tiempo está desactivada; la ejecución se genera de forma perezosa.",
    "challenge.open": "Reto",
    "challenge.title": "¿Qué algoritmo es?",
    "challenge.intro":
      "Observa la animación y adivina el algoritmo. Después comparte el reto con alguien.",
    "challenge.again": "Nuevo reto",
    "challenge.share": "Compartir reto",
    "challenge.correct": "¡Correcto! Es {name}.",
    "challenge.wrong": "Casi. Es {name}.",
    "challenge.shareCopied": "¡Enlace del reto copiado!",
    "docs.open": "Algoritmos",
    "embed.open": "Insertar",
    "embed.title": "Insertar AlgoViz",
    "embed.intro":
      "Copia un fragmento de iframe o de componente web. La integración conserva el array, el algoritmo y el idioma actuales, funciona offline y no carga código de terceros.",
    "embed.codeLabel": "Código para insertar",
    "embed.copy": "Copiar código",
    "embed.openFull": "Abrir la aplicación completa",
    "classroom.open": "Aula",
    "classroom.title": "Modo aula",
    "classroom.intro":
      "Crea un enlace reproducible para estudiantes. Abren una tarea con algoritmo, tamaño, patrón y semilla fijados, y mantienen reproducción, paso a paso y velocidad.",
    "classroom.name": "Título de la tarea",
    "classroom.create": "Crear enlace del estudiante",
    "classroom.copy": "Copiar enlace",
    "classroom.created": "Enlace listo. Cópialo para compartirlo.",
    "classroom.linkLabel": "Enlace del estudiante",
    "classroom.defaultTitle": "Práctica de ordenamiento",
    "classroom.bannerMeta": "{algorithm} · {size} elementos · {pattern}",
    "classroom.exit": "Salir del modo aula",
    "explore.open": "Explorar",
    "explore.title": "Explorar algoritmos",
    "explore.intro":
      "Tres laboratorios interactivos más allá del ordenamiento: búsqueda de caminos en una rejilla, tabla de programación dinámica para LCS y un árbol binario de búsqueda.",
    "explore.tabPath": "Caminos",
    "explore.tabDp": "Programación dinámica",
    "explore.tabDs": "Estructuras de datos",
    "explore.algorithm": "Algoritmo",
    "explore.newMaze": "Nuevo laberinto",
    "explore.run": "Ejecutar",
    "explore.pause": "Pausar",
    "explore.pathLabel": "Rejilla de búsqueda de caminos",
    "explore.path.ready": "Elige un algoritmo y ejecuta la búsqueda.",
    "explore.path.running": "Explorando con {algorithm}…",
    "explore.path.found": "Camino encontrado en {length} pasos.",
    "explore.path.blocked": "No hay camino. Genera otro laberinto.",
    "explore.dp.left": "Cadena A",
    "explore.dp.right": "Cadena B",
    "explore.dp.run": "Calcular LCS",
    "explore.dp.running": "Rellenando la tabla…",
    "explore.dp.done": "Tabla completa.",
    "explore.dp.result": "Longitud de LCS {length}: {sequence}",
    "explore.bst.value": "Valor",
    "explore.bst.insert": "Insertar",
    "explore.bst.random": "Árbol aleatorio",
    "explore.bst.clear": "Vaciar",
    "explore.bst.label": "Diagrama del árbol binario de búsqueda",
    "explore.bst.empty": "El árbol está vacío. Inserta un valor.",
    "explore.bst.traversal": "In-orden: {values}",
    "explore.bst.nodes": "{count} nodos",
  },
};

const LANGUAGE_NAMES = { en: "English", es: "Español" };
const CUSTOM_LANGUAGES = PLUGIN_BUNDLE && PLUGIN_BUNDLE.languages ? PLUGIN_BUNDLE.languages : {};
for (const [code, pack] of Object.entries(CUSTOM_LANGUAGES)) {
  I18N[code] = { ...I18N.en, ...pack.strings };
  LANGUAGE_NAMES[code] = pack.name || code;
}
const LANGUAGE_CODES = Object.keys(I18N);

const state = {
  lang: "en",
  seed: "",
  showCode: true,
  sound: false,
  stateKey: "ready",
  embed: false,
  classroom: null,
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
  const language = String(
    (typeof navigator !== "undefined" && navigator.language) || "en",
  ).toLowerCase();
  const exact = LANGUAGE_CODES.find((code) => code.toLowerCase() === language);
  if (exact) return exact;
  const base = language.split("-")[0];
  return LANGUAGE_CODES.find((code) => code.toLowerCase().split("-")[0] === base) || "en";
}

function normalizeLanguage(code) {
  const value = String(code || "").toLowerCase();
  return LANGUAGE_CODES.find((entry) => entry.toLowerCase() === value) || null;
}

function nextLanguage(code) {
  const index = LANGUAGE_CODES.indexOf(code);
  return LANGUAGE_CODES[(index + 1) % LANGUAGE_CODES.length] || "en";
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

function sanitizeLabel(value, fallback = "", maxLength = 60) {
  const text = String(value || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
  return text || fallback;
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

/* --------------------------- Phase 2 helpers ----------------------------- */

function frameOps(frame) {
  return {
    compare: frame && frame.compare ? 1 : 0,
    swap: frame && frame.swap ? 1 : 0,
    write: frame && frame.write ? frame.write.length : 0,
  };
}

function scanRun(gen, input) {
  let frames = 0;
  let last = null;
  let compare = 0;
  let swap = 0;
  let write = 0;
  for (const frame of gen(input)) {
    frames++;
    last = frame;
    const ops = frameOps(frame);
    compare += ops.compare;
    swap += ops.swap;
    write += ops.write;
  }
  return { frames, last, compare, swap, write, ops: compare + swap + write };
}

function formatCompact(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0";
  if (Math.abs(number) >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (Math.abs(number) >= 10_000) return `${(number / 1000).toFixed(1)}k`;
  return String(Math.round(number));
}

function fitPower(points) {
  const usable = points.filter((point) => point.x > 0 && point.y > 0);
  if (usable.length < 2) return { exponent: 0, r2: 0, intercept: 0 };
  const xs = usable.map((point) => Math.log10(point.x));
  const ys = usable.map((point) => Math.log10(point.y));
  const meanX = xs.reduce((sum, value) => sum + value, 0) / xs.length;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / ys.length;
  let covariance = 0;
  let variance = 0;
  for (let i = 0; i < xs.length; i++) {
    covariance += (xs[i] - meanX) * (ys[i] - meanY);
    variance += (xs[i] - meanX) ** 2;
  }
  const exponent = variance ? covariance / variance : 0;
  const intercept = meanY - exponent * meanX;
  let sse = 0;
  let sst = 0;
  for (let i = 0; i < xs.length; i++) {
    const predicted = intercept + exponent * xs[i];
    sse += (ys[i] - predicted) ** 2;
    sst += (ys[i] - meanY) ** 2;
  }
  return {
    exponent,
    intercept,
    r2: sst ? Math.max(0, 1 - sse / sst) : 1,
  };
}

function frameColor(frame, index) {
  if (!frame) return FRAME_COLORS.bar;
  if (frame.sorted && frame.sorted.includes(index)) return FRAME_COLORS.sorted;
  if (frame.swap && frame.swap.includes(index)) return FRAME_COLORS.swap;
  if (frame.write && frame.write.includes(index)) return FRAME_COLORS.write;
  if (frame.pivot === index) return FRAME_COLORS.pivot;
  if (frame.compare && frame.compare.includes(index)) return FRAME_COLORS.compare;
  return FRAME_COLORS.bar;
}

function drawFrameToCanvas(canvas, frame, options = {}) {
  if (!canvas || !frame || typeof canvas.getContext !== "function") return null;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const width = canvas.width;
  const height = canvas.height;
  const maxValue = options.maxValue || LARGE_MAX_VALUE;
  context.fillStyle = options.background || FRAME_COLORS.background;
  context.fillRect(0, 0, width, height);
  if (!frame.arr.length) return context;
  const n = frame.arr.length;
  const gap = options.gap ?? (n > 240 ? 0 : 1);
  for (let i = 0; i < n; i++) {
    const x0 = Math.floor((i * width) / n);
    const x1 = Math.floor(((i + 1) * width) / n);
    const barWidth = Math.max(1, x1 - x0 - gap);
    const barHeight = Math.max(1, Math.round((frame.arr[i] / maxValue) * (height - 4)));
    context.fillStyle = frameColor(frame, i);
    context.fillRect(x0, height - barHeight, barWidth, barHeight);
  }
  return context;
}

function openDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.hidden = false;
    dialog.open = true;
  }
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    if (dialog.open) dialog.close();
  } else {
    dialog.hidden = true;
    dialog.open = false;
  }
}

function copyText(text, done, button) {
  const finish = () => {
    if (done) done();
    if (button) flashButton(button, t("copied"));
  };
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(finish)
      .catch(() => {
        if (typeof window !== "undefined" && window.prompt) window.prompt(t("copyPrompt"), text);
        finish();
      });
  } else if (typeof window !== "undefined" && window.prompt) {
    window.prompt(t("copyPrompt"), text);
    finish();
  }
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

let raceRun = null;
let lastBigO = null;
let challenge = null;
let challengeTimer = null;
let challengeIndex = 0;
let audioContext = null;
let lastToneAt = 0;
let largeRun = null;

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
  const element = $("statState");
  element.textContent = t(`state.${key}`);
  element.dataset.state = key;
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  const button = $("btnPlay");
  button.textContent = t("play");
  button.dataset.icon = "play";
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
  if (frames[idx]) sonifyFrame(frames[idx]);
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
  if (state.sound) {
    const context = ensureAudio();
    if (context && context.state === "suspended") context.resume();
  }

  const button = $("btnPlay");
  button.textContent = t("pause");
  button.dataset.icon = "pause";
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
          isFastestTime
            ? ` <span class="fastest" title="${t("bench.fastest")}" aria-label="${t("bench.fastest")}" data-icon="bolt"></span>`
            : ""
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
        sound: state.sound,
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
    lang: normalizeLanguage(language),
    step: clampInt(params.get("step"), 0, 1_000_000),
    challenge: params.get("challenge") === "1",
    embed: params.get("embed") === "1",
    classroom: params.get("classroom") === "1",
    preset: sanitizeLabel(params.get("preset"), ""),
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
  if (state.embed) params.set("embed", "1");
  if (state.classroom) {
    params.set("classroom", "1");
    params.set("preset", state.classroom.title);
  }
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
  if (!button.dataset.originalText) {
    button.dataset.originalText = button.textContent;
    button.dataset.originalIcon = button.dataset.icon || "";
  }
  button.textContent = text;
  button.dataset.icon = "check";
  setTimeout(() => {
    button.textContent = button.dataset.originalText;
    if (button.dataset.originalIcon) button.dataset.icon = button.dataset.originalIcon;
    else delete button.dataset.icon;
    delete button.dataset.originalText;
    delete button.dataset.originalIcon;
  }, 1600);
}

function copyShareLink() {
  const url = buildShareUrl();
  updateUrl();
  copyText(url, null, $("btnShare"));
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

/* ------------------------------ Racing mode ------------------------------ */

function prepareRace(input) {
  const lanes = ALGORITHM_DEFS.map((def) => {
    const scan = scanRun(def.gen, input.slice());
    return {
      id: def.id,
      name: def.name,
      total: scan.frames,
      final: scan.last,
      compare: scan.compare,
      swap: scan.swap,
      write: scan.write,
      ops: scan.ops,
    };
  });
  const maxOps = Math.max(1, ...lanes.map((lane) => lane.ops));
  return {
    input: input.slice(),
    lanes,
    opStep: Math.max(1, Math.ceil(maxOps / 240)),
    tick: 0,
    timer: null,
  };
}

function buildRaceLanes() {
  const container = $("raceLanes");
  if (!container) return;
  container.replaceChildren();
  for (const lane of raceRun.lanes) {
    const root = document.createElement("div");
    root.className = "race-lane";

    const head = document.createElement("div");
    head.className = "race-lane-head";
    const name = document.createElement("span");
    name.className = "race-lane-name";
    name.textContent = lane.name;
    const ops = document.createElement("span");
    ops.className = "race-lane-ops";
    ops.textContent = `0 ${t("race.opsUnit")}`;
    head.append(name, ops);

    const canvas = document.createElement("canvas");
    canvas.className = "race-canvas";
    canvas.width = 640;
    canvas.height = 96;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", lane.name);
    drawFrameToCanvas(canvas, makeFrame(raceRun.input));

    const progress = document.createElement("div");
    progress.className = "race-progress";
    const fill = document.createElement("i");
    progress.appendChild(fill);

    root.append(head, canvas, progress);
    container.appendChild(root);
    lane.ui = { root, ops, canvas, fill };
  }
}

function updateRaceLane(lane) {
  if (!lane.ui) return;
  drawFrameToCanvas(lane.ui.canvas, lane.frame);
  lane.ui.ops.textContent = `${formatCompact(lane.counters.ops)} ${t("race.opsUnit")}`;
  lane.ui.ops.title = t("race.laneOps", {
    ops: lane.counters.ops,
    compare: lane.counters.compare,
    swap: lane.counters.swap,
  });
  lane.ui.fill.style.width = `${Math.round(lane.progress * 100)}%`;
}

function renderRace() {
  if (!raceRun) return;
  for (const lane of raceRun.lanes) updateRaceLane(lane);
}

function resetRaceLanes() {
  raceRun.tick = 0;
  for (const lane of raceRun.lanes) {
    lane.gen = ALGO_BY_ID[lane.id].gen(raceRun.input.slice());
    lane.frame = makeFrame(raceRun.input);
    lane.framesSeen = 0;
    lane.done = false;
    lane.finishedAt = null;
    lane.progress = 0;
    lane.targetOps = raceRun.opStep;
    lane.counters = { compare: 0, swap: 0, write: 0, ops: 0 };
    lane.ui.root.classList.remove("winner");
  }
  $("raceBoard").replaceChildren();
  $("raceStatus").textContent = t("race.ready");
  $("btnRaceStart").textContent = t("race.start");
  $("btnRaceStart").disabled = false;
  renderRace();
}

function advanceRaceLane(lane) {
  if (lane.done) return;
  // Advance by a fixed number of operations instead of a fixed number of
  // frames. This keeps the race fair across algorithms with very different
  // frame granularity and makes the leaderboard match the visible progress.
  while (lane.counters.ops < lane.targetOps) {
    const next = lane.gen.next();
    if (next.done) {
      lane.done = true;
      lane.finishedAt = raceRun.tick;
      lane.framesSeen = lane.total;
      lane.progress = 1;
      lane.counters = {
        compare: lane.compare,
        swap: lane.swap,
        write: lane.write,
        ops: lane.ops,
      };
      if (lane.final) lane.frame = lane.final;
      return;
    }
    lane.framesSeen++;
    lane.frame = next.value;
    const ops = frameOps(next.value);
    lane.counters.compare += ops.compare;
    lane.counters.swap += ops.swap;
    lane.counters.write += ops.write;
    lane.counters.ops += ops.compare + ops.swap + ops.write;
  }
  lane.targetOps += raceRun.opStep;
  lane.progress = lane.ops
    ? Math.min(0.99, lane.counters.ops / lane.ops)
    : lane.framesSeen / Math.max(1, lane.total);
}

function finishRace() {
  const ordered = [...raceRun.lanes].sort(
    (a, b) => a.finishedAt - b.finishedAt || a.ops - b.ops || a.id.localeCompare(b.id),
  );
  if (ordered[0] && ordered[0].ui) ordered[0].ui.root.classList.add("winner");
  const board = $("raceBoard");
  board.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = t("race.winner", { name: ordered[0]?.name || "" });
  const list = document.createElement("ol");
  ordered.forEach((lane, index) => {
    const item = document.createElement("li");
    item.textContent = `${lane.name} — ${formatCompact(lane.ops)} ${t("race.opsUnit")}`;
    if (index === 0) item.className = "winner";
    list.appendChild(item);
  });
  board.append(title, list);
  $("raceStatus").textContent = t("race.done");
  $("btnRaceStart").textContent = t("race.again");
  $("btnRaceStart").disabled = false;
}

function raceTick() {
  if (!raceRun) return;
  raceRun.tick++;
  let active = 0;
  for (const lane of raceRun.lanes) {
    if (lane.done) continue;
    advanceRaceLane(lane);
    if (!lane.done) active++;
  }
  renderRace();
  if (!active) {
    if (raceRun.timer) clearInterval(raceRun.timer);
    raceRun.timer = null;
    finishRace();
  }
}

function stopRace() {
  if (raceRun && raceRun.timer) clearInterval(raceRun.timer);
  if (raceRun) raceRun.timer = null;
}

function startRace() {
  if (!raceRun) return;
  stopRace();
  resetRaceLanes();
  $("raceStatus").textContent = t("race.running");
  $("btnRaceStart").disabled = true;
  raceRun.timer = setInterval(raceTick, 30);
}

function openRace() {
  pause();
  stopRace();
  raceRun = prepareRace(baseArray);
  buildRaceLanes();
  resetRaceLanes();
  openDialog($("raceDialog"));
}

/* ------------------------------- Big-O Lab ------------------------------- */

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
}

function measureLabTiming(gen, input) {
  consume(gen, input);
  const times = [];
  for (let run = 0; run < 5; run++) {
    const start = performance.now();
    consume(gen, input);
    times.push(Math.max(0.001, performance.now() - start));
  }
  const center = median(times);
  const mean = times.reduce((sum, value) => sum + value, 0) / times.length;
  const variance =
    times.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, times.length - 1);
  const ci = (1.96 * Math.sqrt(variance)) / Math.sqrt(times.length);
  return { median: center, ci: Number.isFinite(ci) ? ci : 0 };
}

function computeBigO(sizes = LAB_SIZES, pattern = "random", metric = "ops") {
  const safeSizes = sizes.filter((size) => Number.isInteger(size) && size > 1);
  const results = ALGORITHM_DEFS.map((def) => {
    const points = safeSizes.map((size) => {
      const input = generateArray(size, pattern, `${state.seed || "lab"}-${size}`);
      const scan = scanRun(def.gen, input);
      let value = Math.max(1, scan.ops);
      let time = null;
      let ci = 0;
      if (metric === "time") {
        const timing = measureLabTiming(def.gen, input);
        time = timing.median;
        ci = timing.ci;
        value = Math.max(0.001, timing.median);
      }
      return {
        n: size,
        ops: scan.ops,
        compare: scan.compare,
        swap: scan.swap,
        write: scan.write,
        time,
        ci,
        value,
      };
    });
    return {
      id: def.id,
      name: def.name,
      theory: ALGORITHM_COMPLEXITY[def.id] || "",
      points,
      fit: fitPower(points.map((point) => ({ x: point.n, y: point.value }))),
    };
  });
  return { sizes: safeSizes, pattern, metric, results };
}

function drawBigOChart(data) {
  const canvas = $("labCanvas");
  if (!canvas || typeof canvas.getContext !== "function") return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  const pad = { left: 62, right: 20, top: 22, bottom: 44 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const values = data.results.flatMap((result) =>
    result.points.flatMap((point) => [
      point.value,
      Math.max(0.001, point.value - point.ci),
      point.value + point.ci,
    ]),
  );
  const minX = Math.log10(Math.min(...data.sizes));
  const maxX = Math.log10(Math.max(...data.sizes));
  const minY = Math.log10(Math.max(0.001, Math.min(...values)));
  const maxY = Math.log10(Math.max(0.001, Math.max(...values) * 1.06));
  const xFor = (n) =>
    pad.left + ((Math.log10(n) - minX) / Math.max(0.0001, maxX - minX)) * plotWidth;
  const yFor = (value) =>
    pad.top +
    (1 - (Math.log10(Math.max(0.001, value)) - minY) / Math.max(0.0001, maxY - minY)) * plotHeight;

  context.fillStyle = FRAME_COLORS.background;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "#2a3154";
  context.fillStyle = "#9aa3c7";
  context.lineWidth = 1;
  context.font = "12px system-ui, sans-serif";

  for (const n of data.sizes) {
    const x = xFor(n);
    context.beginPath();
    context.moveTo(x, pad.top);
    context.lineTo(x, pad.top + plotHeight);
    context.stroke();
    context.fillText(String(n), x - 8, height - 20);
  }
  for (let tick = 0; tick <= 4; tick++) {
    const ratio = tick / 4;
    const y = pad.top + plotHeight * ratio;
    context.beginPath();
    context.moveTo(pad.left, y);
    context.lineTo(pad.left + plotWidth, y);
    context.stroke();
    const value = 10 ** (maxY - (maxY - minY) * ratio);
    context.textAlign = "right";
    context.fillText(formatCompact(value), pad.left - 8, y + 4);
    context.textAlign = "left";
  }

  context.fillStyle = "#9aa3c7";
  context.fillText(t("lab.axisN"), pad.left + plotWidth / 2 - 32, height - 5);
  context.save();
  context.translate(14, pad.top + plotHeight / 2 + 22);
  context.rotate(-Math.PI / 2);
  context.fillText(data.metric === "time" ? t("lab.axisTime") : t("lab.axisOps"), 0, 0);
  context.restore();

  const maxN = Math.max(...data.sizes);
  const maxValue = Math.max(...values);
  const referenceScales = [
    { label: t("lab.quadratic"), fn: (n) => n * n, end: maxN * maxN },
    { label: t("lab.linearithmic"), fn: (n) => n * Math.log2(n), end: maxN * Math.log2(maxN) },
  ];
  context.strokeStyle = "#4b557c";
  context.setLineDash([6, 5]);
  referenceScales.forEach((reference, index) => {
    const scale = maxValue / Math.max(1, reference.end);
    context.beginPath();
    data.sizes.forEach((n, pointIndex) => {
      const x = xFor(n);
      const y = yFor(reference.fn(n) * scale);
      if (pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
    const endY = yFor(reference.fn(maxN) * scale);
    context.fillStyle = "#7f89b3";
    context.fillText(
      reference.label,
      pad.left + plotWidth - 58,
      Math.max(14, endY + (index === 0 ? -18 : 14)),
    );
  });
  context.setLineDash([]);

  const colors = ["#38bdf8", "#f43f5e", "#f59e0b", "#eab308", "#c084fc", "#22c55e"];
  data.results.forEach((result, index) => {
    const color = colors[index % colors.length];
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 2;
    context.beginPath();
    result.points.forEach((point, pointIndex) => {
      const x = xFor(point.n);
      const y = yFor(point.value);
      if (pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
    result.points.forEach((point) => {
      const x = xFor(point.n);
      const y = yFor(point.value);
      if (point.ci > 0) {
        const top = yFor(point.value + point.ci);
        const bottom = yFor(Math.max(0.001, point.value - point.ci));
        context.beginPath();
        context.moveTo(x, top);
        context.lineTo(x, bottom);
        context.moveTo(x - 4, top);
        context.lineTo(x + 4, top);
        context.moveTo(x - 4, bottom);
        context.lineTo(x + 4, bottom);
        context.stroke();
      }
      context.beginPath();
      context.arc(x, y, 3.2, 0, Math.PI * 2);
      context.fill();
    });
  });
}

function renderBigOTable() {
  if (!lastBigO) return;
  const data = lastBigO;
  const maxN = data.sizes[data.sizes.length - 1];
  const locale = state.lang === "es" ? "es" : "en";
  const fmt = (value) => Number(value).toLocaleString(locale);
  let html = `<div class="lab-table-wrap"><table class="bench-table">
    <thead><tr>
      <th>${t("lab.thAlgorithm")}</th>
      <th>${t("lab.thExponent")}</th>
      <th>${t("lab.thFit")}</th>
      <th>${t("lab.thTheory")}</th>
      <th>${t("lab.thValue", { n: maxN })}</th>
    </tr></thead><tbody>`;
  for (const result of data.results) {
    const point = result.points[result.points.length - 1];
    const value =
      data.metric === "time"
        ? `${point.time.toFixed(2)} ms${point.ci ? ` (${t("lab.thCi", { ci: point.ci.toFixed(2) })})` : ""}`
        : fmt(point.ops);
    html += `<tr>
      <td>${result.name}</td>
      <td class="num"><span class="fit-exponent">n^${result.fit.exponent.toFixed(2)}</span></td>
      <td class="num">${result.fit.r2.toFixed(3)}</td>
      <td>${result.theory}</td>
      <td class="num">${value}</td>
    </tr>`;
  }
  html += `</tbody></table></div><p class="bench-note">${t("lab.note", {
    sizes: data.sizes.join(", "),
    pattern: t(`pattern.${data.pattern}`),
  })}</p>`;
  $("labResults").innerHTML = html;
}

function renderBigO() {
  if (!lastBigO) return;
  drawBigOChart(lastBigO);
  renderBigOTable();
}

function runBigO() {
  const button = $("btnLabRun");
  const pattern = $("labPattern").value || "random";
  const metric = $("labMetric").value === "time" ? "time" : "ops";
  $("labStatus").textContent = t("lab.calculating");
  if (button) button.disabled = true;
  setTimeout(() => {
    lastBigO = computeBigO(LAB_SIZES, pattern, metric);
    renderBigO();
    $("labStatus").textContent = t("lab.done");
    if (button) button.disabled = false;
  }, 30);
}

function openLab() {
  pause();
  openDialog($("labDialog"));
  runBigO();
}

/* --------------------- Large array canvas renderer ----------------------- */

function updateLargeStats() {
  const container = $("largeStats");
  if (!container) return;
  if (!largeRun) {
    container.replaceChildren();
    return;
  }
  const stateLabel = t(`canvas.${largeRun.status}`);
  container.innerHTML = `
    <span>${t("canvas.frames")}: <b>${formatCompact(largeRun.frames)}</b></span>
    <span>${t("canvas.comparisons")}: <b>${formatCompact(largeRun.counters.compare)}</b></span>
    <span>${t("canvas.swaps")}: <b>${formatCompact(largeRun.counters.swap)}</b></span>
    <span>${t("canvas.writes")}: <b>${formatCompact(largeRun.counters.write)}</b></span>
    <span>${t("canvas.state")}: <b>${stateLabel}</b></span>
    <span>${t("canvas.note", {
      size: largeRun.array.length,
      pattern: t(`pattern.${largeRun.pattern}`),
    })}</span>`;
}

function drawLargeFrame() {
  if (!largeRun) return;
  drawFrameToCanvas($("largeCanvas"), largeRun.frame, { maxValue: LARGE_MAX_VALUE });
  updateLargeStats();
}

function cancelLargeTick() {
  if (!largeRun) return;
  if (largeRun.raf !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(largeRun.raf);
  }
  if (largeRun.timer) clearTimeout(largeRun.timer);
  largeRun.raf = null;
  largeRun.timer = null;
}

function stopLarge() {
  if (!largeRun) return;
  largeRun.running = false;
  cancelLargeTick();
  if (largeRun.status === "running") largeRun.status = "stopped";
  const button = $("btnCanvasStart");
  if (button) {
    button.textContent = t("canvas.start");
    button.dataset.icon = "play";
  }
  drawLargeFrame();
}

function resetLarge() {
  if (largeRun) {
    largeRun.running = false;
    cancelLargeTick();
  }
  const size = Number($("canvasSize").value) || 1000;
  const pattern = $("canvasPattern").value || "random";
  const array = generateArray(size, pattern, `${state.seed || "large"}-large-${size}`);
  largeRun = {
    array,
    pattern,
    gen: null,
    frame: makeFrame(array),
    frames: 0,
    counters: { compare: 0, swap: 0, write: 0 },
    running: false,
    done: false,
    status: "ready",
    raf: null,
    timer: null,
  };
  const button = $("btnCanvasStart");
  if (button) {
    button.textContent = t("canvas.start");
    button.dataset.icon = "play";
  }
  drawLargeFrame();
}

function scheduleLargeLoop() {
  if (!largeRun || !largeRun.running) return;
  if (typeof requestAnimationFrame === "function") {
    largeRun.raf = requestAnimationFrame(largeLoop);
  } else {
    largeRun.timer = setTimeout(() => largeLoop(performance.now()), 16);
  }
}

function largeLoop(now) {
  if (!largeRun || !largeRun.running) return;
  const speed = Number($("canvasSpeed").value) || 60;
  const budget = 1.5 + (speed / 100) * 14;
  const deadline = now + budget;
  let frame = largeRun.frame;
  let processed = 0;
  while (processed < 50_000) {
    if (processed > 0 && performance.now() >= deadline) break;
    const next = largeRun.gen.next();
    if (next.done) {
      largeRun.done = true;
      largeRun.running = false;
      largeRun.status = "sorted";
      break;
    }
    frame = next.value;
    largeRun.frames++;
    processed++;
    const ops = frameOps(frame);
    largeRun.counters.compare += ops.compare;
    largeRun.counters.swap += ops.swap;
    largeRun.counters.write += ops.write;
  }
  largeRun.frame = frame;
  drawLargeFrame();
  const button = $("btnCanvasStart");
  if (largeRun.done) {
    if (button) {
      button.textContent = t("canvas.start");
      button.dataset.icon = "play";
    }
  } else if (largeRun.running) {
    scheduleLargeLoop();
  }
}

function startLarge() {
  if (!largeRun) resetLarge();
  if (largeRun.running) {
    stopLarge();
    largeRun.status = "stopped";
    updateLargeStats();
    return;
  }
  if (largeRun.done) resetLarge();
  const def = ALGO_BY_NAME[$("canvasAlgo").value] || ALGO_BY_NAME["Quick Sort"];
  largeRun.gen = def.gen(largeRun.array.slice());
  largeRun.running = true;
  largeRun.done = false;
  largeRun.status = "running";
  const button = $("btnCanvasStart");
  if (button) {
    button.textContent = t("canvas.pause");
    button.dataset.icon = "pause";
  }
  updateLargeStats();
  scheduleLargeLoop();
}

function openCanvasLab() {
  pause();
  openDialog($("canvasDialog"));
  if (!largeRun || largeRun.array.length !== (Number($("canvasSize").value) || 1000)) {
    resetLarge();
  } else {
    drawLargeFrame();
  }
}

/* ------------------------------- GIF export ------------------------------ */

function downloadBlob(blob, name) {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sampleFrames(source, maxFrames) {
  if (source.length <= maxFrames) return source.slice();
  const sampled = [];
  for (let i = 0; i < maxFrames; i++) {
    sampled.push(source[Math.round((i * (source.length - 1)) / (maxFrames - 1))]);
  }
  return sampled;
}

function indexFrameForGif(frame, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  if (typeof canvas.getContext !== "function") return null;
  const context = canvas.getContext("2d");
  if (!context || typeof context.getImageData !== "function") return null;
  drawFrameToCanvas(canvas, frame, { maxValue: LARGE_MAX_VALUE });
  const pixels = context.getImageData(0, 0, width, height).data;
  const indexed = new Uint8Array(width * height);
  for (let i = 0; i < indexed.length; i++) {
    const key = `${pixels[i * 4]},${pixels[i * 4 + 1]},${pixels[i * 4 + 2]}`;
    indexed[i] = GIF_COLOR_KEY.get(key) ?? 0;
  }
  return indexed;
}

function lzwEncode(indices, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const bytes = [];
  let bitBuffer = 0;
  let bitCount = 0;
  let codeSize = minCodeSize + 1;
  let dictionary = new Map();
  let nextCode = endCode + 1;
  const emit = (code) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 255);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };
  emit(clearCode);
  if (!indices.length) {
    emit(endCode);
    if (bitCount > 0) bytes.push(bitBuffer & 255);
    return bytes;
  }
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const symbol = indices[i];
    const key = prefix * 256 + symbol;
    const found = dictionary.get(key);
    if (found !== undefined) {
      prefix = found;
      continue;
    }
    emit(prefix);
    if (nextCode < 4096) {
      dictionary.set(key, nextCode);
      nextCode++;
      if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
    } else {
      emit(clearCode);
      dictionary = new Map();
      nextCode = endCode + 1;
      codeSize = minCodeSize + 1;
    }
    prefix = symbol;
  }
  emit(prefix);
  emit(endCode);
  if (bitCount > 0) bytes.push(bitBuffer & 255);
  return bytes;
}

function encodeGifFromIndexed(indexedFrames, width, height, delayCs = 8) {
  const bytes = [];
  const pushWord = (value) => bytes.push(value & 255, (value >> 8) & 255);
  const pushString = (text) => {
    for (const character of text) bytes.push(character.charCodeAt(0));
  };
  pushString("GIF89a");
  pushWord(width);
  pushWord(height);
  bytes.push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) {
    const color = GIF_PALETTE[i] || [0, 0, 0];
    bytes.push(color[0], color[1], color[2]);
  }
  bytes.push(0x21, 0xff, 0x0b);
  pushString("NETSCAPE2.0");
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const indexed of indexedFrames) {
    bytes.push(0x21, 0xf9, 0x04, 0x04, delayCs & 255, (delayCs >> 8) & 255, 0x00, 0x00);
    bytes.push(0x2c);
    pushWord(0);
    pushWord(0);
    pushWord(width);
    pushWord(height);
    bytes.push(0x00, 0x08);
    const compressed = lzwEncode(indexed, 8);
    for (let offset = 0; offset < compressed.length; offset += 255) {
      const block = compressed.slice(offset, offset + 255);
      bytes.push(block.length, ...block);
    }
    bytes.push(0x00);
  }
  bytes.push(0x3b);
  return new Uint8Array(bytes);
}

function exportGif() {
  if (!frames.length) return;
  const button = $("btnGif");
  if (button) button.disabled = true;
  const width = 640;
  const height = 240;
  const sampled = sampleFrames(frames, 72);
  const indexedFrames = sampled
    .map((frame) => indexFrameForGif(frame, width, height))
    .filter(Boolean);
  if (!indexedFrames.length) {
    if (button) button.disabled = false;
    return;
  }
  const bytes = encodeGifFromIndexed(indexedFrames, width, height, 8);
  const def = ALGO_BY_NAME[algoSelect.value];
  downloadBlob(
    new Blob([bytes], { type: "image/gif" }),
    `algoviz-${def ? def.id : "sort"}-${state.seed}.gif`,
  );
  if (button) {
    button.disabled = false;
    flashButton(button, t("exportGif"));
  }
}

/* ------------------------------- Sonification ---------------------------- */

function ensureAudio() {
  if (audioContext || typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    audioContext = new AudioCtor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function applySoundButton() {
  const button = $("btnSound");
  if (!button) return;
  button.setAttribute("aria-pressed", state.sound ? "true" : "false");
  button.textContent = state.sound ? t("soundOn") : t("soundOff");
  button.dataset.icon = state.sound ? "volume" : "volume-off";
}

function toggleSound() {
  state.sound = !state.sound;
  if (state.sound) {
    const context = ensureAudio();
    if (context && context.state === "suspended") context.resume();
  }
  applySoundButton();
  savePrefs();
}

function sonifyFrame(frame) {
  if (!state.sound || !audioContext || !frame) return;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (now - lastToneAt < 45) return;
  lastToneAt = now;
  const focus = frame.compare?.[0] ?? frame.swap?.[0] ?? frame.write?.[0] ?? 0;
  const value = Number(frame.arr[focus]) || 50;
  const frequency = 180 + (value / LARGE_MAX_VALUE) * 620;
  try {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(0.035, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.055);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.06);
  } catch {
    /* audio is optional */
  }
}

/* ------------------------------ Challenge -------------------------------- */

function createChallenge(options = {}) {
  const seed = sanitizeSeed(options.seed) || newSeed();
  const random = mulberry32(hashSeed(`${seed}-challenge`));
  const def =
    (options.algoId && ALGO_BY_ID[options.algoId]) ||
    ALGORITHM_DEFS[Math.floor(random() * ALGORITHM_DEFS.length)];
  const size = Math.max(16, Math.min(28, Number(options.size) || 24));
  const pattern = PATTERN_KEYS.includes(options.pattern) ? options.pattern : "random";
  const array = generateArray(size, pattern, seed);
  const frames = [makeFrame(array), ...def.gen(array.slice())];
  return { def, array, frames, seed, pattern, size };
}

function renderChallengeFrame(frame) {
  const container = $("challengeViz");
  if (!container || !frame) return;
  const max = Math.max(...frame.arr, 1);
  if (container.children.length !== frame.arr.length) {
    container.replaceChildren();
    for (let i = 0; i < frame.arr.length; i++) {
      const bar = document.createElement("div");
      bar.className = "challenge-bar";
      container.appendChild(bar);
    }
  }
  const comparing = new Set(frame.compare || []);
  const swapping = new Set(frame.swap || []);
  const writing = new Set(frame.write || []);
  const sorted = new Set(frame.sorted || []);
  for (let i = 0; i < frame.arr.length; i++) {
    const bar = container.children[i];
    bar.style.height = `${(frame.arr[i] / max) * 100}%`;
    let className = "challenge-bar";
    if (sorted.has(i)) className += " sorted";
    else if (swapping.has(i)) className += " swap";
    else if (writing.has(i)) className += " write";
    else if (frame.pivot === i) className += " pivot";
    else if (comparing.has(i)) className += " compare";
    bar.className = className;
  }
}

function stopChallengeAnimation() {
  if (challengeTimer) clearInterval(challengeTimer);
  challengeTimer = null;
}

function startChallengeAnimation() {
  stopChallengeAnimation();
  if (!challenge) return;
  challengeIndex = 0;
  renderChallengeFrame(challenge.frames[0]);
  challengeTimer = setInterval(() => {
    if (!challenge) return;
    challengeIndex = (challengeIndex + 1) % challenge.frames.length;
    renderChallengeFrame(challenge.frames[challengeIndex]);
  }, 90);
}

function buildChallengeChoices() {
  const container = $("challengeChoices");
  if (!container) return;
  container.replaceChildren();
  for (const def of ALGORITHM_DEFS) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = def.name;
    button.dataset.algoId = def.id;
    button.addEventListener("click", () => answerChallenge(def.id));
    container.appendChild(button);
  }
}

function answerChallenge(algoId) {
  if (!challenge) return;
  stopChallengeAnimation();
  const correct = algoId === challenge.def.id;
  const container = $("challengeChoices");
  for (const button of container.children) {
    button.disabled = true;
    if (button.dataset.algoId === challenge.def.id) button.classList.add("correct");
    else if (button.dataset.algoId === algoId) button.classList.add("wrong");
  }
  const result = $("challengeResult");
  result.textContent = t(correct ? "challenge.correct" : "challenge.wrong", {
    name: challenge.def.name,
  });
  result.className = `challenge-result ${correct ? "correct" : "wrong"}`;
  renderChallengeFrame(challenge.frames[challenge.frames.length - 1]);
}

function openChallenge(options = {}) {
  pause();
  challenge = createChallenge(options);
  buildChallengeChoices();
  const result = $("challengeResult");
  result.textContent = "";
  result.className = "challenge-result";
  openDialog($("challengeDialog"));
  startChallengeAnimation();
}

function buildChallengeUrl() {
  if (!challenge) return location.href.split(/[?#]/)[0];
  const params = new URLSearchParams();
  params.set("challenge", "1");
  params.set("algo", challenge.def.id);
  params.set("size", String(challenge.size));
  params.set("pattern", challenge.pattern);
  params.set("seed", challenge.seed);
  params.set("lang", state.lang);
  return `${location.href.split(/[?#]/)[0]}?${params.toString()}`;
}

function shareChallenge() {
  const url = buildChallengeUrl();
  copyText(url, () => flashButton($("btnChallengeShare"), t("challenge.shareCopied")));
}

/* -------------------------- Embed and classroom -------------------------- */

function currentAlgorithmId() {
  const def = ALGO_BY_NAME[algoSelect.value];
  return def ? def.id : "bubble";
}

function buildEmbedUrl() {
  const params = new URLSearchParams();
  params.set("embed", "1");
  params.set("algo", currentAlgorithmId());
  params.set("size", String(sizeSlider.value));
  params.set("speed", String(speedSlider.value));
  params.set("pattern", patternSelect.value);
  params.set("seed", state.seed);
  params.set("lang", state.lang);
  if (baseEdited) params.set("values", baseArray.join("."));
  if (idx > 0) params.set("step", String(idx));
  return `${location.href.split(/[?#]/)[0]}?${params.toString()}`;
}

function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildEmbedSnippet() {
  const url = buildEmbedUrl();
  const escaped = escapeAttribute(url);
  const componentBase = escapeAttribute(location.href.split(/[?#]/)[0]);
  return [
    `<!-- iframe -->`,
    `<iframe src="${escaped}" width="100%" height="520" loading="lazy" title="AlgoViz" style="border:0;border-radius:16px"></iframe>`,
    ``,
    `<!-- web component (load embed.js once) -->`,
    `<algoviz-embed src="${escaped}"></algoviz-embed>`,
    `<script src="${componentBase.replace(/index\.html$/, "")}embed.js"></script>`,
  ].join("\n");
}

function openEmbed() {
  pause();
  const code = $("embedCode");
  if (code) code.value = buildEmbedSnippet();
  openDialog($("embedDialog"));
}

function copyEmbed() {
  const code = $("embedCode");
  if (!code) return;
  copyText(code.value, () => flashButton($("btnEmbedCopy"), t("copied")));
}

function buildClassroomUrl(options = {}) {
  const def = ALGO_BY_ID[options.algoId] || ALGO_BY_NAME[algoSelect.value] || ALGO_BY_ID.bubble;
  const params = new URLSearchParams();
  params.set("classroom", "1");
  params.set("preset", sanitizeLabel(options.title, t("classroom.defaultTitle")));
  params.set("algo", def.id);
  params.set("size", String(clampInt(options.size, 8, 120) ?? sizeSlider.value));
  params.set("pattern", PATTERN_KEYS.includes(options.pattern) ? options.pattern : "random");
  params.set("speed", String(clampInt(options.speed, 0, 100) ?? speedSlider.value));
  params.set("seed", sanitizeSeed(options.seed) || state.seed || newSeed());
  params.set("lang", state.lang);
  return `${location.href.split(/[?#]/)[0]}?${params.toString()}`;
}

function updateClassroomBanner() {
  const banner = $("classroomBanner");
  if (!banner) return;
  banner.hidden = !state.classroom;
  if (!state.classroom) return;
  const title = $("classroomBannerTitle");
  if (title) title.textContent = state.classroom.title;
  const meta = $("classroomBannerMeta");
  if (meta) {
    meta.textContent = t("classroom.bannerMeta", {
      algorithm: algoSelect.value,
      size: sizeSlider.value,
      pattern: t(`pattern.${patternSelect.value}`),
    });
  }
}

function applyMode() {
  if (typeof document === "undefined" || !document.body) return;
  document.body.classList.toggle("embed-mode", state.embed);
  document.body.classList.toggle("classroom-mode", Boolean(state.classroom));
  for (const element of [algoSelect, sizeSlider, patternSelect]) {
    if (element) element.disabled = Boolean(state.classroom);
  }
  updateClassroomBanner();
  const openLink = $("embedOpen");
  if (openLink) {
    openLink.hidden = !state.embed;
    if (state.embed) {
      const url = new URL(location.href);
      url.searchParams.delete("embed");
      openLink.href = url.toString();
    }
  }
}

function openClassroom() {
  pause();
  const title = $("classroomTitle");
  if (title) title.value = t("classroom.defaultTitle");
  const algo = $("classroomAlgo");
  if (algo) algo.value = algoSelect.value;
  const size = $("classroomSize");
  if (size) size.value = String(sizeSlider.value);
  const pattern = $("classroomPattern");
  if (pattern) pattern.value = patternSelect.value;
  const link = $("classroomLink");
  if (link) link.value = "";
  const status = $("classroomStatus");
  if (status) status.textContent = "";
  openDialog($("classroomDialog"));
}

function createClassroomLink() {
  const link = $("classroomLink");
  if (!link) return;
  const def = ALGO_BY_NAME[$("classroomAlgo").value];
  link.value = buildClassroomUrl({
    title: $("classroomTitle").value,
    algoId: def ? def.id : currentAlgorithmId(),
    size: $("classroomSize").value,
    pattern: $("classroomPattern").value,
    speed: speedSlider.value,
    seed: state.seed,
  });
  const status = $("classroomStatus");
  if (status) status.textContent = t("classroom.created");
}

function copyClassroomLink() {
  const link = $("classroomLink");
  if (link) copyText(link.value, () => flashButton($("btnClassroomCopy"), t("copied")));
}

function exitClassroom() {
  state.classroom = null;
  applyMode();
  updateUrl();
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
  for (const select of [$("labPattern"), $("canvasPattern"), $("classroomPattern")]) {
    if (!select) continue;
    for (const option of select.children) {
      option.textContent = t(`pattern.${option.value}`);
    }
  }

  const playButton = $("btnPlay");
  if (playButton) {
    playButton.textContent = timer ? t("pause") : t("play");
    playButton.dataset.icon = timer ? "pause" : "play";
  }
  for (const bar of bars) {
    bar.setAttribute("aria-label", t("viz.barLabel", { index: Number(bar.dataset.index) + 1 }));
    const value = Number(bar.getAttribute("aria-valuenow"));
    if (Number.isFinite(value)) {
      bar.setAttribute("aria-valuetext", t("viz.barValue", { value }));
    }
  }
  const langButton = $("btnLang");
  if (langButton) {
    const targetLanguage = nextLanguage(state.lang);
    const targetLabel = LANGUAGE_NAMES[targetLanguage] || targetLanguage;
    langButton.textContent = targetLanguage.toUpperCase();
    langButton.title = `${t("switchLanguage")} (${targetLabel})`;
    langButton.setAttribute("aria-label", `${t("switchLanguage")} (${targetLabel})`);
  }
  setState(state.stateKey);
  applySoundButton();
  if (lastBenchmarkMeta) renderBenchmark();
  if (lastBigO) {
    renderBigO();
    $("labStatus").textContent = t("lab.done");
  }
  if (raceRun) {
    const done = raceRun.lanes.every((lane) => lane.done);
    $("raceStatus").textContent = t(
      raceRun.timer ? "race.running" : done ? "race.done" : "race.ready",
    );
    $("btnRaceStart").textContent = t(done ? "race.again" : "race.start");
  }
  if (largeRun) {
    updateLargeStats();
    const largeButton = $("btnCanvasStart");
    if (largeButton) {
      largeButton.textContent = t(largeRun.running ? "canvas.pause" : "canvas.start");
      largeButton.dataset.icon = largeRun.running ? "pause" : "play";
    }
  }
  updateClassroomBanner();
  if (typeof document.dispatchEvent === "function" && typeof CustomEvent === "function") {
    document.dispatchEvent(new CustomEvent("algoviz:language", { detail: { lang: state.lang } }));
  }
  if (frames.length) render(frames[idx]);
}

function setLanguage(next) {
  state.lang = normalizeLanguage(next) || "en";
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

function fillSelect(select, values, labeler = (value) => value) {
  if (!select || select.children.length) return;
  for (const value of values) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = labeler(value);
    select.appendChild(option);
  }
}

function setupDialogs() {
  if (typeof document.querySelectorAll === "function") {
    for (const button of document.querySelectorAll("[data-close-dialog]")) {
      button.addEventListener("click", () => closeDialog($(button.dataset.closeDialog)));
    }
  }
  const handlers = {
    raceDialog: stopRace,
    canvasDialog: stopLarge,
    challengeDialog: stopChallengeAnimation,
  };
  for (const [id, handler] of Object.entries(handlers)) {
    const dialog = $(id);
    if (!dialog || typeof dialog.addEventListener !== "function") continue;
    dialog.addEventListener("close", handler);
    dialog.addEventListener("cancel", handler);
  }
}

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
  $("btnGif").addEventListener("click", exportGif);
  $("btnRace").addEventListener("click", openRace);
  $("btnRaceStart").addEventListener("click", startRace);
  $("btnLab").addEventListener("click", openLab);
  $("btnLabRun").addEventListener("click", runBigO);
  $("btnCanvasLab").addEventListener("click", openCanvasLab);
  $("btnCanvasStart").addEventListener("click", startLarge);
  $("btnCanvasReset").addEventListener("click", resetLarge);
  $("btnChallenge").addEventListener("click", () => openChallenge());
  $("btnChallengeAgain").addEventListener("click", () => openChallenge());
  $("btnChallengeShare").addEventListener("click", shareChallenge);
  $("btnEmbed").addEventListener("click", openEmbed);
  $("btnEmbedCopy").addEventListener("click", copyEmbed);
  $("btnClassroom").addEventListener("click", openClassroom);
  $("btnClassroomCreate").addEventListener("click", createClassroomLink);
  $("btnClassroomCopy").addEventListener("click", copyClassroomLink);
  $("btnExitClassroom").addEventListener("click", exitClassroom);
  $("btnSound").addEventListener("click", toggleSound);
  $("canvasSpeed").addEventListener("input", () => {
    $("canvasSpeedVal").textContent = $("canvasSpeed").value;
  });
  $("canvasAlgo").addEventListener("change", resetLarge);
  $("canvasSize").addEventListener("change", resetLarge);
  $("canvasPattern").addEventListener("change", resetLarge);
  $("labPattern").addEventListener("change", () => {
    if (lastBigO) runBigO();
  });
  $("labMetric").addEventListener("change", () => {
    if (lastBigO) runBigO();
  });
  $("btnLang").addEventListener("click", () => {
    setLanguage(nextLanguage(state.lang));
  });
  setupDialogs();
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

  // Keyboard shortcuts (ignored while typing in a control, editing a bar or
  // interacting with a modal).
  document.addEventListener("keydown", (event) => {
    const target = event.target || {};
    const tag = target.tagName || "";
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tag)) return;
    if (target.closest && target.closest("#viz")) return;
    if (typeof document.querySelector === "function" && document.querySelector("dialog[open]")) {
      return;
    }
    if (event.code === "KeyS") {
      event.preventDefault();
      toggleSound();
    } else if (event.code === "Space") {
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
  fillSelect($("labPattern"), PATTERN_KEYS, (key) => t(`pattern.${key}`));
  fillSelect($("canvasPattern"), PATTERN_KEYS, (key) => t(`pattern.${key}`));
  fillSelect(
    $("canvasAlgo"),
    ALGORITHM_DEFS.map((def) => def.name),
  );
  fillSelect($("canvasSize"), LARGE_SIZES);
  fillSelect(
    $("classroomAlgo"),
    ALGORITHM_DEFS.map((def) => def.name),
  );
  fillSelect($("classroomSize"), [16, 24, 32, 40, 60, 80, 100, 120]);
  fillSelect($("classroomPattern"), PATTERN_KEYS, (key) => t(`pattern.${key}`));
  $("canvasAlgo").value = "Quick Sort";
  $("canvasSize").value = "1000";

  const prefs = loadPrefs() || {};
  const url = parseUrlState();
  state.lang = url.lang || normalizeLanguage(prefs.lang) || detectLang();
  state.seed = url.seed || sanitizeSeed(prefs.seed) || newSeed();
  state.showCode = typeof prefs.showCode === "boolean" ? prefs.showCode : true;
  state.sound = prefs.sound === true;
  state.embed = Boolean(url.embed);
  state.classroom = url.classroom ? { title: url.preset || t("classroom.defaultTitle") } : null;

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
  applyMode();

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

  if (url.challenge && !url.classroom) {
    setTimeout(() => {
      openChallenge({
        algoId: url.algo,
        size: url.size || 24,
        pattern: url.pattern || "random",
        seed: state.seed,
      });
    }, 120);
  }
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
    registerAlgorithm,
    buildShareUrl,
    buildEmbedUrl,
    buildEmbedSnippet,
    buildClassroomUrl,
    openEmbed,
    openClassroom,
    generateArray,
    prepareRace,
    computeBigO,
    createChallenge,
    encodeGif: encodeGifFromIndexed,
    openRace,
    startRace,
    openLab,
    openCanvasLab,
    openChallenge,
    toggleSound,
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
    get race() {
      return raceRun;
    },
    get bigO() {
      return lastBigO;
    },
    get large() {
      return largeRun;
    },
    get challenge() {
      return challenge;
    },
    get sound() {
      return state.sound;
    },
    get languageCodes() {
      return LANGUAGE_CODES.slice();
    },
    get embed() {
      return state.embed;
    },
    get classroom() {
      return state.classroom ? { ...state.classroom } : null;
    },
  };
}
