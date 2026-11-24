import {
   fireEvent,
   render,
   screen,
   waitFor,
   within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MEDIA_QUERIES } from "@/constants/theme";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import ContributionCalendar from "@pages/stats/ContributionCalendar";
import { fitWeeks } from "@pages/stats/calendarData";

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
      loadContributions: () =>
         new Promise((resolve) => setTimeout(() => resolve(days), 20)),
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

it("lets a keyboard visitor choose a day, read its count and reveal it in the heatmap", async () => {
   const { container } = renderYear("calendar-keyboard");
   const picker = await screen.findByRole<HTMLSelectElement>("combobox", {
      name: /daily github contributions/i,
   });
   const count = screen.getByRole("status");
   const options = within(picker).getAllByRole("option");
   expect(options).toHaveLength(365);
   expect(options[0].textContent).toBe("Nov 18, 2026");
   expect(options.at(-1)?.textContent).toBe("Nov 19, 2025");
   expect(picker.selectedOptions[0]).toBe(options[0]);
   expect(count.textContent).toBe("No contributions");

   const firstDay = container.querySelector<HTMLElement>('[data-i="0"]')!;
   picker.focus();
   // Native keyboard selection raises change on the same single tab stop.
   fireEvent.change(picker, { target: { value: "0" } });
   expect(document.activeElement).toBe(picker);
   expect(count.textContent).toBe("No contributions");
   expect(firstDay.hasAttribute("data-selected")).toBe(true);

   fireEvent.change(picker, { target: { value: "1" } });
   expect(count.textContent).toBe("1 contribution");
   expect(firstDay.hasAttribute("data-selected")).toBe(false);
});

it("keeps hover and touch tips independent of the selected day", async () => {
   const { container } = renderYear("calendar-pointer");
   await screen.findByRole("combobox");
   const day = container.querySelector<HTMLElement>('[data-i="3"]')!;
   const grid = container.querySelector<HTMLElement>(".cal-grid")!;

   fireEvent.pointerMove(day, { pointerType: "mouse" });
   const tip = "3 contributions on Nov 22, 2025";
   expect(screen.getByText(tip)).toBeTruthy();
   fireEvent.pointerLeave(grid, { pointerType: "mouse" });
   expect(screen.queryByText(tip)).toBeNull();

   fireEvent.pointerDown(day, { pointerType: "touch" });
   fireEvent.click(day);
   expect(screen.getByText(tip)).toBeTruthy();
   fireEvent.click(day);
   expect(screen.queryByText(tip)).toBeNull();
   expect(screen.getByRole("status").textContent).toBe("No contributions");
});

it("fits the newest weeks to the width instead of scrolling sideways", () => {
   expect(fitWeeks(0, 53)).toBe(53); // unmeasured: the whole year
   expect(fitWeeks(1000, 53)).toBe(53);
   // 30px of day labels, then 11px cells with 3px gaps (and 1px spare).
   expect(fitWeeks(300, 53)).toBe(19);
   expect(fitWeeks(20, 53)).toBe(1);
});

it("draws only the weeks that fit on a narrow card, and the picker keeps the year", async () => {
   vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
   const { container } = renderYear("calendar-narrow");
   const picker = await screen.findByRole("combobox");
   const cells = container.querySelectorAll<HTMLElement>(".cal-grid .cal-cell");
   expect(cells.length).toBeGreaterThan(18 * 7 - 7);
   expect(cells.length).toBeLessThanOrEqual(19 * 7);
   expect(cells[cells.length - 1].hasAttribute("data-today")).toBe(true);
   expect(within(picker).getAllByRole("option")).toHaveLength(365);
   expect(container.querySelector(".cal-scroller")).toBeNull();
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
      "Current streak",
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
