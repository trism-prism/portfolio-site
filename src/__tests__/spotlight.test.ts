import { describe, expect, it } from "vitest";
import type { Project } from "@/types";
import { getSpotlightSlug, pickSpotlight } from "@data/projects";
import projectsData from "@content/projects.json";

/* D6 (final review): the pin wins when it names a Featured project;
   otherwise the newest Featured project is the spotlight. */

const featured = (slug: string, date: string) =>
   ({ slug, date, category: "Featured" }) as Project;

const OLD = featured("old", "June 2026");
const NEW = featured("new", "November 2026");
const TIE = featured("tie", "November 2026");

describe("pickSpotlight", () => {
   it("takes the newest Featured project with no pin", () => {
      expect(pickSpotlight([OLD, NEW])).toBe("new");
      expect(pickSpotlight([OLD, NEW], null)).toBe("new");
   });

   it("keeps array order on a date tie", () => {
      expect(pickSpotlight([NEW, TIE])).toBe("new");
      expect(pickSpotlight([TIE, NEW])).toBe("tie");
   });

   it("lets a pin naming a Featured project win over a newer one", () => {
      expect(pickSpotlight([OLD, NEW], "old")).toBe("old");
   });

   it("ignores a pin that names no Featured project", () => {
      expect(pickSpotlight([OLD, NEW], "gone")).toBe("new");
   });

   it("is null with no Featured project, pinned or not", () => {
      expect(pickSpotlight([])).toBeNull();
      expect(pickSpotlight([], "old")).toBeNull();
   });
});

describe("getSpotlightSlug", () => {
   it.runIf(projectsData.spotlight)("follows the data's pin", () => {
      expect(getSpotlightSlug()).toBe(projectsData.spotlight);
   });
});
