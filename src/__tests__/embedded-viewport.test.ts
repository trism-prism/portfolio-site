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

describe("worldScroll", () => {
   const agents = {
      iphoneSafari:
         "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1",
      iphoneChrome:
         "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1",
      linkedin:
         "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31.1",
      desktopChrome:
         "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36",
      androidWebView:
         "Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0 Mobile Safari/537.36",
   };

   afterEach(() => {
      vi.restoreAllMocks();
      globalThis.history.replaceState(null, "", "/");
   });

   const choose = async (ua: string, supports = true, search = "") => {
      vi.spyOn(globalThis.navigator, "userAgent", "get").mockReturnValue(ua);
      Object.defineProperty(globalThis, "CSS", {
         configurable: true,
         value: { supports: () => supports },
      });
      globalThis.history.replaceState(null, "", `/${search}`);
      const { worldScroll } = await import("@utils/worldScroll");
      return worldScroll();
   };

   it("gives every WebKit view the script, even with scroll-driven animations", async () => {
      expect(await choose(agents.iphoneSafari)).toBe("script");
      expect(await choose(agents.iphoneChrome)).toBe("script");
      expect(await choose(agents.linkedin)).toBe("script");
   });

   it("keeps the compositor for Chromium, and the script where there is none", async () => {
      expect(await choose(agents.desktopChrome)).toBe("css");
      expect(await choose(agents.androidWebView)).toBe("css");
      expect(await choose(agents.desktopChrome, false)).toBe("script");
   });

   it("halves the halls' rate on WebKit's script path, and takes ?halls=", async () => {
      const rate = async (ua: string, search = "") => {
         await choose(ua, true, search);
         return (await import("@utils/worldScroll")).hallsRate();
      };
      expect(await rate(agents.iphoneSafari)).toBe(0.15);
      expect(await rate(agents.linkedin)).toBe(0.15);
      expect(await rate(agents.desktopChrome)).toBe(0.3);
      expect(await rate(agents.iphoneSafari, "?halls=0.3")).toBe(0.3);
      // the CSS path's keyframes are written for 0.3
      expect(await rate(agents.iphoneSafari, "?world=css&halls=0.1")).toBe(0.3);
   });

   it("takes ?world= to compare the two on a device", async () => {
      expect(await choose(agents.iphoneSafari, true, "?world=css")).toBe("css");
      expect(await choose(agents.desktopChrome, true, "?world=script")).toBe(
         "script",
      );
      expect(await choose(agents.desktopChrome, false, "?world=css")).toBe(
         "script",
      );
   });
});
