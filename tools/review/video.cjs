// node video.cjs <outdir> <tag> <w> <h> <dpr> : records one real-time full load (intro + 1.5 s settle) as webm.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const fs = require("fs");
const [, , out, tag, w, h, dpr] = process.argv;
(async () => {
   const b = await chromium.launch();
   const ctx = await b.newContext({
      viewport: { width: +w, height: +h },
      deviceScaleFactor: +dpr,
      recordVideo: { dir: out, size: { width: +w * +dpr, height: +h * +dpr } },
   });
   const p = await ctx.newPage();
   const t0 = Date.now();
   await p.goto("http://localhost:3217/", { waitUntil: "commit" });
   await p.waitForFunction(
      () => typeof window.__introClock === "function",
      null,
      { timeout: 15000, polling: 5 },
   );
   const lead = (Date.now() - t0) / 1000;
   await p.waitForFunction(
      () => !document.querySelector(".intro-splash"),
      null,
      { timeout: 15000, polling: 20 },
   );
   await p.waitForTimeout(1600);
   const v = p.video();
   await ctx.close();
   const path = await v.path();
   fs.renameSync(path, `${out}/${tag}.webm`);
   console.log(JSON.stringify({ tag, lead }));
   await b.close();
})();
