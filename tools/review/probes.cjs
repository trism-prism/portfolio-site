/*
 * The headless probes STYLE-SPEC's verification map used to run by hand, as
 * one script (STYLE-SPEC §12, PLAN-growth §5). Run from a scratch folder with
 * the dev server on port 3217 (BASE overrides it):
 *
 *   node <repo>/tools/review/probes.cjs
 *
 * 1. F-3: the character's internal name appears nowhere in the rendered page.
 * 2. M-3: in the site's Reduced mode no animation runs once the page settles.
 * 3. M-2: in Full, no endless loop runs in a part that is off screen.
 * 4. M-5: long tasks while Projects plays in Full (reported, for comparison
 *    between rounds; the dev server's unoptimised code makes some).
 * Exits 1 if 1 to 3 find anything. PROBE_SEED=1 plants one fault for each
 * of 1 to 3 (the name in the page, a loop in Reduced, a loop off screen), to
 * show the probes still catch them.
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");

const BASE = process.env.BASE || "http://localhost:3217/";
const NAME = ["fa", "cet"].join(""); // spelled apart so this file never trips the check itself
const SEED = process.env.PROBE_SEED === "1";
const plantLoop = (page, selector) =>
   page.evaluate(
      (sel) =>
         document
            .querySelector(sel)
            ?.animate([{ opacity: 1 }, { opacity: 0.99 }], {
               duration: 1000,
               iterations: Infinity,
            }),
      selector,
   );

const settle = async (page) => {
   const total = await page.evaluate(() => document.body.scrollHeight);
   for (let y = 0; y < total + 1500; y += 700) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(120);
   }
   await page.waitForTimeout(1200);
};

const running = (page, { offscreenOnly }) =>
   page.evaluate((offscreen) => {
      const vh = window.innerHeight;
      return document
         .getAnimations()
         .filter((a) => a.playState === "running")
         .filter(
            (a) => !offscreen || a.effect?.getTiming().iterations === Infinity,
         )
         .map((a) => {
            const el =
               a.effect && "target" in a.effect ? a.effect.target : null;
            /* judged by the part that pauses as a whole: a cover, else the element */
            const host = el?.closest?.("[data-cover-scene]") ?? el;
            const box = host?.getBoundingClientRect?.();
            const out = box ? box.bottom < 0 || box.top > vh : false;
            const where = el?.closest?.("section[id], footer, header");
            return {
               where: where?.id || where?.tagName?.toLowerCase() || "?",
               out,
            };
         })
         .filter((a) => !offscreen || a.out);
   }, offscreenOnly);

(async () => {
   const browser = await chromium.launch();
   const failures = [];
   const report = {};
   try {
      /* 1. the internal name, after the intro and every section */
      {
         const page = await browser.newPage({
            viewport: { width: 1280, height: 900 },
         });
         await page.goto(BASE, { waitUntil: "networkidle" });
         await page.waitForTimeout(4500);
         await settle(page);
         if (SEED) await page.evaluate((n) => document.body.append(n), NAME);
         const html = (await page.content()).toLowerCase();
         const hits = html.split(NAME).length - 1;
         report.nameInPage = hits;
         if (hits)
            failures.push(
               `F-3: the internal name appears ${hits} time(s) in the page`,
            );
         await page.close();
      }
      /* 2. Reduced: nothing runs */
      {
         const context = await browser.newContext({
            viewport: { width: 1280, height: 900 },
         });
         await context.addInitScript(() => {
            try {
               localStorage.setItem("portfolio-motion-preference", "reduced");
            } catch {
               /* storage blocked: the probe reports Full */
            }
         });
         const page = await context.newPage();
         await page.goto(`${BASE}#about`, { waitUntil: "networkidle" });
         await settle(page);
         if (SEED) await plantLoop(page, "#about");
         const left = await running(page, { offscreenOnly: false });
         report.reducedRunning = left.length;
         if (left.length)
            failures.push(
               `M-3: ${left.length} animation(s) run in Reduced (${[...new Set(left.map((a) => a.where))].join(", ")})`,
            );
         await context.close();
      }
      /* 3. Full: no endless loop off screen; 4. long tasks at Projects */
      {
         const page = await browser.newPage({
            viewport: { width: 1280, height: 900 },
         });
         await page.goto(`${BASE}#about`, { waitUntil: "networkidle" });
         await settle(page);
         await page.evaluate(() =>
            document.querySelector("#projects")?.scrollIntoView(),
         );
         await page.waitForTimeout(1500);
         if (SEED) await plantLoop(page, "#contact");
         const off = await running(page, { offscreenOnly: true });
         report.offscreenLoops = off.length;
         if (off.length)
            failures.push(
               `M-2: ${off.length} endless loop(s) run off screen (${[...new Set(off.map((a) => a.where))].join(", ")})`,
            );
         report.longTasks = await page.evaluate(
            () =>
               new Promise((done) => {
                  const tasks = [];
                  const observer = new PerformanceObserver((list) =>
                     tasks.push(
                        ...list.getEntries().map((e) => Math.round(e.duration)),
                     ),
                  );
                  observer.observe({ type: "longtask", buffered: false });
                  setTimeout(() => {
                     observer.disconnect();
                     done({
                        count: tasks.length,
                        longest: Math.max(0, ...tasks),
                     });
                  }, 3000);
               }),
         );
         await page.close();
      }
   } finally {
      await browser.close();
   }
   console.log(JSON.stringify(report, null, 1));
   if (failures.length) {
      console.log(failures.join("\n"));
      process.exitCode = 1;
   } else console.log("probes: OK");
})();
