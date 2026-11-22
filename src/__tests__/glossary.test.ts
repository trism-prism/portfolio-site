import { describe, expect, it, vi } from "vitest";
import { segmentGloss } from "@utils/glossary";

// The splitter is tested against a small fixed glossary, so these cases do not
// move with the site copy. glossary-data.test.ts checks the real entries.
vi.mock("../../data/glossary.json", () => ({
   default: [
      { term: "Alpha", match: ["Alpha", "Alphas"], definition: "A." },
      { term: "Beta", match: ["Beta"], definition: "B." },
      { term: "OU", match: ["OU"], definition: "C." },
      { term: "Delta", match: ["Delta", "Big Delta"], definition: "D." },
      { term: "Gamma-Delta", match: ["Gamma-Delta"], definition: "E." },
      { term: "Big Gamma", match: ["Big Gamma", "Gamma"], definition: "F." },
   ],
}));

const marked = (text: string) =>
   segmentGloss(text)
      .filter((segment) => segment.term)
      .map(({ at, text: part, term }) => ({ at, text: part, term }));

describe("segmentGloss", () => {
   it("returns no segments for an empty string and one plain run without terms", () => {
      expect(segmentGloss("")).toEqual([]);
      expect(segmentGloss("Plain words only.")).toEqual([
         { at: 0, text: "Plain words only." },
      ]);
   });

   it("covers the whole string with offsets that line up", () => {
      const text = "Alpha, Beta and OU on Delta, then Alpha.";
      const parts = segmentGloss(text);
      expect(parts.map((segment) => segment.text).join("")).toBe(text);
      for (const { at, text: part } of parts)
         expect(text.slice(at, at + part.length)).toBe(part);
   });

   it("marks only the first occurrence of each term", () => {
      expect(segmentGloss("Alpha plans, more Alpha")).toEqual([
         { at: 0, text: "Alpha", term: "Alpha" },
         { at: 5, text: " plans, more Alpha" },
      ]);
      expect(marked("Alphas here, Alpha there")).toEqual([
         { at: 0, text: "Alphas", term: "Alpha" },
      ]);
   });

   it("matches whole words only", () => {
      expect(marked("YOUR team, OUR OU")).toEqual([
         { at: 15, text: "OU", term: "OU" },
      ]);
      expect(marked("ROUTE Betas Alphabet")).toEqual([]);
      expect(marked("Alpha/Beta (Gamma-Delta)")).toEqual([
         { at: 0, text: "Alpha", term: "Alpha" },
         { at: 6, text: "Beta", term: "Beta" },
         { at: 12, text: "Gamma-Delta", term: "Gamma-Delta" },
      ]);
   });

   it("prefers the longest surface form", () => {
      expect(marked("Big Gamma, then Gamma")).toEqual([
         { at: 0, text: "Big Gamma", term: "Big Gamma" },
      ]);
      expect(marked("on Big Delta")).toEqual([
         { at: 3, text: "Big Delta", term: "Delta" },
      ]);
   });

   it("is case-sensitive so acronyms do not match ordinary words", () => {
      expect(marked("alpha and ALPHA and Ou")).toEqual([]);
   });
});
