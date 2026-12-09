import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
   liveLinkLabel,
   resetWokenDemos,
   wakeLiveDemo,
} from "@/pages/projects/liveWake";

/* A demo on a host that sleeps: its details window wakes it once per page
   load, and its Live link says it may take a moment. */
describe("waking a live demo", () => {
   const fetchMock = vi.fn(() => Promise.resolve(new Response(null)));

   beforeEach(() => {
      resetWokenDemos();
      fetchMock.mockClear();
      vi.stubGlobal("fetch", fetchMock);
   });
   afterEach(() => vi.unstubAllGlobals());

   it("requests the wake URL once per page load, without CORS", () => {
      wakeLiveDemo("https://demo.example.com/api/health");
      wakeLiveDemo("https://demo.example.com/api/health");
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
         "https://demo.example.com/api/health",
         expect.objectContaining({ mode: "no-cors" }),
      );
   });

   it("does nothing for a project without a wake URL", () => {
      wakeLiveDemo(undefined);
      wakeLiveDemo("");
      expect(fetchMock).not.toHaveBeenCalled();
   });

   it("swallows a failed request", async () => {
      fetchMock.mockImplementationOnce(() =>
         Promise.reject(new TypeError("offline")),
      );
      expect(() => wakeLiveDemo("https://demo.example.com/x")).not.toThrow();
      await Promise.resolve();
   });

   it("labels the link for a sleeping demo only", () => {
      const labels = { live: "Live demo", live_waking: "Live demo (waking)" };
      expect(liveLinkLabel({}, labels)).toBe("Live demo");
      expect(
         liveLinkLabel({ live_wake: "https://demo.example.com/h" }, labels),
      ).toBe("Live demo (waking)");
   });
});
