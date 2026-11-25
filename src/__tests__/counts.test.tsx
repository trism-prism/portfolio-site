import type { ComponentType, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import achievements from "@content/achievements.json";
import education from "@content/education.json";
import experience from "@content/experience.json";
import news from "@content/news.json";
import projects from "@content/projects.json";
import sections from "@content/sections.json";
import services from "@content/services.json";
import skills from "@content/skills.json";
import { countFixture } from "../../scripts/lib/count-fixtures.js";
import {
   SECTION_CONTENT,
   presentSectionIds,
} from "../../scripts/lib/presence.js";

/* The site at small counts (PLAN-growth §3.3, §4.4): with nothing to show a
   section leaves the page, and with 1, 2 or 3 items every section still
   renders them. The look at those counts is reviewed from captures of the
   same fixtures (tools/review/fixtures/make.mjs). */

const DATA = {
   achievements,
   education,
   experience,
   news,
   projects,
   sections,
   services,
   skills,
};
const IDS = Object.keys(SECTION_CONTENT);
const fixture = (n: number) => countFixture(DATA, n);

const Providers = async () => {
   const { BreakpointProvider } = await import("@hooks/BreakpointProvider");
   const { MotionPreferenceProvider } =
      await import("@hooks/MotionPreferenceProvider");
   const { SectionNavigationProvider } =
      await import("@hooks/SectionNavigationProvider");
   return ({ children }: { children: ReactNode }) => (
      <BreakpointProvider>
         <MotionPreferenceProvider>
            <SectionNavigationProvider>{children}</SectionNavigationProvider>
         </MotionPreferenceProvider>
      </BreakpointProvider>
   );
};

const PAGES = {
   "projects/Projects": () => import("../pages/projects/Projects"),
   "news/News": () => import("../pages/news/News"),
   "experience/Experience": () => import("../pages/experience/Experience"),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

/* Render one section with its content files swapped for a fixture. */
const renderSection = async (
   page: keyof typeof PAGES,
   n: number,
   files: (keyof typeof DATA)[],
) => {
   vi.resetModules();
   const data = fixture(n);
   for (const name of files) {
      vi.doMock(`@content/${name}.json`, () => ({ default: data[name] }));
   }
   vi.doMock("virtual:section-presence", () => ({
      PRESENT_SECTIONS: presentSectionIds(IDS, data),
   }));
   const Wrap = await Providers();
   const { default: Section } = await PAGES[page]();
   return render(
      <Wrap>
         <Section />
      </Wrap>,
   );
};

afterEach(() => {
   vi.doUnmock("virtual:section-presence");
   for (const name of Object.keys(DATA)) vi.doUnmock(`@content/${name}.json`);
});

describe("sections at small counts", () => {
   it("hides every section with nothing to show, and keeps About and Contact", () => {
      expect(presentSectionIds(IDS, fixture(0))).toEqual(["about", "contact"]);
      for (const n of [1, 2, 3]) {
         expect(presentSectionIds(IDS, fixture(n))).toEqual(IDS);
      }
   });

   it("hides a section marked hidden, whatever it holds", () => {
      const data = fixture(3);
      const hidden = {
         ...data,
         sections: {
            ...data.sections,
            news: { ...data.sections.news, hidden: true },
         },
      };
      expect(presentSectionIds(IDS, hidden)).not.toContain("news");
   });

   it.each([1, 2, 3])(
      "renders %i project card(s)",
      async (n) => {
         const { container } = await renderSection("projects/Projects", n, [
            "projects",
         ]);
         /* chips show with two or more categories, and then the grid opens
            on Featured (on All when Featured is empty; PLAN-growth §3.3) */
         const list = fixture(n).projects.projects;
         const categories = new Set(list.map((p) => p.category));
         const featured = list.filter((p) => p.category === "Featured");
         const shown =
            categories.size >= 2 && featured.length ? featured.length : n;
         expect(container.querySelectorAll(".lh-project")).toHaveLength(shown);
      },
      20_000,
   );

   it.each([1, 2, 3])(
      "renders %i news row(s)",
      async (n) => {
         const { container } = await renderSection("news/News", n, ["news"]);
         expect(await screen.findAllByRole("listitem")).toHaveLength(n);
         expect(container.querySelector("#news, section")).toBeTruthy();
      },
      20_000,
   );

   it.each([1, 2, 3])(
      "renders %i role(s) on the timeline",
      async (n) => {
         await renderSection("experience/Experience", n, ["experience"]);
         const roles = fixture(n).experience.professional_experience;
         for (const role of roles) {
            expect(
               (await screen.findAllByText(role.position)).length,
            ).toBeGreaterThan(0);
         }
      },
      20_000,
   );
});
