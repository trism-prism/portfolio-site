// node routine.cjs <outdir> <tag> <w> <h> <dpr> "<ms list>" : real-time run, screenshots near each intro ms.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const [, , out, tag, w, h, dpr, times] = process.argv;
(async () => {
   const b = await chromium.launch();
   const ctx = await b.newContext({
      viewport: { width: +w, height: +h },
      deviceScaleFactor: +dpr,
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
         typeof window.__introClock === "function" && window.__introClock() > 0,
      null,
      { timeout: 15000, polling: 5 },
   );
   const t0 = Date.now() - (await p.evaluate(() => window.__introClock()));
   const got = [];
   let i = 0;
   for (const t of times.split(/\s+/).filter(Boolean).map(Number)) {
      const wait = t0 + t - Date.now();
      if (wait > 0) await p.waitForTimeout(wait);
      got.push(Date.now() - t0);
      await p.screenshot({
         path: `${out}/${tag}-${String(i++).padStart(2, "0")}.png`,
      });
   }
   const st = await p.evaluate(() => {
      const c = document.querySelector(".hero-mascot");
      const r = c.getBoundingClientRect();
      return {
         mode: document.querySelector("#hero").dataset.mascot,
         box: [r.left, r.top, r.width, r.height].map(Math.round),
         facet: document.documentElement.outerHTML
            .toLowerCase()
            .includes("facet"),
      };
   });
   console.log(JSON.stringify({ tag, got, st, errs }));
   await b.close();
})();
