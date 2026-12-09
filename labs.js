/* AlgoViz Explore Labs — pathfinding, dynamic programming and data structures.
   The pure functions are exported on globalThis.AlgoVizLabs so they can be
   tested or embedded without a DOM. */
(function (global) {
  "use strict";

  /* ------------------------------ Utilities ------------------------------- */

  function hashSeed(value) {
    let hash = 2166136261 >>> 0;
    const text = String(value);
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return function random() {
      value = (value + 0x6d2b79f5) | 0;
      let result = Math.imul(value ^ (value >>> 15), 1 | value);
      result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cellKey(row, col) {
    return `${row},${col}`;
  }

  function parseCell(key) {
    return key.split(",").map(Number);
  }

  /* ----------------------------- Pathfinding ------------------------------ */

  const PATH_ALGOS = ["bfs", "dfs", "dijkstra", "astar"];

  function createPathGrid(rows = 15, cols = 25, seed = "maze", density = 0.27) {
    const random = mulberry32(hashSeed(seed));
    const walls = new Set();
    for (let row = 1; row < rows - 1; row++) {
      for (let col = 1; col < cols - 1; col++) {
        if (random() < density) walls.add(cellKey(row, col));
      }
    }
    const start = [1, 1];
    const goal = [rows - 2, cols - 2];
    walls.delete(cellKey(...start));
    walls.delete(cellKey(...goal));
    // Guarantee at least one route so every generated maze is useful.
    for (let col = start[1]; col <= goal[1]; col++) walls.delete(cellKey(start[0], col));
    for (let row = start[0]; row <= goal[0]; row++) walls.delete(cellKey(row, goal[1]));
    return { rows, cols, walls, start, goal };
  }

  function neighborsOf(cell) {
    const [row, col] = cell;
    return [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ];
  }

  function pathPriority(algorithm, row, col, goal, cost) {
    if (algorithm === "astar") {
      return cost + Math.abs(row - goal[0]) + Math.abs(col - goal[1]);
    }
    return cost;
  }

  function solvePath(grid, algorithm = "bfs") {
    const algo = PATH_ALGOS.includes(algorithm) ? algorithm : "bfs";
    const startKey = cellKey(...grid.start);
    const goalKey = cellKey(...grid.goal);
    const visited = new Set();
    const frontier = new Set([startKey]);
    const parents = new Map();
    const costs = new Map([[startKey, 0]]);
    const queue = [{ cell: grid.start, cost: 0, priority: 0 }];
    const steps = [];
    let found = false;

    while (queue.length) {
      let cursor = 0;
      if (algo === "bfs" || algo === "dfs") {
        cursor = algo === "dfs" ? queue.length - 1 : 0;
      } else {
        for (let i = 1; i < queue.length; i++) {
          if (queue[i].priority < queue[cursor].priority) cursor = i;
        }
      }
      const current = queue.splice(cursor, 1)[0];
      const currentKey = cellKey(...current.cell);
      if (visited.has(currentKey)) continue;
      visited.add(currentKey);
      frontier.delete(currentKey);
      steps.push({
        current: current.cell,
        visited: [...visited],
        frontier: [...frontier],
        path: [],
        done: false,
      });
      if (currentKey === goalKey) {
        found = true;
        break;
      }
      for (const next of neighborsOf(current.cell)) {
        const [row, col] = next;
        if (row < 0 || col < 0 || row >= grid.rows || col >= grid.cols) continue;
        const nextKey = cellKey(row, col);
        if (grid.walls.has(nextKey) || visited.has(nextKey)) continue;
        const nextCost = current.cost + 1;
        if (!costs.has(nextKey) || nextCost < costs.get(nextKey)) {
          costs.set(nextKey, nextCost);
          parents.set(nextKey, currentKey);
          frontier.add(nextKey);
          queue.push({
            cell: next,
            cost: nextCost,
            priority: pathPriority(algo, row, col, grid.goal, nextCost),
          });
        }
      }
    }

    let path = [];
    if (found) {
      let key = goalKey;
      while (key) {
        path.push(parseCell(key));
        key = parents.get(key);
      }
      path = path.reverse();
      steps.push({
        current: grid.goal,
        visited: [...visited],
        frontier: [],
        path,
        done: true,
      });
    }
    return { found, path, steps, visited: [...visited] };
  }

  /* -------------------------- Dynamic programming ------------------------- */

  function computeLcs(left, right) {
    const a = String(left || "")
      .toUpperCase()
      .slice(0, 12);
    const b = String(right || "")
      .toUpperCase()
      .slice(0, 12);
    const matrix = Array.from({ length: a.length + 1 }, () =>
      Array.from({ length: b.length + 1 }, () => 0),
    );
    const frames = [];
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        let from = "diag";
        if (a[i - 1] === b[j - 1]) {
          matrix[i][j] = matrix[i - 1][j - 1] + 1;
        } else if (matrix[i - 1][j] >= matrix[i][j - 1]) {
          matrix[i][j] = matrix[i - 1][j];
          from = "top";
        } else {
          matrix[i][j] = matrix[i][j - 1];
          from = "left";
        }
        frames.push({
          row: i,
          col: j,
          value: matrix[i][j],
          from,
          match: a[i - 1] === b[j - 1],
        });
      }
    }
    const path = [];
    let i = a.length;
    let j = b.length;
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) {
        path.push([i, j]);
        i--;
        j--;
      } else if (matrix[i - 1][j] >= matrix[i][j - 1]) {
        i--;
      } else {
        j--;
      }
    }
    path.reverse();
    const sequence = path.map(([row]) => a[row - 1]).join("");
    return { a, b, matrix, frames, path, length: matrix[a.length][b.length], sequence };
  }

  /* --------------------------- Data structures ---------------------------- */

  function cloneTree(node) {
    if (!node) return null;
    return {
      value: node.value,
      left: cloneTree(node.left),
      right: cloneTree(node.right),
    };
  }

  function insertNode(node, value) {
    if (!node) return { value, left: null, right: null };
    const copy = cloneTree(node);
    let cursor = copy;
    for (;;) {
      if (value === cursor.value) break;
      if (value < cursor.value) {
        if (cursor.left) cursor = cursor.left;
        else {
          cursor.left = { value, left: null, right: null };
          break;
        }
      } else if (cursor.right) {
        cursor = cursor.right;
      } else {
        cursor.right = { value, left: null, right: null };
        break;
      }
    }
    return copy;
  }

  function buildBst(values) {
    let root = null;
    for (const value of values || []) root = insertNode(root, Number(value));
    return root;
  }

  function bstTraversal(root, order = "inorder") {
    const output = [];
    function walk(node) {
      if (!node) return;
      if (order === "preorder") output.push(node.value);
      walk(node.left);
      if (order === "inorder") output.push(node.value);
      walk(node.right);
      if (order === "postorder") output.push(node.value);
    }
    walk(root);
    return output;
  }

  function layoutBst(root, width = 900, height = 360) {
    const nodes = [];
    let position = 0;
    let maxDepth = 0;
    function walk(node, depth) {
      if (!node) return;
      walk(node.left, depth + 1);
      node._x = position++;
      node._depth = depth;
      maxDepth = Math.max(maxDepth, depth);
      nodes.push(node);
      walk(node.right, depth + 1);
    }
    walk(root, 0);
    const count = Math.max(1, position);
    const vertical = Math.max(1, maxDepth);
    for (const node of nodes) {
      node.x = ((node._x + 0.5) / count) * width;
      node.y = 44 + (node._depth / vertical) * Math.max(80, height - 100);
    }
    const edges = [];
    for (const node of nodes) {
      for (const child of [node.left, node.right]) {
        if (child) edges.push({ from: node, to: child });
      }
    }
    return { nodes, edges, maxDepth };
  }

  /* ------------------------------- Public API ----------------------------- */

  const api = {
    PATH_ALGOS,
    createPathGrid,
    solvePath,
    computeLcs,
    buildBst,
    insertNode,
    bstTraversal,
    layoutBst,
  };
  global.AlgoVizLabs = api;
  if (typeof window !== "undefined") window.AlgoVizLabs = api;
  if (typeof document === "undefined") return;

  /* --------------------------------- UI ----------------------------------- */

  const $ = (id) => document.getElementById(id);
  const PATH_LABELS = {
    bfs: "BFS",
    dfs: "DFS",
    dijkstra: "Dijkstra",
    astar: "A*",
  };
  let initialized = false;
  let activeTab = "path";
  let pathState = null;
  let dpState = null;
  let bstState = null;

  function tr(key, vars) {
    return global.AlgoViz && global.AlgoViz.t ? global.AlgoViz.t(key, vars) : key;
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.hidden = false;
      dialog.open = true;
    }
  }

  function drawPath() {
    const canvas = $("pathCanvas");
    if (!canvas || !pathState) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const { grid } = pathState;
    const width = canvas.width;
    const height = canvas.height;
    const cellWidth = width / grid.cols;
    const cellHeight = height / grid.rows;
    const step = pathState.solution
      ? pathState.solution.steps[Math.min(pathState.index, pathState.solution.steps.length - 1)]
      : null;
    const visited = new Set(step ? step.visited : []);
    const frontier = new Set(step ? step.frontier : []);
    const path = new Set((step ? step.path : []).map(([row, col]) => cellKey(row, col)));
    context.fillStyle = "#0b1020";
    context.fillRect(0, 0, width, height);
    for (let row = 0; row < grid.rows; row++) {
      for (let col = 0; col < grid.cols; col++) {
        const key = cellKey(row, col);
        const x = col * cellWidth;
        const y = row * cellHeight;
        let color = "#17213c";
        if (grid.walls.has(key)) color = "#2b3352";
        else if (path.has(key)) color = "#facc15";
        else if (visited.has(key)) color = "#2563eb";
        else if (frontier.has(key)) color = "#7c3aed";
        if (row === grid.start[0] && col === grid.start[1]) color = "#22c55e";
        if (row === grid.goal[0] && col === grid.goal[1]) color = "#f43f5e";
        context.fillStyle = color;
        context.fillRect(x + 1, y + 1, Math.max(1, cellWidth - 2), Math.max(1, cellHeight - 2));
      }
    }
    if (step && step.current) {
      context.strokeStyle = "#e8eaf6";
      context.lineWidth = 2;
      context.strokeRect(
        step.current[1] * cellWidth + 2,
        step.current[0] * cellHeight + 2,
        Math.max(1, cellWidth - 4),
        Math.max(1, cellHeight - 4),
      );
    }
  }

  function updatePathStatus() {
    const status = $("pathStatus");
    if (!status || !pathState) return;
    if (!pathState.solution) {
      status.textContent = tr("explore.path.ready");
      return;
    }
    if (pathState.timer) {
      status.textContent = tr("explore.path.running", {
        algorithm: PATH_LABELS[$("pathAlgo").value] || "BFS",
      });
    } else if (pathState.solution.found) {
      status.textContent = tr("explore.path.found", {
        length: pathState.solution.path.length - 1,
      });
    } else {
      status.textContent = tr("explore.path.blocked");
    }
  }

  function stopPath() {
    if (pathState && pathState.timer) clearInterval(pathState.timer);
    if (pathState) pathState.timer = null;
    const button = $("btnPathRun");
    if (button) {
      button.textContent = tr("explore.run");
      button.dataset.icon = "play";
    }
  }

  function resetPath(seed = String(Date.now())) {
    stopPath();
    pathState = {
      grid: createPathGrid(15, 25, seed),
      solution: null,
      index: 0,
      timer: null,
    };
    drawPath();
    updatePathStatus();
  }

  function startPath() {
    if (!pathState) resetPath();
    if (pathState.timer) {
      stopPath();
      updatePathStatus();
      return;
    }
    pathState.solution = solvePath(pathState.grid, $("pathAlgo").value);
    pathState.index = 0;
    const speed = Number($("pathSpeed").value) || 55;
    const delay = Math.max(18, 170 - speed * 1.5);
    drawPath();
    updatePathStatus();
    const button = $("btnPathRun");
    if (button) {
      button.textContent = tr("explore.pause");
      button.dataset.icon = "pause";
    }
    pathState.timer = setInterval(() => {
      if (!pathState || !pathState.solution) return;
      pathState.index++;
      if (pathState.index >= pathState.solution.steps.length) {
        pathState.index = pathState.solution.steps.length - 1;
        stopPath();
        drawPath();
        updatePathStatus();
        return;
      }
      drawPath();
    }, delay);
  }

  function selectTab(tab) {
    activeTab = tab;
    for (const button of document.querySelectorAll("[data-explore-tab]")) {
      const selected = button.dataset.exploreTab === tab;
      button.setAttribute("aria-selected", selected ? "true" : "false");
      button.classList.toggle("active", selected);
    }
    for (const panel of document.querySelectorAll("[data-explore-panel]")) {
      panel.hidden = panel.dataset.explorePanel !== tab;
    }
    if (tab === "path") drawPath();
    if (tab === "dp") renderDp();
    if (tab === "ds") renderBst();
  }

  /* -------------------------------- DP UI --------------------------------- */

  function buildDpTable() {
    const container = $("dpGrid");
    if (!container || !dpState) return;
    const { result } = dpState;
    container.replaceChildren();
    const table = document.createElement("table");
    table.className = "dp-table";
    const header = document.createElement("tr");
    header.appendChild(document.createElement("th"));
    for (const character of result.b) {
      const th = document.createElement("th");
      th.textContent = character;
      header.appendChild(th);
    }
    table.appendChild(header);
    for (let i = 0; i <= result.a.length; i++) {
      const row = document.createElement("tr");
      const th = document.createElement("th");
      th.textContent = i === 0 ? "" : result.a[i - 1];
      row.appendChild(th);
      for (let j = 0; j <= result.b.length; j++) {
        const cell = document.createElement("td");
        cell.dataset.row = String(i);
        cell.dataset.col = String(j);
        if (i > 0 && j > 0) cell.textContent = "";
        row.appendChild(cell);
      }
      table.appendChild(row);
    }
    container.appendChild(table);
  }

  function dpCell(row, col) {
    const container = $("dpGrid");
    if (!container || !container.children.length) return null;
    return container.children[0].querySelector(`td[data-row="${row}"][data-col="${col}"]`);
  }

  function applyDpFrame(frame) {
    const cell = dpCell(frame.row, frame.col);
    if (!cell) return;
    cell.textContent = String(frame.value);
    cell.className = `dp-cell ${frame.match ? "match" : frame.from}`;
  }

  function finishDp() {
    if (!dpState) return;
    for (const [row, col] of dpState.result.path) {
      const cell = dpCell(row, col);
      if (cell) cell.classList.add("path");
    }
    const result = $("dpResult");
    if (result) {
      result.textContent = tr("explore.dp.result", {
        length: dpState.result.length,
        sequence: dpState.result.sequence || "—",
      });
    }
    const status = $("dpStatus");
    if (status) status.textContent = tr("explore.dp.done");
  }

  function renderDp() {
    if (!dpState) return;
    buildDpTable();
    const index = Math.min(dpState.index, dpState.result.frames.length - 1);
    for (let i = 0; i <= index; i++) {
      if (i >= 0) applyDpFrame(dpState.result.frames[i]);
    }
    if (dpState.index >= dpState.result.frames.length) finishDp();
    else {
      const status = $("dpStatus");
      if (status) status.textContent = tr("explore.dp.running");
      const result = $("dpResult");
      if (result) result.textContent = "";
    }
  }

  function stopDp() {
    if (dpState && dpState.timer) clearInterval(dpState.timer);
    if (dpState) dpState.timer = null;
  }

  function runDp() {
    stopDp();
    const left = $("dpA").value || "ALGOVIZ";
    const right = $("dpB").value || "DYNAMIC";
    dpState = { result: computeLcs(left, right), index: 0, timer: null };
    renderDp();
    dpState.timer = setInterval(() => {
      if (!dpState) return;
      dpState.index++;
      if (dpState.index >= dpState.result.frames.length) {
        stopDp();
        renderDp();
        return;
      }
      applyDpFrame(dpState.result.frames[dpState.index]);
    }, 18);
  }

  /* -------------------------------- BST UI -------------------------------- */

  function drawBst() {
    const canvas = $("bstCanvas");
    if (!canvas || !bstState) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    context.fillStyle = "#0b1020";
    context.fillRect(0, 0, width, height);
    if (!bstState.root) {
      context.fillStyle = "#9aa3c7";
      context.font = "20px system-ui, sans-serif";
      context.textAlign = "center";
      context.fillText(tr("explore.bst.empty"), width / 2, height / 2);
      return;
    }
    const layout = layoutBst(bstState.root, width, height);
    context.strokeStyle = "#4b5680";
    context.lineWidth = 2;
    for (const edge of layout.edges) {
      context.beginPath();
      context.moveTo(edge.from.x, edge.from.y);
      context.lineTo(edge.to.x, edge.to.y);
      context.stroke();
    }
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "bold 15px system-ui, sans-serif";
    for (const node of layout.nodes) {
      context.beginPath();
      context.fillStyle = "#1d4ed8";
      context.strokeStyle = "#93c5fd";
      context.arc(node.x, node.y, 18, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.fillStyle = "#ffffff";
      context.fillText(String(node.value), node.x, node.y + 1);
    }
  }

  function updateBstText() {
    const traversal = $("bstTraversal");
    if (traversal) {
      const values = bstTraversal(bstState.root, "inorder");
      traversal.textContent = values.length
        ? tr("explore.bst.traversal", { values: values.join(" → ") })
        : tr("explore.bst.empty");
    }
    const status = $("bstStatus");
    if (status) {
      status.textContent = tr("explore.bst.nodes", {
        count: bstTraversal(bstState.root, "preorder").length,
      });
    }
  }

  function renderBst() {
    drawBst();
    updateBstText();
  }

  function insertBstValue() {
    const input = $("bstValue");
    const value = Math.max(
      1,
      Math.min(99, Number(input.value) || Math.floor(Math.random() * 90) + 5),
    );
    bstState.root = insertNode(bstState.root, value);
    bstState.values.push(value);
    if (input) input.value = "";
    renderBst();
  }

  function randomBst() {
    const random = mulberry32(hashSeed(`${Date.now()}-bst`));
    bstState = { root: null, values: [] };
    for (let i = 0; i < 10; i++) {
      const value = Math.floor(random() * 90) + 5;
      bstState.root = insertNode(bstState.root, value);
      bstState.values.push(value);
    }
    renderBst();
  }

  function clearBst() {
    bstState = { root: null, values: [] };
    renderBst();
  }

  /* --------------------------------- Init --------------------------------- */

  function openExplore() {
    if (global.AlgoViz) global.AlgoViz.pause();
    if (!pathState) resetPath("tour");
    if (!dpState || (!dpState.timer && dpState.index < dpState.result.frames.length)) {
      runDp();
    }
    if (!bstState) randomBst();
    openDialog($("exploreDialog"));
    selectTab(activeTab);
  }

  function init() {
    if (initialized) return;
    initialized = true;
    if ($("pathAlgo") && !$("pathAlgo").children.length) {
      for (const key of PATH_ALGOS) {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = PATH_LABELS[key];
        $("pathAlgo").appendChild(option);
      }
      $("pathAlgo").value = "bfs";
    }
    for (const button of document.querySelectorAll("[data-explore-tab]")) {
      button.addEventListener("click", () => selectTab(button.dataset.exploreTab));
    }
    $("btnExplore").addEventListener("click", openExplore);
    $("btnPathNew").addEventListener("click", () => resetPath(String(Date.now())));
    $("btnPathRun").addEventListener("click", startPath);
    $("pathSpeed").addEventListener("input", () => {
      $("pathSpeedVal").textContent = $("pathSpeed").value;
    });
    $("pathSpeedVal").textContent = $("pathSpeed").value;
    $("btnDpRun").addEventListener("click", runDp);
    $("btnBstInsert").addEventListener("click", insertBstValue);
    $("btnBstRandom").addEventListener("click", randomBst);
    $("btnBstClear").addEventListener("click", clearBst);
    $("bstValue").addEventListener("keydown", (event) => {
      if (event.key === "Enter") insertBstValue();
    });
    const dialog = $("exploreDialog");
    if (dialog) {
      dialog.addEventListener("close", () => {
        stopPath();
        stopDp();
      });
      dialog.addEventListener("cancel", () => {
        stopPath();
        stopDp();
      });
    }
    if (!pathState) resetPath("tour");
    selectTab(activeTab);
    document.addEventListener("algoviz:language", () => {
      updatePathStatus();
      const pathButton = $("btnPathRun");
      if (pathButton) pathButton.dataset.icon = pathState && pathState.timer ? "pause" : "play";
      if (dpState) renderDp();
      if (bstState) renderBst();
      selectTab(activeTab);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})(globalThis);
