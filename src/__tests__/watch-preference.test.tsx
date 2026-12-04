import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { WatchPreferenceProvider } from "@hooks/WatchPreferenceProvider";
import useWatchPreference from "@hooks/useWatchPreference";

/* Watch mode (final review, Phase 5): Downpour by default, the choice kept
   in localStorage and mirrored on <html data-watch>. */

const KEY = "portfolio-watch-mode";

const Probe = () => {
   const { watchMode, setWatchMode } = useWatchPreference();
   return (
      <button type="button" onClick={() => setWatchMode("twilight")}>
         {watchMode}
      </button>
   );
};

const mount = () =>
   render(
      <WatchPreferenceProvider>
         <Probe />
      </WatchPreferenceProvider>,
   );

describe("Watch mode", () => {
   afterEach(() => {
      vi.restoreAllMocks();
      localStorage.clear();
      delete document.documentElement.dataset.watch;
   });

   it("starts in Downpour and marks the root", () => {
      mount();
      expect(screen.getByRole("button").textContent).toBe("downpour");
      expect(document.documentElement.dataset.watch).toBe("downpour");
   });

   it("keeps a change across a reload", () => {
      const first = mount();
      act(() => screen.getByRole("button").click());
      expect(document.documentElement.dataset.watch).toBe("twilight");
      expect(localStorage.getItem(KEY)).toBe("twilight");
      first.unmount();

      mount();
      expect(screen.getByRole("button").textContent).toBe("twilight");
   });

   it("ignores a stored value it does not know", () => {
      localStorage.setItem(KEY, "monsoon");
      mount();
      expect(screen.getByRole("button").textContent).toBe("downpour");
   });

   it("still works when storage refuses", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
         throw new Error("denied");
      });
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
         throw new Error("denied");
      });
      mount();
      expect(screen.getByRole("button").textContent).toBe("downpour");
      act(() => screen.getByRole("button").click());
      expect(document.documentElement.dataset.watch).toBe("twilight");
   });
});
