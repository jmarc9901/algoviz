/* Example AlgoViz plugin: add algorithms as separate, dependency-free files. */
(function (global) {
  "use strict";
  const { allIdx, makeFrame, registerAlgorithm } = global.AlgoVizPlugins;

  function* gnomeSort(input) {
    const arr = input.slice();
    const n = arr.length;
    let i = 1;
    while (i < n) {
      if (i === 0 || arr[i - 1] <= arr[i]) {
        if (i > 0) {
          yield makeFrame(arr, { compare: [i - 1, i], line: 2, vars: { i } });
        }
        i++;
        yield makeFrame(arr, { line: 3, vars: { i } });
      } else {
        yield makeFrame(arr, { compare: [i - 1, i], line: 2, vars: { i } });
        [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        yield makeFrame(arr, { swap: [i - 1, i], line: 5, vars: { i } });
        i--;
        yield makeFrame(arr, { line: 6, vars: { i } });
      }
    }
    yield makeFrame(arr, { sorted: allIdx(n), line: 7 });
  }

  registerAlgorithm({
    id: "gnome",
    name: "Gnome Sort",
    category: "Exchange",
    complexity: "O(n²)",
    pseudocode: [
      "i ← 1",
      "while i < n",
      "  if i = 0 or a[i−1] ≤ a[i]",
      "    i ← i+1",
      "  else",
      "    swap a[i−1], a[i]",
      "    i ← i−1",
      "return a",
    ],
    gen: gnomeSort,
  });
})(globalThis);
