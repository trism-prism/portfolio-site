/*
 * The page opened in an embedded browser (2026-12-07: LinkedIn's in-app
 * browser on iOS showed the world blinking and jumping as it scrolled).
 * In-app browsers resize the whole page as their bars hide and show, and a
 * sheet opens at a smaller height than it settles at. This drives those
 * resizes headlessly and counts what the page does about them. Run from a
 * scratch folder against a production build (BASE overrides the port):
 *
 *   pnpm build && pnpm vite preview --port 3257 --strictPort
 *   node <repo>/tools/review/embedded.cjs [engine] [size] [scenario]
 *
 * engine: chromium | webkit | all (default all)
 * size: phone | pixel | ipad | desk | wide | ultra | all (default all)
 * scenario: flip | cold | sheet | fallback | width | all (default all)
 *   flip     - scroll the whole page, the height flipping on each change of
 *              direction (bars hide scrolling down, show scrolling up);
 *   cold     - flip on the first pass, the sections below still waiting to
 *              mount, as a visitor meets it (the page growing moves the
 *              strips below legitimately, so places are reported, not
 *              failed);
 *   sheet    - the page loads at 420 px high and grows to its height after
 *              300 ms (an in-app sheet opening);
 *   fallback - flip, with scroll-driven animations taken away (WebKit
 *              before iOS 26): the layers follow the scroll from a handler;
 *   width    - the width changes mid-page (rotation, split view, a window
 *              dragged narrower) and back.
 * VIDEO=1 records a WebM per run into the current folder.
 *
 * Counted while the height flips (after the whole page has mounted):
 *   swaps   - background-image changes under .world and .arch (each one a
 *             possible blank frame while the new art decodes);
 *   clears  - canvas width/height writes (each one wipes the canvas);
 *   places  - transform writes on the world's strips and clock tower;
 *   shift   - cumulative layout shift (Chromium);
 *   drift   - the largest gap between the halls layer's offset and 0.3 x
 *             the scroll (it must follow the scroll and nothing else);
 *   layers  - composited layers and their area (Chromium, CDP LayerTree),
 *             as a proxy for the compositor memory WebKit runs short of.
 * The pass bar for flip, sheet and fallback: 0 swaps, 0 clears, 0 places,
 * 0 shift, drift <= 1 px. Prints one JSON line per run; exits 1 on a fail.
 */
const pw = require("C:/Studio/code/web/kiln/node_modules/playwright");

const BASE = process.env.BASE || "http://localhost:3257/";
const VIDEO = process.env.VIDEO === "1";
const [ENGINE = "all", SIZE = "all", SCENARIO = "all"] = process.argv.slice(2);

const LINKEDIN_IOS =
   "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31.1";
const SIZES = {
   // height with the bars, height without them
   phone: { w: 390, h: 664, open: 750, touch: true, ua: LINKEDIN_IOS, dpr: 3 },
   pixel: { w: 412, h: 760, open: 839, touch: true, dpr: 2.625 },
   ipad: { w: 820, h: 1106, open: 1180, touch: true, dpr: 2 },
   desk: { w: 1280, h: 800, open: 860, touch: false, dpr: 1 },
   wide: { w: 1920, h: 1080, open: 1140, touch: false, dpr: 1 },
   ultra: { w: 2560, h: 1300, open: 1360, touch: false, dpr: 1 },
};

/* Runs in the page before its own scripts. */
const instrument = (opts) => {
   const log = { swaps: [], clears: [], places: [], shift: 0, drift: 0 };
   let counting = false;
   window.__embedded = {
      start() {
         counting = true;
         log.swaps.length = 0;
         log.clears.length = 0;
         log.places.length = 0;
         log.shift = 0;
         log.drift = 0;
         log.lag = 0;
      },
      stop() {
         counting = false;
      },
      log,
   };
   if (opts.noScrollDriven) {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = (...args) =>
         /animation-timeline|animation-range/.test(args.join(" "))
            ? false
            : supports(...args);
      const kill = () => {
         const s = document.createElement("style");
         s.textContent =
            ".world-far,.world-halls,.world-rain{animation-timeline:auto!important;animation-name:none!important}";
         document.head.append(s);
      };
      if (document.head) kill();
      else document.addEventListener("DOMContentLoaded", kill);
   }
   const desc = (el) =>
      el.className && typeof el.className === "string"
         ? el.className.split(" ")[0]
         : el.parentElement
           ? `${desc(el.parentElement)}>${el.tagName.toLowerCase()}`
           : el.tagName;
   const t0 = performance.now();
   log.trace = [];
   const trace = (what) =>
      opts.trace &&
      log.trace.push(
         `${Math.round(performance.now() - t0)} ${what} ${document.documentElement.clientWidth}x${innerHeight}`,
      );
   // a canvas's width or height written again: it is cleared (its first
   // sizing is not counted)
   const sized = new WeakSet();
   for (const prop of ["width", "height"]) {
      const d = Object.getOwnPropertyDescriptor(
         HTMLCanvasElement.prototype,
         prop,
      );
      Object.defineProperty(HTMLCanvasElement.prototype, prop, {
         ...d,
         set(v) {
            if (counting && this.isConnected && sized.has(this))
               log.clears.push(`${desc(this)}.${prop}`);
            if (prop === "height") sized.add(this);
            d.set.call(this, v);
         },
      });
   }
   const bgs = new WeakMap();
   const tfs = new WeakMap();
   const watch = () => {
      new MutationObserver((records) => {
         for (const r of records) {
            const el = r.target;
            if (!(el instanceof HTMLElement)) continue;
            if (!el.closest(".world, .arch") || el.closest(".project-cover"))
               continue;
            const bg = el.style.backgroundImage;
            if (bgs.has(el) && bgs.get(el) !== bg && counting)
               log.swaps.push(desc(el)), trace(`swap ${desc(el)}`);
            bgs.set(el, bg);
            if (el.closest(".world-halls") && !el.matches(".world-halls")) {
               const tf = el.style.transform;
               if (tfs.has(el) && tfs.get(el) !== tf && counting)
                  log.places.push(desc(el)), trace(`place ${desc(el)}`);
               tfs.set(el, tf);
            }
         }
      }).observe(document, {
         attributes: true,
         attributeFilter: ["style"],
         subtree: true,
      });
   };
   watch();
   try {
      new PerformanceObserver((list) => {
         for (const e of list.getEntries())
            if (counting && !e.hadRecentInput) log.shift += e.value;
      }).observe({ type: "layout-shift", buffered: false });
   } catch {
      /* WebKit has no layout-shift entries */
   }
   // drift: measured once the scroll has held for three frames (a
   // handler-driven layer may trail a jump by a frame); lag: on every frame
   let lastY = -1;
   let still = 0;
   log.lag = 0;
   const sample = () => {
      const halls = document.querySelector(".world-halls");
      const y = window.scrollY;
      still = y === lastY ? still + 1 : 0;
      lastY = y;
      if (counting && halls) {
         const m = new DOMMatrixReadOnly(getComputedStyle(halls).transform);
         const rate = Number(
            document.querySelector(".world")?.dataset.hallsRate ?? 0.3,
         );
         const gap = Math.abs(m.m42 + rate * y);
         if (gap > log.lag) log.lag = gap;
         if (still >= 3 && gap > log.drift) log.drift = gap;
      }
      requestAnimationFrame(sample);
   };
   requestAnimationFrame(sample);
};

const layers = async (page) => {
   const cdp = await page.context().newCDPSession(page);
   await cdp.send("LayerTree.enable");
   const tree = await new Promise((resolve) => {
      cdp.on("LayerTree.layerTreeDidChange", (e) => e.layers && resolve(e.layers));
      void page.evaluate(() => window.scrollBy(0, 1));
   });
   await cdp.send("LayerTree.disable");
   const drawn = tree.filter((l) => l.drawsContent);
   const area = drawn.reduce((s, l) => s + l.width * l.height, 0);
   return { count: drawn.length, mpx: Math.round(area / 1e5) / 10 };
};

const scrollTo = (page, y) => page.evaluate((v) => window.scrollTo(0, v), y);

const run = async (engineName, sizeName, scenario) => {
   const size = SIZES[sizeName];
   const browser = await pw[engineName].launch();
   const startH = scenario === "sheet" ? 420 : size.h;
   const context = await browser.newContext({
      viewport: { width: size.w, height: startH },
      deviceScaleFactor: size.dpr,
      isMobile: engineName === "chromium" && size.touch,
      hasTouch: size.touch,
      userAgent: size.ua,
      ...(VIDEO
         ? {
              recordVideo: {
                 dir: ".",
                 size: { width: size.w, height: size.open },
              },
           }
         : {}),
   });
   const page = await context.newPage();
   const errors = [];
   page.on("pageerror", (e) => errors.push(String(e)));
   await page.addInitScript(instrument, {
      noScrollDriven: scenario === "fallback",
      trace: process.env.TRACE === "1",
   });
   if (process.env.TRACE === "1")
      await page.exposeFunction("__mark", (m) => console.error(m));
   await page.goto(BASE, { waitUntil: "load" });
   if (scenario === "sheet") {
      await page.waitForTimeout(300);
      await page.setViewportSize({ width: size.w, height: size.h });
   }
   await page.waitForSelector(".world[data-ready]", {
      state: "attached",
      timeout: 60000,
   });
   const touch = await page.evaluate(
      () => matchMedia("(hover: none) and (pointer: coarse)").matches,
   );
   // mount every section, then come back up and let it settle
   if (scenario !== "cold") {
      const total = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < total + 1500; y += 700) {
         await scrollTo(page, y);
         await page.waitForTimeout(100);
      }
      await scrollTo(page, 0);
   }
   await page.waitForTimeout(2500);
   const before = engineName === "chromium" ? await layers(page) : null;
   const hero = await page.evaluate(
      () => document.getElementById("hero")?.getBoundingClientRect().height,
   );

   await page.evaluate(() => window.__embedded.start());
   const bottom = await page.evaluate(
      () => document.documentElement.scrollHeight - innerHeight,
   );
   if (scenario === "width") {
      await scrollTo(page, Math.round(bottom / 3));
      await page.waitForTimeout(400);
      const narrow = size.touch
         ? { width: size.open, height: size.w } // turned on its side
         : { width: Math.round(size.w * 0.7), height: size.h };
      await page.setViewportSize(narrow);
      await page.waitForTimeout(2500);
      await page.setViewportSize({ width: size.w, height: size.h });
      await page.waitForTimeout(2500);
   } else {
      // down with the bars hiding, up with them showing, a few turns
      let y = 0;
      let h = size.h;
      const turns = [0.25, 0.15, 0.55, 0.4, 0.9, 0.6, 1, 0];
      for (const at of turns) {
         const to = Math.round(bottom * at);
         const down = to > y;
         const want = down ? size.open : size.h;
         const step = down ? 250 : -250;
         for (; down ? y < to : y > to; y += step) {
            await scrollTo(page, y);
            await page.waitForTimeout(40);
            // the bars answer the first move in a new direction
            if (h !== want) {
               h = want;
               await page.setViewportSize({ width: size.w, height: h });
               await page.evaluate(
                  (v) => window.__embedded.log.trace?.push(`-- height ${v} at ${scrollY}`),
                  h,
               );
            }
         }
         y = to;
         await scrollTo(page, y);
         await page.waitForTimeout(350);
      }
      await page.waitForTimeout(600);
   }
   await page.evaluate(() => window.__embedded.stop());
   const log = await page.evaluate(() => window.__embedded.log);
   const after = engineName === "chromium" ? await layers(page) : null;
   await context.close();
   await browser.close();
   const tally = (list) =>
      Object.entries(
         list.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {}),
      )
         .map(([k, n]) => `${k}x${n}`)
         .join(" ");
   const result = {
      engine: engineName,
      size: sizeName,
      scenario,
      touch,
      hero: Math.round(hero),
      swaps: log.swaps.length,
      clears: log.clears.length,
      places: log.places.length,
      shift: Math.round(log.shift * 1000) / 1000,
      drift: Math.round(log.drift * 10) / 10,
      lag: Math.round(log.lag * 10) / 10,
      layers: before && after ? { before, after } : undefined,
      detail: {
         swaps: tally(log.swaps),
         clears: tally(log.clears),
         places: tally(log.places),
      },
      errors,
      trace: log.trace.length ? log.trace : undefined,
   };
   result.pass =
      scenario === "width"
         ? errors.length === 0
         : result.swaps === 0 &&
           result.clears === 0 &&
           (scenario === "cold" || result.places === 0) &&
           result.shift === 0 &&
           result.drift <= 1 &&
           errors.length === 0;
   return result;
};

(async () => {
   const engines = ENGINE === "all" ? ["chromium", "webkit"] : [ENGINE];
   const sizes = SIZE === "all" ? Object.keys(SIZES) : [SIZE];
   const scenarios =
      SCENARIO === "all" ? ["flip", "cold", "sheet", "fallback", "width"] : [SCENARIO];
   let failed = false;
   for (const e of engines)
      for (const s of sizes)
         for (const sc of scenarios) {
            // the sheet is a touch screen's
            if ((sc === "sheet" || sc === "cold") && !SIZES[s].touch)
               continue;
            try {
               const r = await run(e, s, sc);
               failed ||= !r.pass;
               console.log(JSON.stringify(r));
            } catch (error) {
               failed = true;
               console.log(
                  JSON.stringify({ engine: e, size: s, scenario: sc, error: String(error) }),
               );
            }
         }
   process.exit(failed ? 1 : 0);
})();
