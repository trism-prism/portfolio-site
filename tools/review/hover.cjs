const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { BASE } = require("./waitForPage.cjs");
const siteOrigin = new URL(BASE).origin;
(async () => {
   const b = await chromium.launch();
   const out = {};
   for (const [tag, opts] of [
      ["full", {}],
      [
         "site-reduced",
         {
            storageState: {
               cookies: [],
               origins: [
                  {
                     origin: siteOrigin,
                     localStorage: [
                        {
                           name: "portfolio-motion-preference",
                           value: "reduced",
                        },
                     ],
                  },
               ],
            },
         },
      ],
   ]) {
      const c = await b.newContext({
         viewport: { width: 1280, height: 800 },
         ...opts,
      });
      const p = await c.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(`${siteOrigin}/#about`);
      // the deep link's own scroll to #about lands about two seconds after
      // load and would undo an earlier scrollTo(0): let it land, then go up
      await p.waitForFunction(() => scrollY > 300);
      await p.waitForTimeout(800);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(1200);
      // wait for a real box inside the viewport
      await p.waitForFunction(() => {
         const b = document.querySelector(".hero-mascot")?.getBoundingClientRect();
         return b && b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight;
      });
      const r = await p.evaluate(() => {
         const c = document
            .querySelector(".hero-mascot")
            .getBoundingClientRect();
         return { x: c.left, y: c.top, w: c.width, h: c.height };
      });
      // a point on the seated body: seat point is at frame (58, 90); torso about (55, 60); stage pad l16 t44; art 2
      const tx = r.x + (16 + 55) * 2,
         ty = r.y + (44 + 60) * 2;
      await p.mouse.move(5, 790);
      await p.waitForTimeout(300);
      const snap = () =>
         p.evaluate(
            () =>
               document.querySelector(".hero-mascot").toDataURL().length +
               ":" +
               document.querySelector(".hero-mascot").toDataURL().slice(-40),
         );
      const before = await snap();
      await p.mouse.move(tx, ty);
      const frames = [];
      for (let i = 0; i < 6; i++) {
         await p.waitForTimeout(150);
         frames.push(await snap());
         if (i === 2)
            await p.screenshot({
               path: `hover-${tag}.png`,
               clip: { x: r.x, y: r.y, width: r.w, height: r.h },
            });
      }
      // the element under the pointer is not the canvas (it never takes the pointer)
      const under = await p.evaluate(
         ([x, y]) => {
            const e = document.elementFromPoint(x, y);
            return e && (e.className || e.tagName).toString().slice(0, 40);
         },
         [tx, ty],
      );
      await p.waitForTimeout(1500);
      const after = await snap();
      out[tag] = {
         changed: new Set(frames).size,
         differsFromRest: frames.some((f) => f !== before),
         backToRest: after === before,
         under,
         errs,
      };
      await c.close();
   }
   console.log(JSON.stringify(out, null, 1));
   await b.close();
})();
