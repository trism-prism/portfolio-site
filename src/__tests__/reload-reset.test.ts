import { afterEach, describe, expect, it, vi } from "vitest";

/* A reload starts at the top with a clean URL and no restored scroll; any
   other arrival keeps its hash (final review, Phase 3). */

type NavType = "reload" | "navigate" | "back_forward";

const arrive = async (type: NavType, url = "/#experience") => {
   vi.resetModules();
   globalThis.history.replaceState(null, "", url);
   globalThis.history.scrollRestoration = "auto";
   vi.spyOn(globalThis.performance, "getEntriesByType").mockReturnValue([
      { type } as PerformanceNavigationTiming,
   ]);
   const scrollTo = vi
      .spyOn(globalThis, "scrollTo")
      .mockImplementation(() => {});
   const { clearHashOnReload } = await import("@utils/reloadReset");
   clearHashOnReload();
   return scrollTo;
};

describe("clearHashOnReload", () => {
   afterEach(() => {
      vi.restoreAllMocks();
      globalThis.history.replaceState(null, "", "/");
   });

   it("clears the hash and query, turns off scroll restoration, and goes to the top on a reload", async () => {
      const scrollTo = await arrive("reload", "/?project=kiln#projects");
      expect(globalThis.location.hash).toBe("");
      expect(globalThis.location.search).toBe("");
      expect(globalThis.history.scrollRestoration).toBe("manual");
      expect(scrollTo).toHaveBeenCalledWith(0, 0);
   });

   it.each(["navigate", "back_forward"] as const)(
      "leaves a %s arrival alone",
      async (type) => {
         const scrollTo = await arrive(type);
         expect(globalThis.location.hash).toBe("#experience");
         expect(globalThis.history.scrollRestoration).toBe("auto");
         expect(scrollTo).not.toHaveBeenCalled();
      },
   );

   it("runs once per page load", async () => {
      await arrive("reload");
      const { clearHashOnReload } = await import("@utils/reloadReset");
      globalThis.history.replaceState(null, "", "/#contact");
      clearHashOnReload();
      expect(globalThis.location.hash).toBe("#contact");
   });
});
