import { afterEach, describe, expect, it, vi } from "vitest";

/* The page opened in an embedded browser (2026-12-07): painted art swaps in
   only once decoded, and a phone's stable height ignores its toolbars but
   follows a sheet that finishes opening and a rotation. */

const touchScreen = (touch: boolean) =>
   vi.spyOn(globalThis, "matchMedia").mockImplementation(
      (query: string) =>
         ({
            matches: touch && query.includes("pointer: coarse"),
            media: query,
            addEventListener: () => {},
            removeEventListener: () => {},
         }) as unknown as MediaQueryList,
   );

const viewport = (w: number, h: number) => {
   Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: w,
   });
   Object.defineProperty(globalThis, "innerHeight", {
      configurable: true,
      writable: true,
      value: h,
   });
};

describe("stableViewHeight", () => {
   afterEach(() => vi.restoreAllMocks());

   const fresh = async () => {
      vi.resetModules();
      return (await import("@utils/stableViewport")).stableViewHeight;
   };

   it("holds a touch screen's height through its toolbars hiding and showing", async () => {
      touchScreen(true);
      viewport(390, 664);
      const stable = await fresh();
      expect(stable()).toBe(664);
      viewport(390, 750);
      expect(stable()).toBe(664);
      viewport(390, 600);
      expect(stable()).toBe(664);
   });

   it("reads again when a sheet finishes opening, or the width changes", async () => {
      touchScreen(true);
      viewport(390, 420);
      const stable = await fresh();
      expect(stable()).toBe(420);
      viewport(390, 664);
      expect(stable()).toBe(664);
      viewport(844, 390);
      expect(stable()).toBe(390);
   });

   it("follows the window with a mouse", async () => {
      touchScreen(false);
      viewport(1280, 800);
      const stable = await fresh();
      expect(stable()).toBe(800);
      viewport(1280, 700);
      expect(stable()).toBe(700);
   });
});

describe("swapArt", () => {
   afterEach(() => vi.restoreAllMocks());

   // Images that decode when the test says so.
   const gatedImages = () => {
      const gates = new Map<string, () => void>();
      vi.spyOn(globalThis, "Image").mockImplementation(function (this: {
         src: string;
         decode: () => Promise<void>;
      }) {
         this.src = "";
         this.decode = () =>
            new Promise<void>((resolve) => gates.set(this.src, resolve));
         return this;
      } as unknown as () => HTMLImageElement);
      return (url: string) => gates.get(url)?.();
   };

   it("keeps the old art up until the new one is decoded, then swaps it with its box", async () => {
      const { swapArt, pxBox } = await import("@utils/swapArt");
      const decode = gatedImages();
      const el = document.createElement("div");
      const first = swapArt(el, "data:a", pxBox({ width: 10 }));
      expect(el.style.backgroundImage).toBe("");
      expect(el.style.width).toBe("");
      decode("data:a");
      await first;
      expect(el.style.backgroundImage).toContain("data:a");
      expect(el.style.width).toBe("10px");
      const second = swapArt(el, "data:b", pxBox({ width: 20 }));
      expect(el.style.backgroundImage).toContain("data:a");
      expect(el.style.width).toBe("10px");
      decode("data:b");
      await second;
      expect(el.style.backgroundImage).toContain("data:b");
      expect(el.style.width).toBe("20px");
   });

   it("lands only the newer of two swaps in flight", async () => {
      const { swapArt } = await import("@utils/swapArt");
      const decode = gatedImages();
      const el = document.createElement("div");
      const older = swapArt(el, "data:old");
      const newer = swapArt(el, "data:new");
      decode("data:new");
      await newer;
      decode("data:old");
      await older;
      expect(el.style.backgroundImage).toContain("data:new");
   });

   it("changes only the box for the same art", async () => {
      const { swapArt, pxBox } = await import("@utils/swapArt");
      const decode = gatedImages();
      const el = document.createElement("div");
      const first = swapArt(el, "data:a");
      decode("data:a");
      await first;
      const set = vi.spyOn(el.style, "setProperty");
      await swapArt(el, "data:a", pxBox({ height: 5 }));
      expect(el.style.height).toBe("5px");
      expect(set).toHaveBeenCalledTimes(1);
   });
});
