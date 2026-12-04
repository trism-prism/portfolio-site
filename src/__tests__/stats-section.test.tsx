import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import achievements from "@content/achievements.json";
import projects from "@content/projects.json";
import { SeenObserver } from "./helpers/seenObserver";

/* Stats shows only sourced numbers (round 47): when no band group has
   sourced numbers, Stats renders the GitHub card alone with no band and no
   platforms heading. A platform or merged OSS PR brings its band group and
   the heading back with no code change. */

// A test fixture, not site content: a LeetCode record as the weekly sync
// writes it.
const leetcode = {
   username: "fixture",
   url: "https://leetcode.com/u/fixture/",
   problems_solved: "120+",
   hard_solved: "15+",
   contests: "3",
   best_rating: "1650",
   best_contest_rank: "900",
   badge: "Knight",
   top_percentage: "20%",
   solved_by_difficulty: { easy: 60, medium: 45, hard: 15 },
   rating_history: [
      ["2026-09-01", 1500],
      ["2026-10-01", 1580],
      ["2026-11-01", 1650],
   ],
};

const renderStats = async (
   data: typeof achievements,
   projectsData: typeof projects = projects,
) => {
   vi.resetModules();
   // The heatmap reads the contributions API live; a test never goes out.
   vi.stubGlobal("fetch", async () =>
      Response.json({ contributions: [{ date: "2026-11-26", count: 2 }] }),
   );
   // The heatmap fetches once it comes near the viewport.
   vi.stubGlobal("IntersectionObserver", SeenObserver);
   vi.doMock("@content/achievements.json", () => ({ default: data }));
   vi.doMock("@content/projects.json", () => ({ default: projectsData }));
   const { BreakpointProvider } = await import("@hooks/BreakpointProvider");
   const { MotionPreferenceProvider } =
      await import("@hooks/MotionPreferenceProvider");
   const { SectionNavigationProvider } =
      await import("@hooks/SectionNavigationProvider");
   const { default: Stats } = await import("@pages/stats/Stats");
   const Wrap = ({ children }: { children: ReactNode }) => (
      <BreakpointProvider>
         <MotionPreferenceProvider>
            <SectionNavigationProvider>{children}</SectionNavigationProvider>
         </MotionPreferenceProvider>
      </BreakpointProvider>
   );
   return render(
      <Wrap>
         <Stats />
      </Wrap>,
   );
};

afterEach(() => {
   vi.doUnmock("@content/achievements.json");
   vi.doUnmock("@content/projects.json");
   vi.unstubAllGlobals();
});

it("is the GitHub card alone while no band group has sourced numbers", async () => {
   const noMergedPrs = {
      ...projects,
      open_source_contributions: [],
   } as typeof projects;
   const { container } = await renderStats(achievements, noMergedPrs);
   expect(await screen.findByText("@trism-prism")).toBeTruthy();
   expect(screen.queryByText("Platform stats")).toBeNull();
   expect(screen.queryByText("LeetCode")).toBeNull();
   expect(container.querySelectorAll(".lh-subhead")).toHaveLength(0);
}, 20_000);

it("renders the open source band when merged PRs exist without a combined stars tile", async () => {
   // A fixed merged PR, so the test does not hang on today's data.
   const oneMergedPr = {
      ...projects,
      open_source_contributions: [
         {
            repo: "[owner/repo]",
            stars: 12_000,
            title: "[A merged fix]",
            url: "https://github.com/owner/repo/pull/1",
            status: "merged",
            merged_at: "2026-11-01",
         },
      ],
   } as typeof projects;
   await renderStats(achievements, oneMergedPr);
   expect(await screen.findByText("Platform stats")).toBeTruthy();
   expect(screen.getByText("Open source")).toBeTruthy();
   expect(screen.getByText("PRs merged upstream")).toBeTruthy();
   expect(screen.getByText("Projects contributed to")).toBeTruthy();
   expect(screen.queryByText("Upstream repo stars")).toBeNull();
}, 20_000);

it("keeps GitHub card header metrics and phone tiles disjoint with no duplicate labels", async () => {
   const { MEDIA_QUERIES } = await import("@/constants/theme");
   const originalMatchMedia = globalThis.matchMedia;
   const media = originalMatchMedia("");
   globalThis.matchMedia = (query) => ({
      ...media,
      media: query,
      matches: query === MEDIA_QUERIES.mobile || query === MEDIA_QUERIES.tablet,
   });
   try {
      const { container } = await renderStats(achievements, projects);
      await screen.findByText("@trism-prism");
      const headerLabels = Array.from(
         container.querySelectorAll(".lh-metric-label"),
      ).map((el) => el.textContent?.trim());
      const tileLabels = Array.from(
         container.querySelectorAll(".cal-tile .lh-stat-note"),
      ).map((el) => el.textContent?.trim());
      expect(headerLabels).toContain("Longest streak");
      expect(tileLabels.length).toBe(4);
      expect(new Set(tileLabels).size).toBe(tileLabels.length);
      for (const label of tileLabels) {
         expect(headerLabels).not.toContain(label);
      }
   } finally {
      globalThis.matchMedia = originalMatchMedia;
   }
}, 20_000);

it("brings a platform's card, band group and heading back once it has data", async () => {
   const withLeetcode = {
      ...achievements,
      coding_platform_stats: {
         ...achievements.coding_platform_stats,
         leetcode,
      },
   };
   await renderStats(withLeetcode as typeof achievements);
   expect(await screen.findByText("Platform stats")).toBeTruthy();
   expect(screen.getByText("Competitive programming")).toBeTruthy();
   expect(screen.getAllByText("LeetCode").length).toBeGreaterThan(0);
}, 20_000);
