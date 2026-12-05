const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("portfolio-watch-mode", "twilight"); localStorage.setItem("portfolio-motion", "reduced"); } catch { /* storage blocked: the probe still runs */ } });
  const p = await ctx.newPage();
  const samples = [];
  p.on("console", m => m.text().startsWith("W|") && samples.push(m.text()));
  await p.addInitScript(() => {
    const t0 = performance.now();
    const tick = () => { console.log("W|" + Math.round(performance.now()-t0) + "|" + document.documentElement.getAttribute("data-watch") + "|" + document.documentElement.getAttribute("data-motion") + "|" + (document.body ? document.body.children.length : -1)); if (performance.now()-t0 < 1500) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await p.goto(process.argv[2] || "http://localhost:3257/", { waitUntil: "load" });
  await p.waitForTimeout(2500);
  const ls = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));
  const firstSet = samples.find(s => s.split("|")[2] === "twilight");
  console.log("frames", samples.length, "first:", samples[0], "first twilight:", firstSet, "last:", samples.at(-1));
  console.log("storage", JSON.stringify(ls));
  const motionKey = await p.evaluate(() => document.documentElement.dataset.motion);
  console.log("motion attr", motionKey);
  await b.close();
})();
