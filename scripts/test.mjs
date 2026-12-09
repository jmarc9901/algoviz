// Run every Node test file without relying on Node's directory/glob semantics,
// which differ between Node 20/22 and newer releases.
import { readdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = readdirSync(join(root, "tests"))
  .filter((file) => file.endsWith(".test.mjs"))
  .sort()
  .map((file) => join("tests", file));
const watch = process.argv.includes("--watch");
const args = ["--test", ...(watch ? ["--watch"] : []), ...files];
const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit" });

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
