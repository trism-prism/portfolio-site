import { describe, expect, it } from "vitest";
import { GLOSSARY, segmentGloss } from "@utils/glossary";
import personalData from "../../data/personal.json";
import projectsData from "../../data/projects.json";
import experienceData from "../../data/experience.json";

const marked = (text: string) =>
   segmentGloss(text)
      .filter((segment) => segment.term)
      .map(({ term }) => term);

// En and em dash, built from code points so this file stays plain ASCII.
const DASHES = [0x2013, 0x2014].map((code) => String.fromCodePoint(code));

describe("glossary entries", () => {
   it("only defines terms that occur in the site copy", () => {
      const copy = JSON.stringify([personalData, projectsData, experienceData]);
      const found = new Set(marked(copy));
      for (const { term } of GLOSSARY) expect(found.has(term), term).toBe(true);
   });

   it("keeps each definition to one short plain sentence", () => {
      for (const { term, definition } of GLOSSARY) {
         expect(definition.split(/\s+/).length, term).toBeLessThanOrEqual(22);
         expect(
            DASHES.some((dash) => definition.includes(dash)),
            term,
         ).toBe(false);
         expect(definition.endsWith("."), term).toBe(true);
      }
   });

   it("never maps one surface form to two terms", () => {
      const forms = GLOSSARY.flatMap(({ match }) => match);
      expect(new Set(forms).size).toBe(forms.length);
   });
});
