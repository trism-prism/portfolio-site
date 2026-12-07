import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MEDIA_QUERIES } from "@/constants/theme";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import ContributionCalendar from "@pages/stats/ContributionCalendar";
import { fitWeeks } from "@pages/stats/calendarData";
import { SeenObserver } from "./helpers/seenObserver";

// The year is fetched once the grid comes near the viewport.
beforeEach(() => {
   vi.stubGlobal("IntersectionObserver", SeenObserver);
});

afterEach(() => {
   vi.unstubAllGlobals();
   vi.restoreAllMocks();
});

// The component loads its days through loadContributions; the test feeds it a
// fixed year so the dates below do not move with the clock.
vi.mock("@pages/stats/calendarData", async (importOriginal) => {
   const actual =
      await importOriginal<typeof import("@pages/stats/calendarData")>();
   const start = Date.UTC(2025, 10, 19);
   const days = Array.from({ length: 365 }, (_, index) => ({
      date: new Date(start + index * 86_400_000).toISOString().slice(0, 10),
      count: index % 7,
   }));
   return {
      ...actual,
      readCachedContributions: () => undefined,
      loadContributions: () => ({
         promise: new Promise((resolve) => setTimeout(() => resolve(days), 20)),
         release: () => {},
      }),
   };
});

const renderYear = (username: string) => {
   return render(
      <BreakpointProvider>
         <MotionPreferenceProvider>
            <ContributionCalendar username={username} />
         </MotionPreferenceProvider>
      </BreakpointProvider>,
   );
};

it("describes the year as one image, with no day dropdown (round 19)", async () => {
   const { container } = renderYear("calendar-summary");
   // the year renders as a transition (round 3), so give it time under load
   const heatmap = await screen.findByRole(
      "img",
      {
         name: /daily github contributions over the last year\. current streak/i,
      },
      { timeout: 5000 },
   );
   expect(heatmap).toBeTruthy();
   await waitFor(
      () =>
         expect(container.querySelector('.cal-grid [data-i="0"]')).toBeTruthy(),
      { timeout: 5000 },
   );
   expect(screen.queryByRole("combobox")).toBeNull();
   expect(container.querySelector("select")).toBeNull();
});

it("shows a day's tip on hover, and on a tap until the second tap", async () => {
   const { container } = renderYear("calendar-pointer");
   await waitFor(
      () => expect(container.querySelector('[data-i="3"]')).toBeTruthy(),
      { timeout: 5000 },
   );
   const day = container.querySelector<HTMLElement>('[data-i="3"]')!;
   const grid = container.querySelector<HTMLElement>(".cal-grid")!;

   // The cells come with the year's transition commit and the pointer
   // listeners in an effect just after it, so the first hover can land
   // before them under load (CI, 2026-12-07): hover until the tip shows.
   const tip = "3 contributions on Nov 22, 2025";
   await waitFor(() => {
      fireEvent.pointerMove(day, { pointerType: "mouse" });
      expect(screen.getByText(tip)).toBeTruthy();
   });
   fireEvent.pointerLeave(grid, { pointerType: "mouse" });
   expect(screen.queryByText(tip)).toBeNull();

   fireEvent.pointerDown(day, { pointerType: "touch" });
   fireEvent.click(day);
   expect(screen.getByText(tip)).toBeTruthy();
   fireEvent.click(day);
   expect(screen.queryByText(tip)).toBeNull();
});

it("fits the newest weeks to the width instead of scrolling sideways", () => {
   expect(fitWeeks(0, 53)).toBe(53); // unmeasured: the whole year
   expect(fitWeeks(1000, 53)).toBe(53);
   // 30px of day labels, then 11px cells with 3px gaps (and 1px spare).
   expect(fitWeeks(300, 53)).toBe(19);
   expect(fitWeeks(20, 53)).toBe(1);
});

it("draws only the weeks that fit on a narrow card", async () => {
   vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
   const { container } = renderYear("calendar-narrow");
   await waitFor(() =>
      expect(container.querySelector(".cal-grid [data-i]")).toBeTruthy(),
   );
   const cells = container.querySelectorAll<HTMLElement>(".cal-grid .cal-cell");
   expect(cells.length).toBeGreaterThan(18 * 7 - 7);
   expect(cells.length).toBeLessThanOrEqual(19 * 7);
   expect(container.querySelector(".cal-scroller")).toBeNull();
});

it("marks today by its date, not by its place at the end", async () => {
   // The fixture's year runs to 2026-11-18; the visitor's day is the 17th.
   vi.useFakeTimers({ toFake: ["Date"] });
   vi.setSystemTime(new Date(2026, 10, 17, 12));
   try {
      const { container } = renderYear("calendar-today");
      await waitFor(() =>
         expect(container.querySelector(".cal-grid [data-i]")).toBeTruthy(),
      );
      const marked = container.querySelectorAll<HTMLElement>("[data-today]");
      expect(marked).toHaveLength(1);
      const cells = container.querySelectorAll(".cal-grid .cal-cell");
      expect(marked[0]).toBe(cells[cells.length - 2]);
   } finally {
      vi.useRealTimers();
   }
});

it("shows four number tiles on a phone instead of the heatmap (round 18, B)", async () => {
   const media = globalThis.matchMedia("");
   globalThis.matchMedia = (query) => ({
      ...media,
      media: query,
      matches: query === MEDIA_QUERIES.mobile || query === MEDIA_QUERIES.tablet,
   });
   const { container } = renderYear("calendar-phone");
   const terms = await screen.findAllByRole("term");
   expect(terms.map((term) => term.textContent)).toEqual([
      "Active weeks",
      "Active days",
      expect.stringMatching(/^Best day/),
      "Busiest month",
   ]);
   await waitFor(() =>
      expect(screen.getAllByRole("definition")[1].textContent).toMatch(/^\d/),
   );
   expect(container.querySelector(".cal-grid")).toBeNull();
   expect(screen.queryByRole("combobox")).toBeNull();
});
