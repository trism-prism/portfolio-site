import { describe, expect, it } from "vitest";
import { LANTERN } from "@/constants/lantern";
import exceptions from "./helpers/colour-exceptions.json";

/* STYLE-SPEC §12 and C-1 to C-5: the site's code paints only the Lantern
   tokens. A colour outside them lives in one of the files listed in
   helpers/colour-exceptions.json, with its reason, and only the colours
   listed there; anything else fails. Drawn art (covers, scenes, the lantern
   and intro art, case-study demos) is held by its own rules (§5, §8, §9).
   And every component is on the Lantern layer by default: none uses
   upstream's look. */

/* Vite lists the files; they're read from disk, since the test runner hands
   most CSS back empty. */
const LISTED = import.meta.glob(
   [
      "/src/**/*.{css,ts,tsx}",
      "!/src/__tests__/**",
      "!/src/pages/projects/covers/**",
      "!/src/pages/projects/demos/**",
      "!/src/pages/experience/scenes/**",
      "!/src/pages/services/animations/**",
      "!/src/components/layout/Footer/scenes/**",
      // the page's world: pixel art cut from the footer scene's stone
      "!/src/components/world/**",
      "!/src/components/layout/intro/**",
      "!/src/components/lantern/lanternArt.ts",
      "!/src/lab/**",
   ],
   { query: "?url" },
);
const NODE_FS = "node:fs";
const { readFileSync } = (await import(/* @vite-ignore */ NODE_FS)) as {
   readFileSync: (path: string, encoding: "utf8") => string;
};
const files = Object.keys(LISTED).map((key) => {
   const file = key.replace(/^\//, "");
   return [file, readFileSync(file, "utf8")] as const;
});
const SOURCES = Object.fromEntries(
   files.map(([file, src]) => [`/${file}`, src]),
);
const norm = (hex: string) => {
   const h = hex.toLowerCase().replace("#", "");
   return (h.length === 3 ? [...h].map((c) => c + c).join("") : h).slice(0, 6);
};
const TOKENS = new Set(Object.values(LANTERN).map(norm));
const ALLOWED = exceptions.files as Record<
   string,
   { reason: string; colours: string[] }
>;
const coloursIn = (src: string) =>
   new Set(
      [
         ...src
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g),
      ].map((m) => norm(m[0])),
   );

/* Upstream's look, which no component may use (D-27 to D-29, the cleanup). */
const UPSTREAM_LOOK = [
   "btn-primary",
   "btn-outline",
   "btn-pill",
   "glass-card",
   "GLASS_BORDER",
   "animate-glow-pulse",
   "--ch-blue",
   "--ch-sky",
   "backdrop-blur",
];

describe("colours and the Lantern layer by default (STYLE-SPEC §12)", () => {
   it("reads the whole site's code", () => {
      expect(files.length).toBeGreaterThan(150);
   });

   it("paints only Lantern tokens, apart from the listed exceptions", () => {
      for (const [file, src] of files) {
         const extra = [...coloursIn(src)].filter((c) => !TOKENS.has(c));
         const allowed = new Set(ALLOWED[file]?.colours ?? []);
         const stray = extra.filter((c) => !allowed.has(c));
         expect(
            stray,
            `${file}: colours outside the tokens and its exceptions`,
         ).toEqual([]);
      }
   });

   it("lists no exception that is no longer needed", () => {
      for (const [file, { colours }] of Object.entries(ALLOWED)) {
         const src = SOURCES[`/${file}`];
         expect(src, `${file} is listed but gone`).toBeTypeOf("string");
         const used = coloursIn(src);
         for (const c of colours)
            expect(used.has(c), `${file} no longer uses #${c}`).toBe(true);
      }
   });

   it("keeps every component off upstream's look", () => {
      for (const [file, src] of files) {
         if (!/\.(tsx|css)$/.test(file) || file === "src/index.css") continue;
         for (const banned of UPSTREAM_LOOK) {
            expect(src.includes(banned), `${file} uses ${banned}`).toBe(false);
         }
      }
   });
});
