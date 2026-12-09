import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The extension's scripts are classic content scripts sharing one scope (no
// exports). Evaluate them together, in manifest order, and return the names
// asked for. Runs against vitest's jsdom globals (document, navigator, ...).
export function loadScripts(files, names) {
  const source = files
    .map((f) => readFileSync(resolve(import.meta.dirname, "../src", f), "utf8"))
    .join("\n;\n");
  return new Function(`${source}\nreturn { ${names.join(", ")} };`)();
}
