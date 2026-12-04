import { render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import ContributionCalendar from "@pages/stats/ContributionCalendar";
import { loadContributions } from "@pages/stats/calendarData";
import { SeenObserver } from "./helpers/seenObserver";

/* The Stats heatmap's live fetch (final review, Phase 5): an HTTP error, a
   timeout, a malformed or empty year. Each test uses its own username: the
   loader caches by name for the page's life. */

const json = (body: unknown, status = 200) =>
   new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
   });

const DAY = { date: "2026-11-30", count: 3 };

beforeEach(() => {
   vi.stubGlobal("IntersectionObserver", SeenObserver);
});

afterEach(() => {
   vi.unstubAllGlobals();
   vi.restoreAllMocks();
});

describe("loadContributions", () => {
   it("fails on an HTTP error and lets a later load try again", async () => {
      const fetch = vi
         .fn()
         .mockResolvedValueOnce(json({}, 502))
         .mockResolvedValueOnce(json({ contributions: [DAY] }));
      vi.stubGlobal("fetch", fetch);

      await expect(loadContributions("fetch-http").promise).rejects.toThrow(
         /502/,
      );
      await expect(loadContributions("fetch-http").promise).resolves.toEqual([
         DAY,
      ]);
      expect(fetch).toHaveBeenCalledTimes(2);
   });

   it("gives up when the request times out", async () => {
      const timer = new AbortController();
      vi.spyOn(AbortSignal, "timeout").mockReturnValue(timer.signal);
      vi.stubGlobal(
         "fetch",
         vi.fn(
            (_url: string, init?: RequestInit) =>
               new Promise((_resolve, reject) => {
                  init?.signal?.addEventListener("abort", () =>
                     reject(new DOMException("timed out", "TimeoutError")),
                  );
               }),
         ),
      );

      const { promise } = loadContributions("fetch-timeout");
      timer.abort();
      await expect(promise).rejects.toThrow(/timed out/);
   });

   it("rejects a payload without a contributions list", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ total: 4 })));
      await expect(loadContributions("fetch-shape").promise).rejects.toThrow(
         /Unexpected contributions payload/,
      );
   });

   it("keeps only well-formed days, oldest first", async () => {
      vi.stubGlobal(
         "fetch",
         vi.fn().mockResolvedValue(
            json({
               contributions: [
                  DAY,
                  { date: "2026-11-29", count: 1 },
                  { date: "yesterday", count: 2 },
                  { date: "2026-11-28", count: -1 },
               ],
            }),
         ),
      );
      await expect(loadContributions("fetch-days").promise).resolves.toEqual([
         { date: "2026-11-29", count: 1 },
         DAY,
      ]);
   });
});

const renderYear = (username: string) =>
   render(
      <BreakpointProvider>
         <MotionPreferenceProvider>
            <ContributionCalendar username={username} />
         </MotionPreferenceProvider>
      </BreakpointProvider>,
   );

describe("the heatmap's fetch states", () => {
   it("leaves the card when the year fails to load", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({}, 500)));
      const { container } = renderYear("calendar-error");
      expect(container.querySelector(".cal")).toBeTruthy();
      await waitFor(() => expect(container.querySelector(".cal")).toBeNull());
      expect(warn).toHaveBeenCalled();
   });

   it("leaves the card when the year has no days", async () => {
      vi.stubGlobal(
         "fetch",
         vi.fn().mockResolvedValue(json({ contributions: [] })),
      );
      const { container } = renderYear("calendar-empty");
      expect(container.querySelector(".cal")).toBeTruthy();
      await waitFor(() => expect(container.querySelector(".cal")).toBeNull(), {
         timeout: 5000,
      });
   });
});
