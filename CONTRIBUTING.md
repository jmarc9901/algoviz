# Contributing to AlgoViz

Thanks for taking the time to contribute! This project is intentionally small and dependency-light, so contributions are easy to review.

## Code of Conduct

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

```bash
git clone https://github.com/jmarc9901/algoviz.git
cd algoviz
npm install
npm run dev
```

The app itself has **zero runtime dependencies**. npm is only used for tooling.

## Before you open a PR

```bash
npm test
npm run lint
npm run format:check
npm run build
```

CI runs the same commands on Node 22.

## Ways to contribute

- Add a sorting, pathfinding or dynamic-programming algorithm.
- Add a data pattern (e.g. “organ pipe” or “sawtooth”).
- Add a community language pack under `langs/`.
- Improve accessibility (ARIA, keyboard navigation, color-independent encoding).
- Improve the benchmark methodology.
- Report bugs with a minimal reproduction.
- Improve the README, screenshots or demo assets.

Good first issues are labelled [`good first issue`](https://github.com/jmarc9901/algoviz/labels/good%20first%20issue).

## Adding an algorithm

Prefer a plugin so the core engine stays small. See [`plugins/README.md`](plugins/README.md) for the full contract and the bundled example.

1. Create `plugins/my-sort.js` and register a generator with `AlgoVizPlugins`:

   ```js
   (function (global) {
     const { allIdx, makeFrame, registerAlgorithm } = global.AlgoVizPlugins;

     function* mySort(input) {
       const arr = input.slice();

       // ... algorithm ...

       yield makeFrame(arr, {
         compare: [i, j],
         line: 3,
         vars: { i, j },
       });
       yield makeFrame(arr, {
         swap: [i, j],
         line: 4,
         vars: { i, j },
       });
       yield makeFrame(arr, { sorted: allIdx(arr.length), line: 8 });
     }

     registerAlgorithm({
       id: "my-sort",
       name: "My Sort",
       category: "Exchange",
       complexity: "O(n²)",
       pseudocode: [
         "for i ← 0 to n−2",
         "  for j ← i+1 to n−1",
         "    compare a[i], a[j]",
         "    if a[j] < a[i] then swap",
         "return a",
       ],
       gen: mySort,
     });
   })(globalThis);
   ```

2. Load the registry before the plugin and the app:

   ```html
   <script src="plugin-api.js"></script>
   <script src="plugins/my-sort.js"></script>
   <script src="app.js"></script>
   ```

   The `id` is used in shareable URLs; keep it lowercase and stable. The `line` values in frames are zero-based indices into `pseudocode`. New definitions automatically appear in the select, race, Big-O Lab, benchmark and challenge choices.

3. Run `npm test`. The property tests iterate over every registered algorithm and check that:
   - every frame is a permutation of the input;
   - every highlighted index is valid;
   - every `line` points inside that algorithm's pseudocode;
   - the final frame is sorted;
   - the algorithm emits at least one frame.

4. If your algorithm has a special case worth documenting, add a focused test in `tests/algoviz.test.mjs`.

5. Update the algorithm table in both `README.md` and `README.es.md`. Add a matching entry to `scripts/docs-data.mjs` if it should have a static guide, then run `npm run docs`.

If you are changing a core algorithm instead, edit the generator in `app.js`, append the definition to `CORE_ALGORITHM_DEFS`, and follow the same test steps.

### Adding a language

Copy [`langs/_template.js`](langs/_template.js), translate the keys, register it with `AlgoVizPlugins.registerLanguage` and load it after `plugin-api.js`. Missing keys fall back to English. See [`langs/README.md`](langs/README.md) for examples and testing notes.

### Frame contract

```js
{
  arr: number[],        // snapshot of the array
  compare: [i, j] | null,
  swap: [i, j] | null,
  write: number[] | null,
  pivot: number | null,
  sorted: number[],
  line: number | null,  // zero-based active pseudocode line
  vars: object | null   // i, j, pivot, min, depth, writes…
}
```

Rules:

- **Never mutate a frame after yielding it.** `makeFrame` copies the array and the `vars` object.
- **Every frame must be a valid permutation** of the input. If your algorithm temporarily removes an element (e.g. classic insertion sort), model it with swaps or emit a single atomic commit frame.
- **`write` is an array of indices.** Counters add `write.length` writes, so a block commit frame can highlight a whole range.
- **`line` must be `null` or a valid index into the algorithm's pseudocode.** Keep it in sync when you edit the pseudocode.
- **`vars` values should be primitives** (numbers, strings, booleans) so the inspector can render them directly.
- **The final frame must mark every index as sorted.**

## Commit and PR style

- Keep PRs focused; one feature or fix per PR.
- Use clear commit messages, e.g. `feat: add cocktail shaker sort` or `fix: keep benchmark bars within bounds`.
- Describe what you changed, why, and how you tested it.
- Link related issues with `Closes #123`.
- Add screenshots or a short recording for visual changes.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
