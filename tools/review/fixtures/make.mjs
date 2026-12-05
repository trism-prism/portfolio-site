#!/usr/bin/env node
/*
 * Writes a count fixture: every data file with n items of each kind
 * (scripts/lib/count-fixtures.js), for the dev server and the review
 * captures. Fixtures are generated, never committed.
 *
 *   node tools/review/fixtures/make.mjs <out dir> <n>
 *   CONTENT_DIR=<out dir> pnpm dev
 */
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { countFixture } from "../../../scripts/lib/count-fixtures.js";
import { DATA_FILES } from "../../../scripts/lib/data-files.js";
import { writeJson } from "../../../scripts/lib/write-json.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const [out, count] = process.argv.slice(2);
const n = Number(count);
if (!out || !Number.isInteger(n) || n < 0) {
   console.error("usage: node tools/review/fixtures/make.mjs <out dir> <n>");
   process.exit(1);
}
const data = Object.fromEntries(
   DATA_FILES.map((name) => [
      name,
      JSON.parse(readFileSync(join(ROOT, "data", `${name}.json`), "utf8")),
   ]),
);
const fixture = countFixture(data, n);
mkdirSync(out, { recursive: true });
for (const [name, value] of Object.entries(fixture)) {
   await writeJson(join(resolve(out), `${name}.json`), value);
}
console.log(`count fixture n=${n} -> ${resolve(out)}`);
