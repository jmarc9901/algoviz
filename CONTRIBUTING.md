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

- Add a sorting algorithm.
- Add a data pattern (e.g. “organ pipe” or “sawtooth”).
- Improve accessibility (ARIA, keyboard navigation, color-independent encoding).
- Improve the benchmark methodology.
- Report bugs with a minimal reproduction.
- Improve the README, screenshots or demo assets.

Good first issues are labelled [`good first issue`](https://github.com/jmarc9901/algoviz/labels/good%20first%20issue).

## Adding an algorithm

1. Write a generator in `app.js` following the existing frame contract:

   ```js
   function* mySort(input) {
     const arr = input.slice();

     // ... algorithm ...

     yield makeFrame(arr, { compare: [i, j] });
     yield makeFrame(arr, { swap: [i, j] });
     yield makeFrame(arr, { sorted: allIdx(arr.length) });
   }
   ```

2. Register it in the `ALGORITHMS` map:

   ```js
   const ALGORITHMS = {
     // ...
     "My Sort": mySort,
   };
   ```

3. Run `npm test`. The property tests iterate over every entry in `ALGORITHMS` and check that:
   - every frame is a permutation of the input;
   - every highlighted index is valid;
   - the final frame is sorted;
   - the algorithm emits at least one frame.

4. If your algorithm has a special case worth documenting, add a focused test in `tests/algoviz.test.mjs`.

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

Rules:

- **Never mutate a frame after yielding it.** `makeFrame` copies the array.
- **Every frame must be a valid permutation** of the input. If your algorithm temporarily removes an element (e.g. classic insertion sort), model it with swaps or emit a single atomic commit frame.
- **`write` is an array of indices.** Counters add `write.length` writes, so a block commit frame can highlight a whole range.
- **The final frame must mark every index as sorted.**

## Commit and PR style

- Keep PRs focused; one feature or fix per PR.
- Use clear commit messages, e.g. `feat: add cocktail shaker sort` or `fix: keep benchmark bars within bounds`.
- Describe what you changed, why, and how you tested it.
- Link related issues with `Closes #123`.
- Add screenshots or a short recording for visual changes.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
