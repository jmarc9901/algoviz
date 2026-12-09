import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const labsPath = fileURLToPath(new URL("../labs.js", import.meta.url));
const source = readFileSync(labsPath, "utf8");
const context = vm.createContext({});
vm.runInContext(source, context, { filename: labsPath });
const labs = context.AlgoVizLabs;

const adjacent = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

test("pathfinding labs generate deterministic mazes and valid BFS/DFS/Dijkstra/A* paths", () => {
  const first = labs.createPathGrid(15, 25, "classroom");
  const second = labs.createPathGrid(15, 25, "classroom");
  assert.deepEqual([...first.walls], [...second.walls]);
  assert.equal(first.walls.has("1,1"), false);
  assert.equal(first.walls.has("13,23"), false);

  for (const algorithm of labs.PATH_ALGOS) {
    const result = labs.solvePath(first, algorithm);
    assert.equal(result.found, true, `${algorithm} did not find the guaranteed path`);
    assert.ok(result.path.length >= 2, `${algorithm} returned too short a path`);
    assert.deepEqual([...result.path[0]], [1, 1]);
    assert.deepEqual([...result.path[result.path.length - 1]], [13, 23]);
    for (let i = 1; i < result.path.length; i++) {
      assert.ok(adjacent(result.path[i - 1], result.path[i]), `${algorithm} jumped between cells`);
    }
    assert.ok(result.steps.length > 0);
    assert.equal(result.steps[result.steps.length - 1].done, true);
  }
});

test("LCS lab fills the DP table and reconstructs the sequence", () => {
  const result = labs.computeLcs("ALGOVIZ", "DYNAMIC");
  assert.equal(result.length, 2);
  assert.equal(result.sequence, "AI");
  assert.equal(result.matrix.length, 8);
  assert.equal(result.matrix[0].length, 8);
  assert.equal(result.frames.length, 49);
  assert.equal(result.path.length, 2);
  assert.deepEqual([...result.path[0]], [1, 4]);
  assert.deepEqual([...result.path[1]], [6, 6]);
});

test("BST lab inserts, traverses and lays out nodes", () => {
  const root = labs.buildBst([50, 30, 70, 20, 40, 60, 80, 50]);
  assert.deepEqual([...labs.bstTraversal(root, "inorder")], [20, 30, 40, 50, 60, 70, 80]);
  assert.deepEqual([...labs.bstTraversal(root, "preorder")], [50, 30, 20, 40, 70, 60, 80]);
  const layout = labs.layoutBst(root, 900, 360);
  assert.equal(layout.nodes.length, 7);
  assert.equal(layout.edges.length, 6);
  for (const node of layout.nodes) {
    assert.ok(node.x >= 0 && node.x <= 900);
    assert.ok(node.y >= 0 && node.y <= 360);
  }
});
