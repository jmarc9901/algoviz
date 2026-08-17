#!/usr/bin/env node
// Verificación de la lógica pura de AlgoViz y Truth Table Builder.
// Ejecuta cada app.js en un contexto vm con un DOM mínimo (stub) y comprueba
// comportamiento real: ordenamiento, edición de barras, regeneración por
// tamaño, benchmark, parser, minterms y Quine-McCluskey.
//
// Funciona en dos modos:
//   - Monorepo:  node scripts/verify-js.mjs            (prueba las dos apps)
//   - Repo propio de una app: node scripts/verify-js.mjs algoviz
//                            node scripts/verify-js.mjs truth-table-builder

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = join(scriptDir, "..");

const requested = process.argv.slice(2); // apps a probar (vacío = todas)
const shouldRun = (app) => requested.length === 0 || requested.includes(app);

function resolveAppPath(app) {
  const candidates = [
    join(root, app, "app.js"),       // monorepo: scripts/../algoviz/app.js
    join(scriptDir, "..", "app.js"), // repo propio: scripts/../app.js
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  throw new Error(`No se encontró app.js para "${app}" — ejecuta desde el repo correcto.`);
}

/* ----------------------------- DOM stub -------------------------------- */

function makeEl() {
  return {
    value: "",
    textContent: "",
    innerHTML: "",
    hidden: false,
    dataset: {},
    style: {},
    className: "",
    children: [],
    _handlers: {},
    classList: {
      _set: new Set(),
      add(...c) { c.forEach((x) => this._set.add(String(x))); },
      remove(...c) { c.forEach((x) => this._set.delete(String(x))); },
      contains(c) { return this._set.has(String(c)); },
    },
    addEventListener(type, fn) { (this._handlers[type] ||= []).push(fn); },
    dispatch(type, ev = {}) { for (const fn of this._handlers[type] || []) fn(ev); },
    appendChild(child) { this.children.push(child); return child; },
    setPointerCapture() {},
    getBoundingClientRect() { return { top: 0, left: 0, width: 100, height: 100 }; },
    closest() { return null; },
    before() {},
    remove() {},
    querySelectorAll() { return []; },
  };
}

const els = new Map();
function getEl(id) {
  if (!els.has(id)) els.set(id, makeEl());
  return els.get(id);
}

function makeSandbox() {
  return {
    document: {
      getElementById: getEl,
      createElement: () => makeEl(),
      querySelectorAll: () => [],
      addEventListener() {},
    },
    performance: { now: () => performance.now() },
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (t) => clearTimeout(t),
    console,
  };
}

function loadApp(relPath, probe) {
  const code = readFileSync(relPath, "utf8");
  const sandbox = makeSandbox();
  vm.createContext(sandbox);
  vm.runInContext(code + "\n" + probe, sandbox, { filename: relPath });
  return sandbox;
}

/* ----------------------------- Asserts --------------------------------- */

let pass = 0;
let fail = 0;
const fails = [];

function check(name, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    fails.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function eq(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ============================ ALGOVIZ ================================== */

if (shouldRun("algoviz")) {
  console.log("\n=== AlgoViz ===");

  const algo = loadApp(
    resolveAppPath("algoviz"),
    `;globalThis.__test = {
       ALGORITHMS,
       frames: () => frames,
       base: () => baseArray.slice(),
       reset, startEdit, applyEdit, endEdit, valueFromY, generateArray, runBenchmark, init,
     };`
  ).__test;

  // Valores por defecto de los controles antes de inicializar
  const selAlgo = getEl("algo");
  const selPattern = getEl("pattern");
  selAlgo.value = "Bubble Sort";
  selPattern.value = "random";
  getEl("size").value = "40";

  algo.init(); // registra los listeners y hace el reset inicial

  // 1. Todos los algoritmos ordenan correctamente (30 elementos aleatorios).
  //    Cada generador ordena su PROPIA copia, así que el estado final se lee
  //    del último frame emitido.
  for (const [name, gen] of Object.entries(algo.ALGORITHMS)) {
    const input = Array.from({ length: 30 }, () => Math.floor(Math.random() * 90) + 5);
    let last = null;
    for (const f of gen(input)) last = f; // consumir todos los frames
    const arr = last.arr;
    const sorted = arr.every((v, i) => i === 0 || arr[i - 1] <= v);
    const sameEls = eq([...arr].sort((a, b) => a - b), [...input].sort((a, b) => a - b));
    check(`${name}: ordena y conserva los elementos`, sorted && sameEls, `sorted=${sorted} sameEls=${sameEls}`);
  }

  // 2. Patrones de datos
  {
    const rev = algo.generateArray(20, "reversed");
    check("patrón reversed: descendente", rev.every((v, i) => i === 0 || rev[i - 1] >= v));
    const srt = algo.generateArray(20, "sorted");
    check("patrón sorted: ascendente", srt.every((v, i) => i === 0 || srt[i - 1] <= v));
    check("patrón few: valores de un conjunto pequeño", algo.generateArray(50, "few").every((v) => [15, 35, 60, 85, 100].includes(v)));
  }

  // 3. Edición manual de barras (arrastrar)
  {
    algo.reset();
    const before = algo.base();
    algo.startEdit(0);
    algo.applyEdit(0); // y=0 -> arriba del todo -> valor máximo (100)
    algo.endEdit();
    const after = algo.frames()[0].arr[0];
    check("drag hacia arriba: barra 0 pasa a valor máximo (100)", after === 100, `after=${after}`);
    check("el resto del array no cambia al editar una barra", eq(before.slice(1), algo.base().slice(1)));

    algo.startEdit(2);
    algo.applyEdit(100); // y=100 -> abajo del todo -> valor mínimo (5)
    algo.endEdit();
    check("drag hacia abajo: barra 2 pasa a valor mínimo (5)", algo.frames()[0].arr[2] === 5, `v=${algo.frames()[0].arr[2]}`);
  }

  // 4. Regeneración en vivo al cambiar el tamaño
  {
    algo.reset();
    getEl("size").value = "80";
    getEl("size").dispatch("input");
    await sleep(250); // espera el debounce de 120 ms
    check("cambiar tamaño regenera el array (40 -> 80)", algo.frames()[0].arr.length === 80, `len=${algo.frames()[0].arr.length}`);
    getEl("size").value = "40";
    getEl("size").dispatch("input");
    await sleep(250);
    check("volver a 40 restaura el tamaño", algo.frames()[0].arr.length === 40, `len=${algo.frames()[0].arr.length}`);
  }

  // 5. Benchmark: ejecuta todos los algoritmos sobre los mismos datos
  {
    getEl("size").value = "50";
    algo.runBenchmark();
    const html = getEl("benchResults").innerHTML;
    check("benchmark genera tabla con todos los algoritmos", ["Bubble Sort", "Quick Sort", "Heap Sort"].every((n) => html.includes(n)));
    check("benchmark marca al más rápido con clase 'best'", html.includes("best"));
  }
}

/* ======================= TRUTH TABLE BUILDER =========================== */

if (shouldRun("truth-table-builder")) {
  console.log("\n=== Truth Table Builder ===");

  const tt = loadApp(
    resolveAppPath("truth-table-builder"),
    `;globalThis.__test = { tokenize, parse, collectVars, evalNode, collectSubexprs,
       quineMcCluskey, renderTerm, simplifyToText, buildTable, label, MAX_VARS };`
  ).__test;

  function truthOf(expr) {
    const ast = tt.parse(tt.tokenize(expr));
    const vars = tt.collectVars(ast);
    const subexprs = tt.collectSubexprs(ast);
    const minterms = [];
    const total = 2 ** vars.length;
    for (let r = 0; r < total; r++) {
      const assign = {};
      for (let v = 0; v < vars.length; v++) assign[vars[v]] = Boolean((r >> (vars.length - 1 - v)) & 1);
      if (tt.evalNode(ast, assign, new Map())) minterms.push(r);
    }
    return { vars, subexprs, minterms, total };
  }

  // 6. Operadores básicos
  {
    check("A AND B -> minterms [3]", eq(truthOf("A AND B").minterms, [3]));
    check("A OR B -> minterms [1,2,3]", eq(truthOf("A OR B").minterms, [1, 2, 3]));
    check("A XOR B -> minterms [1,2]", eq(truthOf("A XOR B").minterms, [1, 2]));
    check("A -> B -> minterms [0,1,3]", eq(truthOf("A -> B").minterms, [0, 1, 3]));
    check("NOT A -> minterms [0]", eq(truthOf("NOT A").minterms, [0]));
  }

  // 7. Precedencia: ¬ > ∧ > ⊕ > ∨ > →
  {
    const orAnd = truthOf("A OR B AND C");
    check("A OR B AND C = A ∨ (B∧C)", eq(orAnd.minterms, [3, 4, 5, 6, 7]), JSON.stringify(orAnd.minterms));
    const notOr = truthOf("NOT A OR B");
    check("NOT A OR B = (¬A) ∨ B", eq(notOr.minterms, [0, 1, 3]), JSON.stringify(notOr.minterms));
    const imp = truthOf("A -> B OR C");
    check("A -> B OR C = A → (B∨C)", eq(imp.minterms, [0, 1, 2, 3, 5, 6, 7]), JSON.stringify(imp.minterms));
  }

  // 8. Errores de parseo
  {
    for (const bad of ["A AND", "(A OR B", "A $ B", "AND A"]) {
      let threw = false;
      try { tt.parse(tt.tokenize(bad)); } catch { threw = true; }
      check(`rechaza expresión inválida "${bad}"`, threw);
    }
  }

  // 9. Subexpresiones (columnas intermedias)
  {
    const s = truthOf("(A AND B) OR NOT C");
    check("(A∧B)∨¬C: 2 subexpresiones internas", s.subexprs.length === 2, `n=${s.subexprs.length}`);
    const d = truthOf("(A AND B) OR (A AND B)");
    check("subexpresiones duplicadas se muestran una sola vez", d.subexprs.length === 1, `n=${d.subexprs.length}`);
    const v = truthOf("A AND B");
    check("A AND B: sin subexpresiones (la raíz no se duplica)", v.subexprs.length === 0, `n=${v.subexprs.length}`);
  }

  // 10. Quine-McCluskey
  {
    const t1 = truthOf("A XOR B");
    check("A⊕B simplifica a 2 términos", eq(t1.minterms, [1, 2]) && tt.simplifyToText(t1.vars, t1.minterms).split(" ∨ ").length === 2);
    const t2 = truthOf("(A AND B AND C) OR (A AND B AND NOT C)");
    check("A∧B∧C ∨ A∧B∧¬C -> A ∧ B", tt.simplifyToText(t2.vars, t2.minterms) === "A ∧ B", tt.simplifyToText(t2.vars, t2.minterms));
    const t3 = truthOf("(A AND B) OR (A AND C) OR (B AND C)");
    check("mayoría: 3 implicantes", tt.simplifyToText(t3.vars, t3.minterms).split(" ∨ ").length === 3);
    const t4 = truthOf("A OR NOT A");
    check("tautología detectada", tt.simplifyToText(t4.vars, t4.minterms) === "1 (tautología)");
    const t5 = truthOf("A AND NOT A");
    check("contradicción detectada", tt.simplifyToText(t5.vars, t5.minterms) === "0 (contradicción)");
  }

  // 11. buildTable: render real y manejo de errores
  {
    getEl("expr").value = "A XOR B";
    tt.buildTable();
    const html = getEl("tableWrap").innerHTML;
    const trueCells = (html.match(/class="result true"/g) || []).length;
    const falseCells = (html.match(/class="result false"/g) || []).length;
    check("A XOR B: 4 filas (2 verdaderas, 2 falsas)", trueCells === 2 && falseCells === 2, `true=${trueCells} false=${falseCells}`);
    check("la tabla incluye la columna de la expresión", html.includes("⊕"));

    getEl("expr").value = "A AND";
    let threw = false;
    try { tt.buildTable(); } catch (e) { threw = true; }
    check("buildTable con expresión inválida no lanza y muestra error", !threw && getEl("result").hidden === true);
  }
}

/* ------------------------------ Resumen -------------------------------- */

console.log(`\n${pass} checks OK, ${fail} fallos`);
if (fail > 0) {
  console.log("\nFallos:");
  for (const f of fails) console.log(`  - ${f}`);
  process.exit(1);
}
