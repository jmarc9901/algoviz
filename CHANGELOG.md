# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Racing mode with multiple algorithms side by side.
- Big-O Lab with empirical complexity curves.
- Synchronized pseudocode and variable inspector.
- English/Spanish UI toggle.
- Sonification and PWA support.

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
