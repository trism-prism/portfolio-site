import { describe, expect, it } from "vitest";

/* S-7: no dropdown lists (Tristan, round 19). A short choice is a row of
   chips, a long one is searched; nobody scrolls a native select or a long
   menu to find something. */

const SOURCES = import.meta.glob<string>(
   ["/src/**/*.tsx", "!/src/__tests__/**"],
   { query: "?raw", import: "default", eager: true },
);

describe("no dropdown lists (S-7)", () => {
   it("finds the site's components", () => {
      expect(Object.keys(SOURCES).length).toBeGreaterThan(50);
   });

   it("never renders a select or a datalist", () => {
      for (const [path, src] of Object.entries(SOURCES)) {
         const code = src.replace(/\/\*[\s\S]*?\*\//g, "");
         const hit = code.match(/<(select|datalist)\b/);
         expect(hit, `${path} renders a <${hit?.[1]}>`).toBeNull();
      }
   });
});
