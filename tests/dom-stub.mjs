// Tiny DOM stub used to run app.js (a classic browser script) under Node.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export function makeEl() {
  const el = {
    value: "",
    max: "",
    min: "",
    textContent: "",
    innerHTML: "",
    hidden: false,
    dataset: {},
    style: {},
    className: "",
    children: [],
    parentNode: null,
    _handlers: {},
    _attributes: {},
    classList: {
      _set: new Set(),
      add(...classes) {
        classes.forEach((c) => this._set.add(String(c)));
      },
      remove(...classes) {
        classes.forEach((c) => this._set.delete(String(c)));
      },
      contains(c) {
        return this._set.has(String(c));
      },
      toggle(c, force) {
        const on = force === undefined ? !this.contains(c) : Boolean(force);
        if (on) this.add(c);
        else this.remove(c);
        return on;
      },
    },
    addEventListener(type, fn) {
      (this._handlers[type] ||= []).push(fn);
    },
    removeEventListener(type, fn) {
      const list = this._handlers[type] || [];
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    },
    dispatch(type, ev = {}) {
      const event = {
        type,
        target: el,
        currentTarget: el,
        preventDefault() {},
        ...ev,
      };
      for (const fn of this._handlers[type] || []) fn(event);
      return event;
    },
    appendChild(child) {
      child.parentNode = el;
      el.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      el.children = [];
      nodes.forEach((node) => el.appendChild(node));
    },
    removeChild(child) {
      const i = el.children.indexOf(child);
      if (i >= 0) el.children.splice(i, 1);
      child.parentNode = null;
      return child;
    },
    setPointerCapture() {},
    releasePointerCapture() {},
    getBoundingClientRect() {
      return { top: 0, left: 0, width: 100, height: 100 };
    },
    closest(selector) {
      const cls = selector.startsWith(".") ? selector.slice(1) : selector;
      return el.classList.contains(cls) ? el : null;
    },
    setAttribute(name, value) {
      el._attributes[name] = String(value);
    },
    getAttribute(name) {
      return el._attributes[name];
    },
    querySelectorAll() {
      return [];
    },
    focus() {},
  };
  return el;
}

const els = new Map();

export function resetEls() {
  els.clear();
}

export function getEl(id) {
  if (!els.has(id)) els.set(id, makeEl());
  return els.get(id);
}

const docHandlers = {};

function makeSandbox() {
  const document = {
    getElementById: getEl,
    createElement: () => makeEl(),
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      (docHandlers[type] ||= []).push(fn);
    },
  };

  return {
    document,
    performance: { now: () => performance.now() },
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (t) => clearTimeout(t),
    setInterval: (fn, ms) => setInterval(fn, ms),
    clearInterval: (t) => clearInterval(t),
    console,
  };
}

export function dispatchDocument(type, ev = {}) {
  for (const fn of docHandlers[type] || []) {
    fn({ type, preventDefault() {}, ...ev });
  }
}

export function loadApp(relPath, probe = "") {
  resetEls();
  for (const key of Object.keys(docHandlers)) delete docHandlers[key];
  const code = readFileSync(relPath, "utf8");
  const sandbox = makeSandbox();
  vm.createContext(sandbox);
  vm.runInContext(code + "\n" + probe, sandbox, { filename: relPath });
  return sandbox;
}
