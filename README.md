<div align="center">

# ⚡ AlgoViz

**See sorting algorithms think.**

Step through every comparison, rewind, scrub the timeline, drag bars to change the input, and benchmark all algorithms on the same data. Zero runtime dependencies. Fully offline.

[**▶ Live demo**](https://jmarc9901.github.io/algoviz/) · [Features](#features) · [Quick start](#quick-start) · [How it works](#how-it-works) · [Roadmap](#roadmap) · [Español](README.es.md)

[![CI](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml/badge.svg)](https://github.com/jmarc9901/algoviz/actions/workflows/ci.yml)
[![Deploy](https://github.com/jmarc9901/algoviz/actions/workflows/deploy.yml/badge.svg)](https://github.com/jmarc9901/algoviz/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](package.json)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

<img src="demo.gif" alt="AlgoViz animating Quick Sort with comparison and pivot highlights" width="900" />

</div>

## Why AlgoViz?

Most sorting visualizers only show bars moving. AlgoViz is built to answer _questions_:

- **“What exactly happened in step 431?”** Rewind, scrub and inspect every comparison, swap and write.
- **“What if this value were different?”** Drag any bar and the algorithm re-runs on the new input.
- **“Which algorithm is actually better here?”** Benchmark every algorithm on the _same_ data, including your manual edits.
- **“Why is Quick Sort slow on sorted data?”** Load the `sorted` or `reversed` pattern and watch the worst case happen.

No build step is required to use it. Open `index.html` and it runs.

## Features

- 🎞️ **Frame-accurate animation** — play, pause, step forward, step backward and scrub the timeline.
- ✏️ **Editable input** — drag any bar up or down; frames are rebuilt on release.
- 📊 **Honest benchmark** — comparisons, swaps, writes and median runtime for all algorithms on the current data.
- 🎲 **Five data patterns** — random, nearly sorted, reversed, few unique values and already sorted.
- 🎚️ **Adjustable size and speed** — 8–120 elements, live speed changes without restarting.
- ⌨️ **Keyboard shortcuts** — `Space`, `←`, `→`, `Home`, `End`.
- 🧩 **Scriptable** — `window.AlgoViz` exposes `seek`, `play`, `pause`, `reset` and `benchmark`.
- 📱 **Responsive and accessible** — mobile layout, focus styles and `prefers-reduced-motion` support.
- 📴 **Offline by design** — plain HTML, CSS and JavaScript; no runtime dependencies, no network calls.

## Quick start

### Option A — just open it

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
start index.html      # Windows
open index.html       # macOS
xdg-open index.html   # Linux
```

### Option B — local development server

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
npm install
npm run dev
```

Then open <http://localhost:8000>.

> The app itself has **zero runtime dependencies**. npm is only used for linting, formatting, tests and the static build.

## Scripts

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Serve the project locally on port 8000          |
| `npm test`             | Run the algorithm, timeline and benchmark tests |
| `npm run test:watch`   | Re-run tests on change                          |
| `npm run lint`         | Lint JavaScript with ESLint                     |
| `npm run format`       | Format the repo with Prettier                   |
| `npm run format:check` | Verify formatting (used by CI)                  |
| `npm run build`        | Build the static site into `dist/`              |

## Keyboard shortcuts

| Key     | Action                  |
| ------- | ----------------------- |
| `Space` | Play / pause            |
| `→`     | Next frame              |
| `←`     | Previous frame          |
| `Home`  | Jump to the first frame |
| `End`   | Jump to the last frame  |

Shortcuts are ignored while a form control has focus.

## How it works

```
app.js
├── algorithms/      generator functions (pure, no DOM)
│   ├── bubbleSort
│   ├── selectionSort
│   ├── insertionSort
│   ├── mergeSort
│   ├── quickSort
│   └── heapSort
├── frames           { arr, compare, swap, write, pivot, sorted }
├── prefix table     O(1) seek + consistent counters
├── animator         updates cached DOM bars in place
└── benchmark        reuses the same generators for ops + timing
```

Each algorithm is a **generator** that yields immutable frames. The animator never mutates algorithm state: it only renders the current frame. Because every frame is precomputed, the timeline can jump anywhere and counters remain exact.

A prefix table stores the operation counts after each frame, so scrubbing to frame _k_ is `O(1)` instead of replaying _k_ frames.

### Frame contract

```js
{
  arr: number[],        // snapshot of the array
  compare: [i, j] | null,
  swap: [i, j] | null,
  write: number[] | null,
  pivot: number | null,
  sorted: number[]
}
```

Every frame emitted by a generator is a **valid permutation** of the input. Merge Sort commits each merged block atomically and counts element writes, so no frame ever shows duplicated or missing bars.

### Add an algorithm

1. Write a generator in `app.js` that yields `makeFrame(arr, { ... })`.
2. Add it to the `ALGORITHMS` map.
3. Add a test case to `tests/algoviz.test.mjs` (the existing loop covers every entry automatically).
4. Run `npm test` and `npm run lint`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide.

## Algorithms

| Algorithm      | Best       | Average    | Worst      | Space    | Stable | Notes                                   |
| -------------- | ---------- | ---------- | ---------- | -------- | ------ | --------------------------------------- |
| Bubble Sort    | O(n)       | O(n²)      | O(n²)      | O(1)     | Yes    | Early exit when no swaps occur          |
| Selection Sort | O(n²)      | O(n²)      | O(n²)      | O(1)     | No     | Always performs n−1 passes              |
| Insertion Sort | O(n)       | O(n²)      | O(n²)      | O(1)     | Yes    | Adjacent-swap variant for valid frames  |
| Merge Sort     | O(n log n) | O(n log n) | O(n log n) | O(n)     | Yes    | Commits each merged block atomically    |
| Quick Sort     | O(n log n) | O(n log n) | O(n²)      | O(log n) | No     | Lomuto partition, last element as pivot |
| Heap Sort      | O(n log n) | O(n log n) | O(n log n) | O(1)     | No     | Binary max-heap, in place               |

## Benchmark methodology

The benchmark is intentionally conservative:

- **Same input for every algorithm** — the current array, including manual edits and the selected pattern.
- **Deterministic operation counts** — comparisons, swaps and writes are derived from the frames, not from timers.
- **Median runtime** — each algorithm is warmed up once, then timed over repeated runs; the median is reported.
- **Honest highlight** — the highlighted row has the _fewest operations_, which is deterministic. The ⚡ marker shows the lowest measured time, which is only indicative.

Runtime at small `n` is dominated by allocation and JIT noise, so treat the millisecond column as a rough signal, not a benchmark suite.

## Project structure

```
algoviz/
├── index.html              # UI
├── styles.css              # dark theme + responsive layout
├── app.js                  # algorithms, animation, benchmark, API
├── favicon.svg             # icon
├── demo.gif                # README hero animation
├── screenshot.png          # desktop screenshot
├── screenshot-mobile.png   # mobile screenshot
├── tests/
│   ├── algoviz.test.mjs    # node:test suite
│   └── dom-stub.mjs        # minimal DOM used to run app.js in Node
├── scripts/
│   ├── build.mjs           # copy static files into dist/
│   └── serve.mjs           # zero-dependency dev server
└── .github/workflows/      # CI + GitHub Pages deployment
```

## Roadmap

- [x] Step backward and timeline scrubbing
- [x] Benchmark on the current array and pattern
- [x] Stable drag editing with in-place DOM updates
- [x] Tests, linting, formatting and CI
- [x] Automatic GitHub Pages deployment
- [ ] Racing mode: run multiple algorithms side by side
- [ ] Big-O Lab: empirical complexity curves on a log-log scale
- [ ] Synchronized pseudocode, pointers and variable inspector
- [ ] English/Spanish UI with a language toggle
- [ ] Sonification (pitch mapped to bar value)
- [ ] PWA install + service worker
- [ ] Canvas renderer for 1,000+ elements
- [ ] Embeddable `<iframe>` widget for blogs and classrooms

See [ROADMAP.md](ROADMAP.md) for details and priorities.

## Deployment

The site is a static bundle. CI builds it into `dist/` and deploys it to GitHub Pages on every push to `main`.

To enable it in your fork:

1. Go to **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. Push to `main` or run the **Deploy to GitHub Pages** workflow manually.

## Contributing

Contributions are welcome — especially new algorithms, additional data patterns and accessibility fixes.

- Read [CONTRIBUTING.md](CONTRIBUTING.md).
- Follow the [Code of Conduct](CODE_OF_CONDUCT.md).
- Open an issue with the provided templates.
- Run `npm test`, `npm run lint` and `npm run format:check` before opening a PR.

## License

[MIT](LICENSE) © Juan Marcos
