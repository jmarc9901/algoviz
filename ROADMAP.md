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

## Phase 1 — Product quality

- [ ] English/Spanish UI with a language toggle.
- [ ] URL state with a seeded RNG (`?algo=quick&size=60&pattern=reversed&seed=42`).
- [ ] Persist preferences in `localStorage`.
- [ ] Full accessibility pass: ARIA live status, keyboard bar editing, color-independent encoding.
- [ ] PWA manifest and service worker for true offline use.
- [ ] Synchronized pseudocode with the active line highlighted.
- [ ] Pointer and variable inspector (`i`, `j`, `pivot`, `min`, `key`, recursion stack).
- [ ] Canvas renderer for 1,000+ elements.
- [ ] Export the current run as PNG/GIF.

## Phase 2 — The differentiator

- [ ] **Racing mode**: multiple algorithms in parallel lanes with a live leaderboard.
- [ ] **Big-O Lab**: empirical curves on a log-log scale, multiple sizes, fitted exponents, theoretical overlay.
- [ ] Multi-size, multi-pattern benchmark with confidence intervals.
- [ ] Sonification: map values to pitch, with a mute toggle.
- [ ] Shareable “challenge” links and a small quiz mode.

## Phase 3 — Community and reach

- [ ] Embeddable `<iframe>` / web component for blogs and classrooms.
- [ ] Plugin API so contributors can add algorithms as separate files.
- [ ] More algorithm families: pathfinding, graphs, dynamic programming, data structures.
- [ ] Per-algorithm documentation pages with SEO-friendly explanations.
- [ ] Classroom mode: teacher presets and student links.
- [ ] Translations driven by the community.

## Non-goals

- Rewriting the core in a framework just for appearances. The zero-dependency runtime is a feature.
- Adding algorithms faster than the core experience improves.
- Tracking users or adding analytics that break the offline promise.
