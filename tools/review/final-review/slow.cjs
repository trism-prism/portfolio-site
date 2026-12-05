// Slow-network cold load: does the hero mascot get stuck (reviewer C2 HIGH)?
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  // Delay only the mascot PNGs by 2.5 s so registration lands after the 1.5 s intro wait.
  await p.route(/\/assets\/.*\.png|\/src\/assets\/mascot\/.*\.png/, async (route) => { await new Promise(r => setTimeout(r, 2500)); route.continue(); });
  await p.goto(process.argv[2] || "http://localhost:3257/", { waitUntil: "commit" });
  await p.waitForTimeout(12000);
  const s = await p.evaluate(() => ({
    mascot: document.documentElement.dataset.mascot ?? null,
    heroMascot: (() => { const c = document.querySelector(".hero-mascot"); if (!c) return null; const r = c.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), style: c.getAttribute("style")?.slice(0, 160) }; })(),
    platform: !!document.querySelector("[class*=crystal], [class*=platform]"),
    introActive: document.documentElement.classList.contains("intro-active"),
  }));
  console.log(JSON.stringify(s, null, 1));
  await p.screenshot({ path: "slow-hero.png" });
  await b.close();
})();
