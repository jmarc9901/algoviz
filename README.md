<div align="center">

# ⚡ AlgoViz

**See sorting algorithms think.**

Step through every comparison, race algorithms side by side, fit their Big-O growth, stream 1,000+ elements, export GIFs, inspect pseudocode and benchmark everything on the same data. Zero runtime dependencies. Installable and fully offline.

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

- **“What exactly happened in step 431?”** Rewind, scrub, inspect the highlighted pseudocode line and the algorithm variables (`i`, `j`, `pivot`, `min`, recursion depth…).
- **“What if this value were different?”** Drag any bar — or edit it with the keyboard — and the run is rebuilt on the new input.
- **“Which algorithm is actually better here?”** Benchmark every algorithm on the _same_ data, including your manual edits.
- **“Why is Quick Sort slow on sorted data?”** Load the `sorted` or `reversed` pattern and watch the worst case happen.
- **“Can I share this exact moment?”** Copy a seeded URL that reproduces the array and the current step.

No build step is required to use it. Open `index.html` and it runs. Install it from the browser for a real offline PWA.

## Features

- 🎞️ **Frame-accurate animation** — play, pause, step forward, step backward and scrub the timeline.
- 🧠 **Synchronized pseudocode + variable inspector** — every frame carries its active line and loop/recursion variables.
- ✏️ **Editable input** — drag any bar up or down, or focus a bar and use the keyboard.
- 📊 **Honest benchmark** — comparisons, swaps, writes and median runtime for all algorithms on the current data.
- 🏁 **Racing mode** — six algorithms advance by operations on the same array, with live progress and a finish-order leaderboard.
- 📈 **Big-O Lab** — multi-size measurements, log-log curves, fitted exponents, R², theoretical overlays and 95% confidence intervals.
- ⚡ **Streaming canvas** — render `500`, `1,000` or `2,000` elements with lazily generated frames and a simplified transport.
- 🎞️ **GIF export** — record the current run as an animated GIF with a built-in, dependency-free encoder.
- 🔊 **Sonification** — map values to pitch with a persistent mute toggle (`S`).
- 🎯 **Challenge mode** — seeded “guess the algorithm” quizzes with shareable links.
- 🎲 **Five data patterns** — random, nearly sorted, reversed, few unique values and already sorted.
- 🌱 **Seeded, shareable state** — `?algo=quick&size=48&pattern=reversed&seed=demo42&step=120` restores the exact run.
- 🌍 **English / Spanish UI** — auto-detects the browser language, remembers your choice and updates the URL.
- 🎚️ **Adjustable size and speed** — 8–120 elements in the timeline view, plus a 2,000-element canvas lab.
- ⌨️ **Keyboard shortcuts** — `Space`, `←`, `→`, `Home`, `End`, `S`; arrow keys edit bars when the visualization is focused.
- ♿ **Accessibility pass** — ARIA live status, slider semantics on bars, skip link, visible focus and color-independent patterns.
- 📴 **Offline PWA** — manifest + service worker; install it and run without a network connection.
- 🖼️ **PNG and GIF export** — download a crisp 2× still or the full run.
- 🧩 **Scriptable** — `window.AlgoViz` exposes animation, benchmark, racing, Big-O, challenge and export helpers.
- 📱 **Responsive** — desktop and mobile layouts, with `prefers-reduced-motion` support.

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

> The app itself has **zero runtime dependencies**. npm is only used for linting, formatting, tests and the static build. The service worker is enabled on `localhost` and HTTPS; opening `index.html` directly still works.

## Scripts

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Serve the project locally on port 8000                          |
| `npm test`             | Run algorithm, timeline, URL, i18n, accessibility and PWA tests |
| `npm run test:watch`   | Re-run tests on change                                          |
| `npm run lint`         | Lint JavaScript with ESLint                                     |
| `npm run format`       | Format the repo with Prettier                                   |
| `npm run format:check` | Verify formatting (used by CI)                                  |
| `npm run build`        | Build the static site into `dist/`                              |

## Keyboard shortcuts

| Key                        | Action                                 |
| -------------------------- | -------------------------------------- |
| `Space`                    | Play / pause                           |
| `→` / `←`                  | Next / previous frame                  |
| `Home` / `End`             | Jump to the first / last frame         |
| `S`                        | Toggle sonification                    |
| `←` / `→` on a focused bar | Select the previous / next bar         |
| `↑` / `↓` on a focused bar | Increase / decrease the bar value by 1 |
| `Shift` + `↑` / `↓`        | Change the value by 5                  |
| `PageUp` / `PageDown`      | Change the value by 10                 |

Global shortcuts are ignored while a form control has focus. When a bar has focus, the arrow keys belong to the bar editor.

## Shareable state

The URL is a complete description of the current run:

```text
?algo=quick&size=48&pattern=reversed&seed=demo42&speed=60&lang=en&step=120
```

- `algo` — `bubble`, `selection`, `insertion`, `merge`, `quick` or `heap`.
- `size` — 8–120.
- `pattern` — `random`, `nearly`, `reversed`, `few` or `sorted`.
- `seed` — any 1–32 character string. The same seed always produces the same array.
- `speed` — 0–100.
- `lang` — `en` or `es`.
- `step` — optional frame index to open at.
- `values` — optional dot-separated array, added automatically when you manually edit bars so the shared URL reproduces those edits exactly.

Click **Share** to copy the current URL. Preferences are also stored in `localStorage`, so the app remembers your language, algorithm, size, speed, pattern and code-panel state.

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
├── ALGORITHM_DEFS   id, display name, pseudocode, generator
├── frames           { arr, compare, swap, write, pivot, sorted, line, vars }
├── prefix table     O(1) seek + consistent counters
├── animator         updates cached DOM bars in place
├── inspector        highlights pseudocode and renders variables
├── benchmark        reuses the same generators for ops + timing
├── race             operation-based lanes and leaderboard
├── Big-O Lab        multi-size fits, confidence intervals and log-log canvas
├── large canvas     lazy/streaming frames for 1,000–2,000 elements
├── GIF encoder      GIF89a + LZW, no runtime dependency
└── challenge        seeded quiz and shareable links
```

Each algorithm is a **generator** that yields immutable frames. The animator never mutates algorithm state: it only renders the current frame. Because every frame is precomputed, the timeline can jump anywhere and counters remain exact.

A prefix table stores the operation counts after each frame, so scrubbing to frame _k_ is `O(1)` instead of replaying _k_ frames. The same generators power the benchmark, so the operation counts in the table match what you see in the animation.

### Frame contract

```js
{
  arr: number[],        // snapshot of the array
  compare: [i, j] | null,
  swap: [i, j] | null,
  write: number[] | null,
  pivot: number | null,
  sorted: number[],
  line: number | null,  // active pseudocode line
  vars: object | null   // i, j, pivot, min, depth, writes…
}
```

Every frame emitted by a generator is a **valid permutation** of the input. Merge Sort commits each merged block atomically and counts element writes, so no frame ever shows duplicated or missing bars.

### Add an algorithm

1. Write a generator in `app.js` that yields `makeFrame(arr, { ..., line, vars })`.
2. Add an entry to `ALGORITHM_DEFS` with an `id`, display name, pseudocode array and generator.
3. Add a test case to `tests/algoviz.test.mjs` (the existing loop covers every entry automatically).
4. Update the algorithm table in both READMEs.
5. Run `npm test`, `npm run lint` and `npm run format:check`.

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

## Labs and exports

- **Race mode** runs all six algorithms on the same array and advances each lane by the same number of operations, so the leaderboard reflects the work done rather than frame granularity.
- **Big-O Lab** samples the selected pattern at `32`, `64`, `128` and `256` elements. It fits `log(value) = a + b·log(n)`, reports the empirical exponent and R², and can switch from deterministic operations to median runtime with a 95% confidence interval.
- **Large canvas** streams frames lazily into a `<canvas>` for `500`, `1,000` or `2,000` elements. There is no full timeline in this mode, so seeking is replaced by play/pause and reset.
- **GIF export** samples up to 72 frames, renders a 640×240 animation and encodes it locally with a small GIF89a/LZW writer. Nothing is uploaded.
- **Challenge mode** creates a seeded quiz, hides the algorithm name during the animation and can copy a link that reopens the same challenge.
- **Sonification** is optional and off by default; when enabled, comparisons and swaps produce short tones mapped from the active value.

<p align="center">
  <img src="screenshot-lab.png" alt="AlgoViz Big-O Lab showing log-log curves, fitted exponents and a comparison table" width="900" />
</p>

## Accessibility

- The status region uses `role="status"` / `aria-live="polite"` and only announces meaningful state changes (ready, running, paused, sorted).
- Every bar is a slider with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a readable value text.
- Focus a bar and use `←`/`→` to move, `↑`/`↓` to edit, `Shift` for ±5 and `PageUp`/`PageDown` for ±10.
- Highlight states use both colour and a distinct pattern, so they remain distinguishable in grayscale and for colour-vision deficiencies.
- A skip link, visible focus rings and `prefers-reduced-motion` support are included.

## Install as an app

When served over HTTPS (or `localhost`), AlgoViz registers a service worker and becomes installable:

- **Chrome/Edge:** use the install icon in the address bar or the **Install** button in the toolbar.
- **Android:** “Add to Home screen”.
- **iOS Safari:** Share → “Add to Home Screen”.

The app shell is cached for offline use; asset updates are fetched in the background and applied on the next load.

## Project structure

```
algoviz/
├── index.html              # UI and metadata
├── styles.css              # dark theme, responsive layout, patterns
├── app.js                  # algorithms, animation, i18n, labs, exports
├── sw.js                   # offline service worker
├── manifest.webmanifest    # PWA manifest
├── favicon.svg             # vector icon
├── icon-192.png            # PWA icon
├── icon-512.png            # PWA icon
├── demo.gif                # README hero animation
├── screenshot.png          # desktop screenshot
├── screenshot-mobile.png   # mobile screenshot
├── screenshot-lab.png      # Big-O Lab screenshot
├── tests/
│   ├── algoviz.test.mjs    # algorithms, frames, URL, i18n, labs, exports
│   ├── pwa.test.mjs        # manifest, service-worker assets and phase 2 wiring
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
- [x] English/Spanish UI with language detection and toggle
- [x] Seeded URL state and shareable links
- [x] `localStorage` preferences
- [x] Accessibility pass and keyboard bar editing
- [x] PWA manifest, service worker and install flow
- [x] Synchronized pseudocode and variable inspector
- [x] PNG export
- [x] Racing mode with operation-based lanes and a leaderboard
- [x] Big-O Lab with empirical curves, fits and confidence intervals
- [x] Streamed canvas renderer for 1,000–2,000 elements
- [x] GIF export with a built-in encoder
- [x] Sonification with a persistent mute toggle
- [x] Shareable challenge links and quiz mode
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
