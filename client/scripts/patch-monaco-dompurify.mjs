import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const target = resolve(
  process.cwd(),
  "node_modules/monaco-editor/esm/vs/base/browser/dompurify/dompurify.js"
);

await writeFile(
  target,
  "export { default } from 'dompurify';\n",
  "utf8"
);

console.log("Monaco DOMPurify patch applied:", target);
