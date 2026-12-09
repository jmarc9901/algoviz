# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.1] — 2026-12-08

### Fixed

- CI and GitHub Pages deployment now run the test suite correctly on Node 22 by discovering `tests/*.test.mjs` with `scripts/test.mjs` instead of passing a directory to `node --test`.
- The Pages workflow now enables GitHub Pages automatically when the repository has no Pages site configured.
- The service-worker cache was bumped to `algoviz-v1.3.1`.

### Changed

- Replaced the emoji toolbar and dialog markers with a cohesive set of original inline SVG mask icons that stay offline, follow `currentColor` and work from `file://`.
- Added author attribution for **Juan Marcos Bravo Medina (JMarc)** in the app, embed page and generated guides, with `rel="me"` metadata and a link to <https://linktr.ee/iam_jmarc>.
- Updated package metadata with the full author name and Linktree URL.

## [1.3.0] — 2026-12-08

### Added

- Embeddable widget: `?embed=1` compact layout, a copy-ready iframe snippet and the `<algoviz-embed>` custom element from `embed.js` (plus an `embed.html` playground).
- Plugin API in `plugin-api.js` loaded before `app.js`: validated algorithm registration, frame helpers, language-pack registration and the bundled `plugins/gnome-sort.js` example.
- Explore labs for three additional algorithm families: BFS/DFS/Dijkstra/A* pathfinding on a deterministic maze, LCS dynamic programming with an animated table, and a binary search tree with insertion and traversals.
- Classroom mode: teacher presets, locked algorithm/size/pattern, reproducible student links (`classroom=1&preset=…`) and an exit control.
- Static English and Spanish algorithm guides under `algorithms/`, with canonical URLs, `hreflang`, Open Graph/TechArticle metadata, complexity tables, pseudocode, use cases, pitfalls and demo links.
- Generated `sitemap.xml`, `robots.txt` and a `docs` npm script.
- Community translation packs through `AlgoVizPlugins.registerLanguage`, per-key English fallback and `?lang=` support for any registered code.
- Explore, Embed and Classroom dialogs with responsive layouts, ARIA labels and dark-theme styling.
- Tests for plugin registration, language packs, embed/classroom URLs, lab pure functions, generated docs, sitemap and Phase 3 UI wiring; the suite now has 35 tests.

### Changed

- Algorithm select, racing, Big-O Lab, benchmark, challenge choices and docs links now use every registered algorithm instead of a fixed list of six.
- Language cycling and `?lang=` detection now use the language registry, while preserving the English → Spanish default behavior.
- The service-worker cache and static build now include `labs.js`, `plugin-api.js`, the bundled plugin, `embed.js`, `embed.html`, `docs.css`, language packs and all generated guide pages. Cache bumped to `algoviz-v1.3.0`.
- Package metadata, manifest, app metadata and both READMEs describe the Phase 3 features; version bumped to `1.3.0`.
- Desktop and mobile screenshots were refreshed for the Phase 3 control bar and responsive layout.
- `npm run build` now regenerates documentation before copying the static site.

### Fixed

- Hidden dialogs, classroom banner and embed link no longer leak into the layout when `[hidden]` is set.
- Offline navigation caches the exact visited page and falls back to the app shell only when necessary.
- Generated guide links use correct relative paths for the English/Spanish indexes, language switch, breadcrumbs and demo CTA.

## [1.2.0] — 2026-12-07

### Added

- Racing mode with six live lanes, operation-based progress and a finish-order leaderboard.
- Big-O Lab with log-log empirical curves, fitted exponents, R², theoretical overlays and a 95% confidence interval for timing runs.
- Multi-size Big-O measurements across five data patterns (`32–256` elements).
- Streaming canvas renderer for `500`, `1,000` and `2,000` elements with lazy frame generation and a simplified play/pause transport.
- Animated GIF export of the current run, including a dependency-free GIF89a/LZW encoder.
- Sonification via the Web Audio API with a persistent mute toggle and the `S` shortcut.
- Shareable seeded challenge links and a six-choice algorithm quiz.
- Phase 2 public API additions: `prepareRace`, `computeBigO`, `createChallenge`, `encodeGif`, `openRace`, `openLab`, `openCanvasLab`, `openChallenge` and `toggleSound`.
- Expanded test suite to 24 tests covering racing, Big-O fits, challenges, GIF output and sound preferences.

### Changed

- Racing progress and the winner are based on operations rather than raw frame counts, so algorithms with different frame granularity compete fairly.
- The service-worker cache, package version and static build were bumped to `1.2.0`.
- Documentation, screenshots and metadata now describe the Phase 2 labs and exports.

## [1.1.0] — 2026-12-07

### Added

- English/Spanish UI with browser-language detection, a header toggle and localized metadata.
- Seeded data generation and shareable URL state (`algo`, `size`, `speed`, `pattern`, `seed`, `lang`, `step`).
- Share button with clipboard support and a graceful prompt fallback.
- Optional `values` URL parameter so manually edited arrays are reproduced exactly by a shared link.
- `localStorage` preferences for language, algorithm, size, speed, pattern, seed and code-panel visibility.
- Synchronized pseudocode panel with the active line highlighted for every frame.
- Variable inspector showing `i`, `j`, `pivot`, `min`, `lo`, `hi`, `mid`, `depth`, `writes` and related state.
- Per-bar keyboard editing with slider semantics, roving tab focus and `Shift`/`Page` modifiers.
- ARIA live status, skip link, accessible names for bars and `aria-describedby` visualization summary.
- Color-independent highlight patterns for comparing, swapping, writing, pivot and sorted states.
- PWA manifest, 192/512 icons, service worker with offline app shell and install button.
- PNG export of the current visualization at 2× resolution.
- PWA asset tests and expanded coverage for URL state, seeded arrays, i18n, pseudocode and keyboard editing.
- Canonical English documentation plus the updated Spanish README.

### Changed

- Switching algorithms now keeps the same input array so runs are directly comparable.
- The app detects `navigator.language` on first visit and uses English as the global default.
- Changing size or pattern generates a new seed; reset and Generate also create a fresh seed.
- The benchmark table is re-rendered in the active language without rerunning timings.
- The build now includes the service worker, manifest and PWA icons.
- `package.json` and the service-worker cache version were bumped to `1.1.0`.
- Screenshots were regenerated at true 1280×900 and 390×844 with the new UI.

### Fixed

- Missing `hint` translation that rendered the raw key in the visualization hint.
- Language changes not updating bar accessible text or already-rendered benchmark results.
- URL state not preserving the current frame when sharing.
- Keyboard bar navigation conflicting with global timeline shortcuts.
- `aria-live` noise from updating the visualization description on every frame.
- Lighthouse accessibility issues: primary button contrast, an invalid empty `<dl>` child and a language-button accessible-name mismatch.

## [1.0.0] — 2026-12-06

### Added

- Step backward, timeline scrubbing and keyboard shortcuts.
- Benchmark over the current array and selected data pattern, including manual edits.
- Median runtime measurement with a deterministic operations highlight.
- Public `window.AlgoViz` API (`seek`, `play`, `pause`, `reset`, `benchmark`).
- Favicon, Open Graph/Twitter metadata and social links.
- Node test suite with property checks for every algorithm.
- ESLint, Prettier, local dev server and static build scripts.
- CI workflow and automatic GitHub Pages deployment.
- English README, Spanish README and community documentation.
- Animated `demo.gif` generated from real application frames.

### Changed

- Bars are cached and updated in place instead of being recreated every frame.
- Dragging updates bar heights locally and rebuilds frames only on release.
- Merge Sort commits merged blocks atomically so every frame is a valid permutation.
- Insertion Sort uses the adjacent-swap variant for the same reason.
- The benchmark bar width is normalized to the maximum operation count.
- The default test command now runs the real test suite.

### Fixed

- Benchmark bars overflowing the table.
- Pointer capture being lost while dragging.
- Benchmark ignoring the selected pattern and manual edits.
- Merge/insertion frames showing duplicated or missing values.
- Pause state not being reflected when using the public API.
