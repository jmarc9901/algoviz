import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const embedPath = fileURLToPath(new URL("../embed.js", import.meta.url));
const source = readFileSync(embedPath, "utf8");

test("embed.js is safe to load outside a browser", () => {
  const context = vm.createContext({});
  assert.doesNotThrow(() => vm.runInContext(source, context, { filename: embedPath }));
  assert.equal(context.AlgoVizEmbed, undefined);
});
