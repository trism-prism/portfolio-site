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

type Entry = (typeof GLOSSARY)[number];

/* The rules every entry keeps. data/glossary.json is empty at launch, so the
   rules also run on a sample, and must catch a bad one. */
const checkEntries = (entries: Entry[]) => {
   for (const { term, definition } of entries) {
      expect(definition.split(/\s+/).length, term).toBeLessThanOrEqual(22);
      expect(
         DASHES.some((dash) => definition.includes(dash)),
         term,
      ).toBe(false);
      expect(definition.endsWith("."), term).toBe(true);
   }
   const forms = entries.flatMap(({ match }) => match);
   expect(new Set(forms).size).toBe(forms.length);
};

const SAMPLE: Entry[] = [
   {
      term: "OU",
      match: ["OU", "OUs"],
      definition: "An organizational unit: a folder that groups accounts.",
   },
   {
      term: "SCP",
      match: ["SCP"],
      definition: "A service control policy: the most an account may do.",
   },
];

describe("glossary entries", () => {
   it("only defines terms that occur in the site copy", () => {
      const copy = JSON.stringify([personalData, projectsData, experienceData]);
      const found = new Set(marked(copy));
      for (const { term } of GLOSSARY) expect(found.has(term), term).toBe(true);
   });

   it("keeps each definition to one short plain sentence, each form once", () => {
      checkEntries(GLOSSARY);
      checkEntries(SAMPLE);
   });

   it("catches an entry that breaks a rule", () => {
      const [ou, scp] = SAMPLE;
      const bad: Entry[] = [
         { ...ou, definition: `${"word ".repeat(23)}.` },
         { ...ou, definition: `A unit ${DASHES[0]} a folder.` },
         { ...ou, definition: "No full stop" },
      ];
      for (const entry of bad) expect(() => checkEntries([entry])).toThrow();
      expect(() => checkEntries([ou, { ...scp, match: ["OU"] }])).toThrow();
   });
});
