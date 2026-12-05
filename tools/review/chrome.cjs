// node chrome.cjs <out> <tag>: the More menu open (1280 at 2x, a pick hovered), the mobile menu open (400 at 2x),
// and the command palette (1280 at 2x with a row selected; 400 at 2x). After the intro, on About.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { BASE, waitForIntroReady } = require("./waitForPage.cjs");
const [, , out, tag] = process.argv;
const openPage = async (b, w, h, extra = {}) => {
   const ctx = await b.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      ...extra,
   });
   const p = await ctx.newPage();
   const errs = [];
   p.on("pageerror", (e) => errs.push(String(e)));
   p.on("console", (m) => {
      if (m.type() === "error") errs.push(m.text());
   });
   await p.goto(BASE, { waitUntil: "commit" });
   await waitForIntroReady(p);
   await p.waitForTimeout(6000);
   await p.evaluate(() => {
      const e = document.getElementById("about");
      scrollTo(0, e.getBoundingClientRect().top + scrollY);
   });
   await p.waitForTimeout(1500);
   return { ctx, p, errs };
};
(async () => {
   const b = await chromium.launch();
   const log = {};
   {
      const { ctx, p, errs } = await openPage(b, 1280, 800);
      const more = p
         .locator("nav button[aria-controls]")
         .filter({ hasText: /more/i })
         .first();
      await more.click();
      await p.waitForTimeout(500);
      const items = p.locator(".nav-more-item");
      await items.nth(1).hover();
      await p.waitForTimeout(300);
      await p.screenshot({
         path: `${out}/${tag}-more.png`,
         clip: { x: 560, y: 0, width: 720, height: 560 },
      });
      log.moreItems = await items.count();
      await p.keyboard.press("Escape");
      await p.waitForTimeout(300);
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(700);
      await p.keyboard.press("ArrowDown");
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}/${tag}-palette.png` });
      await p.keyboard.type("pro");
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${out}/${tag}-palette-typed.png` });
      log.deskErrs = errs;
      await ctx.close();
   }
   {
      const { ctx, p, errs } = await openPage(b, 400, 860, {
         hasTouch: true,
         isMobile: true,
      });
      await p.locator('button[aria-controls="mobile-menu"]').click();
      await p.waitForTimeout(900);
      await p.screenshot({ path: `${out}/${tag}-mobile.png` });
      await p.keyboard.press("Escape");
      await p.waitForTimeout(500);
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${out}/${tag}-palette-phone.png` });
      log.phoneErrs = errs;
      await ctx.close();
   }
   console.log(JSON.stringify(log));
   await b.close();
})();
