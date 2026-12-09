# Roadmap

This roadmap is intentionally opinionated: the goal is not to add more algorithms, but to make AlgoViz a genuinely useful, shareable tool.

Priorities are based on **impact × effort** and on what is defensible against the many existing sorting visualizers.

## Phase 0 — Credibility ✅

- [x] Fix benchmark overflow and unstable timing.
- [x] Fix drag interaction and pointer capture.
- [x] Benchmark the current array and selected pattern.
- [x] Reversible timeline with scrubbing.
- [x] Tests, linting, formatting and CI.
- [x] GitHub Pages deployment.
- [x] English README with a real demo GIF.
- [x] Community files and issue templates.

## Phase 1 — Product quality ✅ (v1.1.0)

- [x] English/Spanish UI with browser-language detection and a toggle.
- [x] URL state with a seeded RNG (`?algo=quick&size=60&pattern=reversed&seed=42`).
- [x] Share button and current-step links.
- [x] Persist preferences in `localStorage`.
- [x] Accessibility pass: ARIA live status, keyboard bar editing, skip link, color-independent encoding.
- [x] PWA manifest, install flow and service worker for true offline use.
- [x] Synchronized pseudocode with the active line highlighted.
- [x] Pointer and variable inspector (`i`, `j`, `pivot`, `min`, recursion depth, writes).
- [x] Export the current visualization as PNG.

## Phase 2 — The differentiator ✅ (v1.2.0)

- [x] **Racing mode**: multiple algorithms in parallel lanes with a live leaderboard.
- [x] **Big-O Lab**: empirical curves on a log-log scale, multiple sizes, fitted exponents, theoretical overlay.
- [x] Multi-size, multi-pattern benchmark with confidence intervals.
- [x] **Canvas renderer for 1,000+ elements** with lazy/streaming frames and a simplified transport.
- [x] GIF export of the current run without adding a runtime encoder dependency.
- [x] Sonification: map values to pitch, with a mute toggle.
- [x] Shareable “challenge” links and a small quiz mode.

## Phase 3 — Community and reach ✅ (v1.3.0)

- [x] Embeddable `<iframe>` / web component for blogs and classrooms.
- [x] Plugin API so contributors can add algorithms as separate files.
- [x] More algorithm families: pathfinding, graphs, dynamic programming, data structures.
- [x] Per-algorithm documentation pages with SEO-friendly explanations.
- [x] Classroom mode: teacher presets and student links.
- [x] Translations driven by the community.

## Non-goals

- Rewriting the core in a framework just for appearances. The zero-dependency runtime is a feature.
- Adding algorithms faster than the core experience improves.
- Tracking users or adding analytics that break the offline promise.
