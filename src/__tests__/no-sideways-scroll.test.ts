import { describe, expect, it } from "vitest";

/* S-6: nothing on the site scrolls sideways, at any width (Tristan, round
   16). A part that doesn't fit changes its layout, length or size instead,
   so no stylesheet or class list may ask for a horizontal scroller. The live
   page is swept at six widths by tools/review/sideways.cjs. */

// The site's sources as text. CSS modules don't come back from Vite as text,
// so they are left to the live sweep (only MakerMark.module.css, upstream's).
const SOURCES = import.meta.glob<string>(
   [
      "/src/**/*.css",
      "/src/**/*.tsx",
      "/src/**/*.ts",
      "!/src/**/*.module.css",
      "!/src/__tests__/**",
   ],
   { query: "?raw", import: "default", eager: true },
);

// Comments name what they forbid, so they are left out.
const strip = (src: string) =>
   src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const SIDEWAYS = [
   // CSS: a horizontal (or two-way) scroller, or snap along x.
   /overflow-x\s*:\s*(auto|scroll)/,
   /overflow\s*:\s*(auto|scroll)/,
   /scroll-snap-type\s*:\s*(x|both)/,
   // Inline styles and Tailwind classes doing the same.
   /overflowX\s*:\s*["'](auto|scroll)["']/,
   /overflow\s*:\s*["'](auto|scroll)["']/,
   /\boverflow-(x-)?(auto|scroll)\b/,
   /\bsnap-(x|both)\b/,
];

describe("no sideways scrolling (S-6)", () => {
   it("finds the site's sources", () => {
      expect(Object.keys(SOURCES).length).toBeGreaterThan(50);
   });

   it("never asks for a horizontal scroller", () => {
      for (const [path, src] of Object.entries(SOURCES)) {
         const code = strip(src);
         for (const pattern of SIDEWAYS) {
            const hit = code.match(pattern);
            expect(hit, `${path}: "${hit?.[0]}" scrolls sideways`).toBeNull();
         }
      }
   });
});
