// node hero.cjs <outdir> : the settled hero at three sizes, plus 2x close-ups of the actions over time, the stack flank and the role.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const [, , out] = process.argv;
const SETTLE = 15000;
const SIZES = [
   ["desk", 1280, 800, 1],
   ["phone", 400, 860, 2],
   ["wide", 1920, 1080, 1],
   ["desk2", 1280, 800, 2],
];
(async () => {
   const b = await chromium.launch();
   const log = {};
   for (const [size, w, h, dpr] of SIZES) {
      const ctx = await b.newContext({
         viewport: { width: w, height: h },
         deviceScaleFactor: dpr,
      });
      const p = await ctx.newPage();
      const errs = [];
      p.on("console", (m) => {
         if (m.type() === "error") errs.push(m.text());
      });
      p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto("http://localhost:3217/", { waitUntil: "commit" });
      await p.waitForFunction(
         () =>
            typeof window.__introClock === "function" &&
            window.__introClock() > 0,
         null,
         { timeout: 20000, polling: 5 },
      );
      const t0 = Date.now() - (await p.evaluate(() => window.__introClock()));
      await p.waitForTimeout(Math.max(0, t0 + SETTLE - Date.now()));
      await p.mouse.move(2, h - 2);
      // The tagline is optional (round 36 has none); when it is there, it
      // swaps on a timer: wait until two looks a moment apart agree.
      const hasTag = await p.evaluate(
         () => !!document.querySelector(".lh-tagline"),
      );
      if (hasTag)
         await p.waitForFunction(
            () =>
               document
                  .querySelector(".lh-tagline")
                  .getAnimations({ subtree: true }).length === 0,
            null,
            { timeout: 15000, polling: 50 },
         );
      const tag = hasTag
         ? await p.evaluate(() => {
              const r = document
                 .querySelector(".lh-tagline")
                 .getBoundingClientRect();
              return {
                 x: 0,
                 y: Math.max(0, r.y - 8),
                 width: innerWidth,
                 height: r.height + 16,
              };
           })
         : null;
      for (let i = 0, prev = null; tag && i < 40; i++) {
         const shot = (await p.screenshot({ clip: tag })).toString("base64");
         if (shot === prev) break;
         prev = shot;
         await p.waitForTimeout(150);
      }
      const info = await p.evaluate(() => {
         const btn = document.querySelector("#hero .lh-prism");
         const cv = btn && btn.querySelector("canvas");
         const r = btn.getBoundingClientRect();
         const cr = cv.getBoundingClientRect();
         const font = getComputedStyle(btn).fontFamily;
         return {
            btn: [r.width, r.height].map(Math.round),
            canvas: [
               cv.width,
               cv.height,
               Math.round(cr.width),
               Math.round(cr.height),
            ],
            font,
            fontsReady: document.fonts.check(
               '600 15px "Atkinson Hyperlegible Next Variable"',
            ),
            facet: document.documentElement.outerHTML
               .toLowerCase()
               .includes("facet"),
         };
      });
      if (size === "desk2") {
         const clip = await p.evaluate(() => {
            const rs = [
               ...document.querySelectorAll("#hero .lh-btn, #hero .lh-link"),
            ].map((e) => e.getBoundingClientRect());
            const x0 = Math.min(...rs.map((r) => r.left)),
               y0 = Math.min(...rs.map((r) => r.top));
            return {
               x: x0 - 16,
               y: y0 - 16,
               width: Math.max(...rs.map((r) => r.right)) - x0 + 32,
               height: Math.max(...rs.map((r) => r.bottom)) - y0 + 32,
            };
         });
         for (let i = 0; i < 4; i++) {
            await p.screenshot({ path: `${out}/btn-${i}.png`, clip });
            await p.waitForTimeout(1200);
         }
         const tiles = await p.evaluate(() => {
            const rs = [...document.querySelectorAll(".lh-tile")]
               .map((e) => e.getBoundingClientRect())
               .filter((r) => r.right < innerWidth / 2);
            const x0 = Math.min(...rs.map((r) => r.left)),
               y0 = Math.min(...rs.map((r) => r.top));
            return {
               x: Math.max(0, x0 - 12),
               y: Math.max(0, y0 - 12),
               width:
                  Math.max(...rs.map((r) => r.right)) -
                  Math.max(0, x0 - 12) +
                  12,
               height:
                  Math.max(...rs.map((r) => r.bottom)) -
                  Math.max(0, y0 - 12) +
                  12,
            };
         });
         await p.screenshot({ path: `${out}/tiles.png`, clip: tiles });
         const role = await p.evaluate(() => {
            const r = document
               .querySelector("#hero .lh-pill")
               .getBoundingClientRect();
            return {
               x: r.x - 16,
               y: r.y - 16,
               width: r.width + 32,
               height: r.height + 32,
            };
         });
         await p.screenshot({ path: `${out}/role.png`, clip: role });
      } else {
         await p.screenshot({ path: `${out}/hero-${size}.png` });
      }
      log[size] = { ...info, errs };
      await ctx.close();
   }
   console.log(JSON.stringify(log, null, 1));
   await b.close();
})();
