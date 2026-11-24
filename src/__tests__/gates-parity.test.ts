import { describe, expect, it } from "vitest";
import ciYml from "../../.github/workflows/ci.yml?raw";
import syncYml from "../../.github/workflows/sync-live-data.yml?raw";
import checkPs1 from "../../scripts/check.ps1?raw";
import packageJson from "../../package.json?raw";

/* The site's gates are at least upstream's (docs/redesign/GATES.md): the CI
   workflow and the local gate (scripts/check.ps1) run every gate upstream's
   CI ran, in the same order, and the two lists never drift apart. */

const FILES: Record<string, string> = {
   ".github/workflows/ci.yml": ciYml,
   ".github/workflows/sync-live-data.yml": syncYml,
   "scripts/check.ps1": checkPs1,
   "package.json": packageJson,
};
const read = (path: string) => FILES[path];

/* Upstream's CI gates, portfolio-react 83b9cab, .github/workflows/ci-cd.yml,
   job `ci`, in order. */
const UPSTREAM_GATES = [
   "pnpm format:check",
   "pnpm lint",
   "pnpm type-check",
   "pnpm validate:data",
   "pnpm test",
   "pnpm exec node scripts/audit-dependencies.js",
   "pnpm build",
];

/* `run:` commands of one job, in order, skipping the install. */
const jobRuns = (workflow: string, job: string) => {
   const start = workflow.indexOf(`\n   ${job}:\n`);
   expect(start, `job ${job}`).toBeGreaterThan(-1);
   const rest = workflow.slice(start + 1);
   const next = rest.slice(1).search(/\n {3}[\w-]+:\n/);
   const body = next === -1 ? rest : rest.slice(0, next + 1);
   return [...body.matchAll(/^\s+run: (.+)$/gm)]
      .map((m) => m[1].trim())
      .filter((cmd) => !cmd.startsWith("pnpm install"));
};

/* The commands check.ps1 runs at a tier, in order. */
const checkSteps = (tier: "fast" | "quick" | "full") =>
   [
      ...read("scripts/check.ps1").matchAll(
         /^\s*Step '[^']+' @\(([^)]*)\) \{ (.+) \}$/gm,
      ),
   ]
      .filter((m) => m[1].includes(`'${tier}'`))
      .map((m) => m[2].trim());

describe("gates parity with upstream", () => {
   const ci = jobRuns(read(".github/workflows/ci.yml"), "ci");

   it("runs every upstream gate in CI, in upstream's order", () => {
      expect(ci).toEqual(UPSTREAM_GATES);
   });

   it("runs the same gates locally at the full tier, in the same order", () => {
      expect(checkSteps("full")).toEqual(ci);
   });

   it("keeps the cheaper tiers as prefixes of the full gate", () => {
      const full = checkSteps("full");
      for (const tier of ["fast", "quick"] as const) {
         const steps = checkSteps(tier);
         expect(steps.length).toBeGreaterThan(0);
         expect(full.slice(0, steps.length)).toEqual(steps);
      }
      expect(checkSteps("fast")).toContain("pnpm format:check");
   });

   it("validates the data before every build", () => {
      const pkg = JSON.parse(read("package.json")) as {
         scripts: Record<string, string>;
      };
      expect(pkg.scripts.prebuild).toBe("pnpm validate:data");
      expect(pkg.scripts["format:check"]).toBe("prettier . --check");
   });

   it("validates synced data before the bot can commit it", () => {
      const sync = jobRuns(
         read(".github/workflows/sync-live-data.yml"),
         "sync",
      );
      const fetchAt = sync.indexOf("node scripts/sync-live-data.js");
      const validateAt = sync.indexOf("pnpm validate:data");
      expect(fetchAt).toBeGreaterThan(-1);
      expect(validateAt).toBeGreaterThan(fetchAt);
      /* the job that holds the write token runs no package code */
      const openPr = jobRuns(
         read(".github/workflows/sync-live-data.yml"),
         "open-pr",
      ).join("\n");
      expect(openPr).not.toMatch(/\bpnpm\b|\bnpm\b|\bnode\b/);
   });
});
