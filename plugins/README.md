# AlgoViz algorithm plugins

Algorithms can live in separate classic scripts. Load the registry before the
plugin and before `app.js`:

```html
<script src="plugin-api.js"></script>
<script src="plugins/my-sort.js"></script>
<script src="app.js"></script>
```

A plugin calls `AlgoVizPlugins.registerAlgorithm` with a generator. Use the
helpers from the registry so frames match the core contract:

```js
(function (global) {
  const { allIdx, makeFrame, registerAlgorithm } = global.AlgoVizPlugins;

  function* mySort(input) {
    const arr = input.slice();
    // yield one frame per meaningful step
    yield makeFrame(arr, { compare: [0, 1], line: 0, vars: { i: 0 } });
    yield makeFrame(arr, { sorted: allIdx(arr.length), line: 1 });
  }

  registerAlgorithm({
    id: "my-sort", // lowercase, 2–32 chars: a-z, 0-9, -
    name: "My Sort",
    category: "Exchange",
    complexity: "O(n²)",
    pseudocode: ["compare…", "return a"],
    gen: mySort,
  });
})(globalThis);
```

## Contract

- `gen` must be a generator function. It receives a copy of the input and must
  yield frames. Every emitted `arr` must be a permutation of the input.
- `pseudocode` is a non-empty array. `line` is a zero-based index into it.
- `vars` is optional and is shown in the variable inspector.
- Mark the final frame with `sorted: allIdx(n)` when the array is complete.
- Keep generators pure and deterministic: no DOM, timers, network or random data.
- Plugin ids must be unique and are used in URLs (`?algo=my-sort`).

The bundled [`gnome-sort.js`](gnome-sort.js) is a complete example. Once loaded,
the plugin appears in the algorithm select, racing mode, Big-O Lab, benchmark,
challenge choices and docs links automatically.

## Tests

`tests/algoviz.test.mjs` loads `plugin-api.js` and the bundled plugin before
`app.js`, then exercises every registered algorithm. Add focused assertions for
new algorithms when their invariants differ from the generic frame checks.
