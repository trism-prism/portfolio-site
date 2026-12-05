const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
(async () => {
   const b = await chromium.launch();
   const out = {};
   const mk = async (opts = {}) => {
      const c = await b.newContext({
         viewport: { width: 1280, height: 800 },
         ...opts,
      });
      const p = await c.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(String(e)));
      p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
      return { c, p, errs };
   };
   const mascot = (p) =>
      p.evaluate(() => {
         const c = document.querySelector(".hero-mascot");
         const r = c.getBoundingClientRect();
         return {
            ready: c.hasAttribute("data-ready"),
            top: Math.round(r.top + scrollY),
            left: Math.round(r.left),
         };
      });
   // 1. keys and wheel don't end it; the page stays at its top
   {
      const { c, p, errs } = await mk();
      await p.goto("http://localhost:3217/", { waitUntil: "commit" });
      await p.waitForFunction(
         () =>
            typeof window.__introClock === "function" &&
            window.__introClock() > 200,
         null,
         { polling: 5 },
      );
      await p.keyboard.press("Escape");
      await p.keyboard.press("PageDown");
      await p.mouse.wheel(0, 900);
      await p.mouse.click(600, 400);
      await p.waitForTimeout(300);
      out.input = {
         splash: await p.evaluate(
            () => !!document.querySelector(".intro-splash"),
         ),
         scrollY: await p.evaluate(() => scrollY),
         clock: await p.evaluate(() => window.__introClock?.()),
      };
      await p.waitForFunction(
         () => !document.querySelector(".intro-splash"),
         null,
         { timeout: 8000, polling: 20 },
      );
      out.inputEnd = await p.evaluate(() => scrollY);
      await p.waitForTimeout(2500);
      out.restAfter = await mascot(p);
      out.errs1 = errs;
      await p.screenshot({ path: "gate-rest.png" });
      await c.close();
   }
   // 2. deep link: no intro, seated on the T
   {
      const { c, p, errs } = await mk();
      await p.goto("http://localhost:3217/#about");
      await p.waitForTimeout(2000);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(800);
      out.deep = {
         splash: await p.evaluate(
            () => !!document.querySelector(".intro-splash"),
         ),
         m: await mascot(p),
      };
      await p.screenshot({ path: "gate-deeplink.png" });
      out.errs2 = errs;
      await c.close();
   }
   // 3. OS reduced motion: no intro, seated still
   {
      const { c, p, errs } = await mk({ reducedMotion: "reduce" });
      await p.goto("http://localhost:3217/");
      await p.waitForTimeout(2000);
      const a = await p.evaluate(() =>
         document.querySelector(".hero-mascot").toDataURL(),
      );
      await p.waitForTimeout(1200);
      const bb = await p.evaluate(() =>
         document.querySelector(".hero-mascot").toDataURL(),
      );
      out.reduced = {
         splash: await p.evaluate(
            () => !!document.querySelector(".intro-splash"),
         ),
         still: a === bb,
         m: await mascot(p),
      };
      await p.screenshot({ path: "gate-reduced.png" });
      out.errs3 = errs;
      await c.close();
   }
   console.log(JSON.stringify(out, null, 1));
   await b.close();
})();
