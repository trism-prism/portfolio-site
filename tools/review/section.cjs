// node section.cjs <outdir> <sectionId> <tag> : one section after the intro, at 1280, 400 (2x) and 1920, plus 2x close-ups.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { BASE, waitForIntroReady } = require("./waitForPage.cjs");
const [, , out, id, tag] = process.argv;
const ALL = [
   ["desk", 1280, 800, 1],
   ["phone", 400, 860, 2],
   ["wide", 1920, 1080, 1],
   ["desk2", 1280, 800, 2],
];
const SIZES = process.env.ONLY
   ? ALL.filter((s) => process.env.ONLY.split(",").includes(s[0]))
   : ALL;
(async () => {
   const b = await chromium.launch();
   const log = {};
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
      // BASE points at another server, e.g. a worktree of an older commit for "before" captures.
      await p.goto(BASE, { waitUntil: "commit" });
      await waitForIntroReady(p);
      await p.waitForTimeout(6000);
      // Walk down to the section so lazy sections mount and reveals fire, then settle on it.
      // Lazy sections above start as short placeholders and mount as the walk
      // passes them, pushing the target down after it was reached, so the walk
      // only stops once the section has stayed at the top for three checks in
      // a row (a deep section such as Achievements, below the tall Projects,
      // otherwise ends up off screen).
      const settle = async () => {
         let still = 0;
         for (let i = 0; i < 90 && still < 3; i++) {
            const top = await p.evaluate((sel) => {
               const e = document.getElementById(sel);
               return e ? e.getBoundingClientRect().top : null;
            }, id);
            if (top !== null && Math.abs(top) < 4) {
               still++;
               await p.waitForTimeout(400);
               continue;
            }
            still = 0;
            await p.evaluate((sel) => {
               const e = document.getElementById(sel);
               if (e)
                  window.scrollTo(0, e.getBoundingClientRect().top + scrollY);
               else window.scrollBy(0, innerHeight * 0.8);
            }, id);
            await p.waitForTimeout(400);
         }
      };
      await settle();
      // Scroll through the section so every in-view reveal fires, then back to its top.
      const sh = await p.evaluate(
         (sel) => document.getElementById(sel).getBoundingClientRect().height,
         id,
      );
      for (let y = 0; y < sh; y += h * 0.5) {
         await p.evaluate((dy) => window.scrollBy(0, dy), h * 0.5);
         await p.waitForTimeout(350);
      }
      await settle();
      await p.mouse.move(2, 2);
      await p.waitForTimeout(3500);
      const box = await p.evaluate((sel) => {
         const r = document.getElementById(sel).getBoundingClientRect();
         return { x: 0, y: r.top + scrollY, w: innerWidth, h: r.height };
      }, id);
      const info = await p.evaluate((sel) => {
         const s = document.getElementById(sel);
         const h2 = s.querySelector("h2");
         const card = s.querySelector(".lh-panel");
         return {
            h2Font: h2 && getComputedStyle(h2).fontFamily,
            cardClip: card && getComputedStyle(card).clipPath.slice(0, 30),
            facet: document.documentElement.outerHTML
               .toLowerCase()
               .includes("facet"),
         };
      }, id);
      if (size === "desk2") {
         // Close-ups: the header, the highlight panels (About), the plaque, and the
         // first timeline row (Experience, Education). Each is scrolled into view
         // and measured there.
         const PICK = {
            head: ".section-header",
            cards: ".lh-panel",
            pill: ".lh-pill",
            entry: ".lh-entry",
            // An opened disclosure, as a reader sees it after clicking it.
            open: ".lh-disclosure",
         };
         for (const [k, q] of Object.entries(PICK)) {
            const found = await p.evaluate(
               ([sel, q, k]) => {
                  const s = document.getElementById(sel);
                  let e = s.querySelector(q);
                  if (!e) return false;
                  if (k === "open") e.open = true;
                  if (k === "cards") e = e.parentElement;
                  if (k === "entry") e = e.parentElement;
                  e.scrollIntoView({ block: "center" });
                  return true;
               },
               [id, q, k],
            );
            if (!found) continue;
            await p.waitForTimeout(500);
            const r = await p.evaluate(
               ([sel, q, k]) => {
                  let e = document.getElementById(sel).querySelector(q);
                  if (k === "cards" || k === "entry") e = e.parentElement;
                  const b = e.getBoundingClientRect();
                  return {
                     x: Math.max(0, b.left - 12),
                     y: Math.max(0, b.top - 12),
                     width: Math.min(innerWidth, b.width + 24),
                     height: Math.min(innerHeight, b.height + 24),
                  };
               },
               [id, q, k],
            );
            await p.screenshot({ path: `${out}/${tag}-${k}.png`, clip: r });
         }
      } else {
         // A plain screen first, with all the page chrome, for context.
         await p.screenshot({ path: `${out}/${tag}-${size}-screen.png` });
         // Then the whole section at once: the window is made as tall as the
         // section, so every in-view reveal and the scroll-drawn rails finish
         // (a full-page shot or a stitch of screens catches them mid-change).
         // Fixed chrome (nav, stack flanks, motion chip, back to top, progress
         // bar) is hidden, since it isn't part of the section.
         // A section whose parts mount once in view (Achievements) grows after
         // the window does, so the window grows with it until it holds still.
         let sectionH = box.h;
         for (let pass = 0; pass < 6; pass++) {
            // At least two screens tall, so whatever sits just below the measured
            // section comes into view and can mount.
            await p.setViewportSize({
               width: w,
               height: Math.min(
                  Math.max(Math.ceil(sectionH) + 240, h * 2),
                  6000,
               ),
            });
            await p.evaluate((sel) => {
               const e = document.getElementById(sel);
               window.scrollTo(
                  0,
                  e.getBoundingClientRect().top + scrollY - 120,
               );
            }, id);
            await p.waitForTimeout(3000);
            const now = await p.evaluate(
               (sel) =>
                  document.getElementById(sel).getBoundingClientRect().height,
               id,
            );
            if (now <= sectionH + 1) break;
            if (process.env.DEBUG)
               console.log(
                  size,
                  "section grew",
                  Math.round(sectionH),
                  "->",
                  Math.round(now),
               );
            sectionH = now;
         }
         await p.evaluate(() => {
            for (const e of document.querySelectorAll("body *"))
               if (getComputedStyle(e).position === "fixed")
                  e.style.visibility = "hidden";
         });
         const r = await p.evaluate((sel) => {
            const b = document.getElementById(sel).getBoundingClientRect();
            return {
               x: 0,
               y: Math.max(0, b.top),
               width: innerWidth,
               height: Math.min(b.height, innerHeight - Math.max(0, b.top)),
            };
         }, id);
         await p.screenshot({ path: `${out}/${tag}-${size}.png`, clip: r });
      }
      log[size] = { ...info, errs };
      await ctx.close();
   }
   console.log(JSON.stringify(log, null, 1));
   await b.close();
})();
