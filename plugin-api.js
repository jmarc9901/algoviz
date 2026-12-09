/* AlgoViz extension registry — loaded before app.js and before plugins. */
(function (global) {
  "use strict";

  const algorithms = [];
  const languages = {};
  const ids = new Set();

  function makeFrame(arr, opts = {}) {
    return {
      arr: arr.slice(),
      compare: opts.compare || null,
      swap: opts.swap || null,
      write: opts.write || null,
      pivot: opts.pivot !== undefined ? opts.pivot : null,
      sorted: opts.sorted ? opts.sorted.slice() : [],
      line: opts.line !== undefined ? opts.line : null,
      vars: opts.vars ? { ...opts.vars } : null,
    };
  }

  function allIdx(n) {
    return Array.from({ length: n }, (_, index) => index);
  }

  function registerAlgorithm(definition) {
    if (!definition || typeof definition !== "object") {
      throw new TypeError("registerAlgorithm expects an object");
    }
    const id = String(definition.id || "").toLowerCase();
    if (!/^[a-z][a-z0-9-]{1,31}$/.test(id)) {
      throw new Error("Algorithm id must be lowercase letters, digits or dashes (2–32 chars)");
    }
    if (ids.has(id)) throw new Error(`Algorithm "${id}" is already registered`);
    if (!definition.name || typeof definition.name !== "string") {
      throw new Error("Algorithm name is required");
    }
    if (typeof definition.gen !== "function") {
      throw new Error("Algorithm gen must be a generator function");
    }
    if (!Array.isArray(definition.pseudocode) || !definition.pseudocode.length) {
      throw new Error("Algorithm pseudocode must be a non-empty array");
    }
    const normalized = {
      ...definition,
      id,
      name: definition.name.trim(),
      pseudocode: definition.pseudocode.map(String),
      complexity: definition.complexity || "",
      category: definition.category || "plugin",
      plugin: true,
    };
    ids.add(id);
    algorithms.push(normalized);
    return id;
  }

  function registerLanguage(code, pack) {
    const normalizedCode = String(code || "").toLowerCase();
    if (!/^[a-z]{2}(-[a-z]{2,4})?$/.test(normalizedCode)) {
      throw new Error("Language code must look like en, es or pt-br");
    }
    if (!pack || typeof pack !== "object" || !pack.strings || typeof pack.strings !== "object") {
      throw new Error("Language packs need a name and a strings object");
    }
    languages[normalizedCode] = {
      name: pack.name || normalizedCode,
      strings: { ...pack.strings },
    };
    return normalizedCode;
  }

  global.AlgoVizPlugins = {
    algorithms,
    languages,
    makeFrame,
    allIdx,
    registerAlgorithm,
    registerLanguage,
  };
})(globalThis);
