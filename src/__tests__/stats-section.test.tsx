import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import achievements from "@content/achievements.json";

/* Stats shows only sourced numbers (round 47): today the GitHub card alone,
   with no band and no platforms heading. A platform added later (Tristan:
   "make sure the site can add them") brings its card, its band group and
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

const renderStats = async (data: typeof achievements) => {
   vi.resetModules();
   // The heatmap reads the contributions API live; a test never goes out.
   vi.stubGlobal("fetch", async () =>
      Response.json({ contributions: [{ date: "2026-11-26", count: 2 }] }),
   );
   vi.doMock("@content/achievements.json", () => ({ default: data }));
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
   vi.unstubAllGlobals();
});

it("is the GitHub card alone while no band group has sourced numbers", async () => {
   const { container } = await renderStats(achievements);
   expect(await screen.findByText("@trism-prism")).toBeTruthy();
   expect(screen.queryByText("Coding Platform Profiles")).toBeNull();
   expect(screen.queryByText("LeetCode")).toBeNull();
   expect(container.querySelectorAll(".lh-subhead")).toHaveLength(0);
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
   expect(await screen.findByText("Coding Platform Profiles")).toBeTruthy();
   expect(screen.getByText("Competitive programming")).toBeTruthy();
   expect(screen.getAllByText("LeetCode").length).toBeGreaterThan(0);
}, 20_000);
