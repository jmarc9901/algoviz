// Tiny DOM stub used to run app.js (a classic browser script) under Node.
import { readFileSync } from "node:fs";
import vm from "node:vm";

export function makeEl(tagName = "div") {
  const el = {
    tagName: String(tagName).toUpperCase(),
    nodeName: String(tagName).toUpperCase(),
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
    tabIndex: 0,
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
        stopPropagation() {},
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
    append(...nodes) {
      nodes.forEach((node) => el.appendChild(node));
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
    remove() {
      if (el.parentNode) el.parentNode.removeChild(el);
    },
    contains(node) {
      if (node === el) return true;
      return el.children.some((child) => child.contains && child.contains(node));
    },
    setPointerCapture() {},
    releasePointerCapture() {},
    showModal() {
      el.open = true;
      el.hidden = false;
    },
    close() {
      el.open = false;
      el.dispatch("close");
    },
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
    focus() {
      el.focused = true;
    },
  };

  let className = "";
  Object.defineProperty(el, "className", {
    get() {
      return className;
    },
    set(value) {
      className = String(value);
      el.classList._set = new Set(className.split(/\s+/).filter(Boolean));
    },
  });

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

function makeStore(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(String(key), String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
    clear() {
      data.clear();
    },
    _data: data,
  };
}

function makeSandbox(options = {}) {
  const documentElement = makeEl();
  const body = makeEl();
  const document = {
    documentElement,
    body,
    title: "",
    getElementById: getEl,
    createElement: (tagName) => makeEl(tagName),
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      (docHandlers[type] ||= []).push(fn);
    },
  };

  const search = options.search || "";
  const location = {
    search,
    pathname: "/",
    origin: "http://localhost",
    href: `http://localhost/${search}`,
  };
  const history = {
    replaceState(_state, _title, url) {
      const parsed = new URL(url, location.href);
      location.search = parsed.search;
      location.href = parsed.href;
    },
  };
  const prefs = options.prefs ? { "algoviz.prefs.v1": JSON.stringify(options.prefs) } : {};
  const localStorage = makeStore(prefs);
  const navigator = {
    language: options.lang || "en-US",
    clipboard: { writeText: () => Promise.resolve() },
  };

  return {
    document,
    location,
    history,
    localStorage,
    navigator,
    URL,
    URLSearchParams,
    getComputedStyle: () => ({ backgroundColor: "#0f1220" }),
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

export function loadApp(relPath, probe = "", options = {}) {
  resetEls();
  for (const key of Object.keys(docHandlers)) delete docHandlers[key];
  const code = readFileSync(relPath, "utf8");
  const sandbox = makeSandbox(options);
  vm.createContext(sandbox);
  for (const preludePath of options.prelude || []) {
    vm.runInContext(readFileSync(preludePath, "utf8"), sandbox, { filename: preludePath });
  }
  vm.runInContext(code + "\n" + probe, sandbox, { filename: relPath });
  return sandbox;
}
