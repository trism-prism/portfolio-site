// node mock.cjs <outdir> : hero round 3 light options, injected as CSS into the settled hero.
// Writes <tag>-<size>.png per option, lantern.json (the lantern canvas box per size) and tiles.json.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const fs = require("fs");
const [, , out] = process.argv;
const SETTLE = 15000;

// The pool as dots: a colour layer, masked by the 4 px dot grid and the distance fade.
const pool = (layer, opacity) => `
.lh-pool{opacity:${opacity};background:${layer};
 -webkit-mask-image:radial-gradient(circle,#000 1px,transparent 1.3px),radial-gradient(circle at var(--lamp-x,50%) var(--lamp-y,20%),#000 0,rgb(0 0 0/.45) calc(var(--pool-r)*.29),rgb(0 0 0/.12) calc(var(--pool-r)*.62),transparent var(--pool-r));
 mask-image:radial-gradient(circle,#000 1px,transparent 1.3px),radial-gradient(circle at var(--lamp-x,50%) var(--lamp-y,20%),#000 0,rgb(0 0 0/.45) calc(var(--pool-r)*.29),rgb(0 0 0/.12) calc(var(--pool-r)*.62),transparent var(--pool-r));
 -webkit-mask-size:4px 4px,100% 100%;mask-size:4px 4px,100% 100%;-webkit-mask-repeat:repeat,no-repeat;mask-repeat:repeat,no-repeat;
 -webkit-mask-composite:source-in;mask-composite:intersect}`;
// The main action, still (its motion is shown live on the board): a kaleidoscope of the spark's colours.
const MAIN = `
.lh-brass{background:repeating-linear-gradient(45deg,rgb(241 248 251/.3) 0 10px,transparent 10px 20px),repeating-linear-gradient(-45deg,rgb(241 248 251/.16) 0 10px,transparent 10px 20px),linear-gradient(90deg,#04c6f3 0 16.66%,#d1befb 16.66% 33.33%,#ac67f4 33.33% 50%,#fcb28e 50% 66.66%,#f1f8fb 66.66% 83.33%,#04c6f3 83.33% 100%) 0 0/240px 100%;color:#0d121c;box-shadow:inset 0 -4px 0 rgb(13 18 28/.3)}`;
// Tiles: the brand colour, toned a quarter toward the night (option T2).
const TILES = `.lh-tile{color:color-mix(in srgb,var(--brand) 78%,#0d121c)}`;
const OPTIONS = {
   a: {
      // Violet flame
      css:
         pool("#ac67f4", 0.55) +
         MAIN +
         TILES +
         `.lh-lamp{background:#ac67f4}.lh-plate.lh-btn{background:#726bf6}`,
   },
   b: {
      // Prism light: the blade's three colours in rings, cyan at the glass, amber at the rim
      css:
         pool(
            "radial-gradient(circle at var(--lamp-x,50%) var(--lamp-y,20%),#04c6f3 0,#04c6f3 calc(var(--pool-r)*.14),#ac67f4 calc(var(--pool-r)*.4),#fcb28e calc(var(--pool-r)*.75))",
            0.55,
         ) +
         MAIN +
         TILES +
         `.lh-lamp{background:#04c6f3}.lh-plate.lh-btn{background:#ac67f4}`,
   },
   c: {
      // Cyan arc
      css:
         pool("#04c6f3", 0.5) +
         MAIN +
         TILES +
         `.lh-lamp{background:#04c6f3}.lh-plate.lh-btn{background:#008ac4}`,
   },
   now: { css: "" },
};
const SIZES = [
   ["desk", 1280, 800, 1],
   ["phone", 400, 860, 2],
   ["wide", 1920, 1080, 1],
];

(async () => {
   const b = await chromium.launch();
   const lantern = {};
   let tiles = null;
   const errsAll = {};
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
      lantern[size] = await p.evaluate((dpr) => {
         const r = document
            .querySelector(".hero-lockup-lantern")
            .getBoundingClientRect();
         return [r.left, r.top, r.right, r.bottom].map((v) =>
            Math.round(v * dpr),
         );
      }, dpr);
      if (!tiles)
         tiles = await p.evaluate(() =>
            [...document.querySelectorAll(".lh-tile")].map((t) => ({
               name: t.dataset.brand,
               color: getComputedStyle(t).getPropertyValue("--brand").trim(),
               svg: t.querySelector("svg").outerHTML,
            })),
         );
      await p.evaluate(() => {
         const s = document.createElement("style");
         s.id = "mock";
         document.head.appendChild(s);
      });
      for (const [tag, o] of Object.entries(OPTIONS)) {
         await p.evaluate((css) => {
            document.getElementById("mock").textContent = css;
         }, o.css);
         await p.waitForTimeout(250);
         await p.waitForFunction(
            () => {
               const t = document.querySelector(".lh-tagline");
               return t && t.getAnimations({ subtree: true }).length === 0;
            },
            null,
            { timeout: 15000, polling: 50 },
         );
         await p.screenshot({ path: `${out}/${tag}-${size}.png` });
         if (size === "desk") {
            const btn = await p.evaluate(() => {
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
            await p.screenshot({
               path: `${out}/${tag}-buttons.png`,
               clip: btn,
            });
         }
      }
      errsAll[size] = errs;
      await ctx.close();
   }
   fs.writeFileSync(`${out}/lantern.json`, JSON.stringify(lantern));
   fs.writeFileSync(`${out}/tiles.json`, JSON.stringify(tiles));
   console.log(
      JSON.stringify({
         lantern,
         tiles: tiles.map((t) => t.name + " " + t.color),
         errsAll,
      }),
   );
   await b.close();
})();
