// Usage: node seek.cjs <outdir> <tag> <width> <height> <dpr> "<intro ms list>" [url]
// Seeks the intro (dev hook) to each ms exactly, screenshots, then lets the page settle.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const [, , out, tag, w, h, dpr, times, url = "http://localhost:3217/"] =
   process.argv;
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
   await p.goto(url, { waitUntil: "commit" });
   await p.waitForFunction(
      () => typeof window.__introSeek === "function",
      null,
      { timeout: 15000, polling: 5 },
   );
   await p.evaluate(() => window.__introSeek(0));
   const ms = times.split(/\s+/).filter(Boolean).map(Number);
   let i = 0;
   for (const t of ms) {
      await p.evaluate((t) => window.__introSeek(t), t);
      // let the hero's own entrance (real time) catch up roughly with the intro clock
      if (t > 1770) await p.waitForTimeout(Math.min(900, t - 1770));
      await p.screenshot({
         path: `${out}/${tag}-${String(i).padStart(2, "0")}.png`,
      });
      i++;
   }
   await p.keyboard.press("Escape");
   await p.waitForTimeout(1500);
   await p.screenshot({ path: `${out}/${tag}-after.png` });
   console.log(JSON.stringify({ tag, ms, errs }));
   await b.close();
})();
