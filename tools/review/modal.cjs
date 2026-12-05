// node modal.cjs <outdir> <tag> [entry index, default 0] [section id, default experience] : a section's details window after the intro,
// at 1280, 400 (2x) and 1920: the screen as it opens, then the whole window in a tall viewport, plus 2x close-ups.
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { BASE, waitForIntroReady } = require("./waitForPage.cjs");
const [, , out, tag, entryArg, sectionArg] = process.argv;
const ENTRY = Number(entryArg ?? 0);
const SECTION = sectionArg || "experience";
const ALL = [
   ["desk", 1280, 800, 1],
   ["phone", 400, 860, 2],
   ["wide", 1920, 1080, 1],
   ["desk2", 1280, 800, 2],
];
const SIZES = process.env.ONLY
   ? ALL.filter((s) => process.env.ONLY.split(",").includes(s[0]))
   : ALL;
const DIALOG = '[role="dialog"]';

const openDetails = async (p) => {
   // Walk down to the section so it mounts, then press the entry's details action.
   for (let i = 0; i < 30; i++) {
      const found = await p.evaluate(
         (id) => !!document.getElementById(id),
         SECTION,
      );
      if (found) break;
      await p.evaluate(() => window.scrollBy(0, innerHeight * 0.8));
      await p.waitForTimeout(400);
   }
   await p.evaluate((id) => {
      const e = document.getElementById(id);
      window.scrollTo(0, e.getBoundingClientRect().top + scrollY);
   }, SECTION);
   await p.waitForTimeout(1200);
   const ok = await p.evaluate(
      ([n, id]) => {
         const s = document.getElementById(id);
         const btns = [...s.querySelectorAll("button")].filter((b) =>
            /details/i.test(b.textContent || ""),
         );
         const b = btns[n];
         if (!b) return btns.length;
         b.scrollIntoView({ block: "center" });
         b.click();
         return true;
      },
      [ENTRY, SECTION],
   );
   if (ok !== true) throw new Error(`no View details #${ENTRY} (found ${ok})`);
   await p.waitForSelector(DIALOG, { timeout: 5000 });
   await p.mouse.move(2, 2);
   await p.waitForTimeout(2500);
};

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
      await p.goto(BASE, { waitUntil: "commit" });
      await waitForIntroReady(p);
      await p.waitForTimeout(6000);
      await openDetails(p);
      const info = await p.evaluate((q) => {
         const d = document.querySelector(q);
         const cs = getComputedStyle(d);
         const h2 = d.querySelector("h2");
         return {
            dialogClip: cs.clipPath.slice(0, 24),
            radius: cs.borderTopLeftRadius,
            h2Font: h2 && getComputedStyle(h2).fontFamily.slice(0, 20),
            scroller: !!d.querySelector(".lh-dialog-scroll"),
         };
      }, DIALOG);
      if (size === "desk2") {
         // Close-ups inside the window: header, first card's head, the brief, the
         // opened full list, a contribution group, the skills.
         const PICK = {
            head: ".lh-dialog-head",
            card: ".lh-card",
            brief: ".lh-brief",
            open: ".lh-disclosure",
            group: ".lh-group",
            skills: ".lh-group:last-of-type",
         };
         for (const [k, q] of Object.entries(PICK)) {
            const found = await p.evaluate(
               ([dq, q, k]) => {
                  const e = document.querySelector(dq).querySelector(q);
                  if (!e) return false;
                  if (k === "open") e.open = true;
                  e.scrollIntoView({
                     block: k === "card" ? "start" : "center",
                  });
                  return true;
               },
               [DIALOG, q, k],
            );
            if (!found) continue;
            await p.waitForTimeout(600);
            const r = await p.evaluate(
               ([dq, q]) => {
                  const e = document.querySelector(dq).querySelector(q);
                  const b = e.getBoundingClientRect();
                  const top = Math.max(0, b.top - 12);
                  return {
                     x: Math.max(0, b.left - 12),
                     y: top,
                     width: Math.min(innerWidth, b.width + 24),
                     height: Math.min(innerHeight - top, b.height + 24, 640),
                  };
               },
               [DIALOG, q],
            );
            await p.screenshot({ path: `${out}/${tag}-${k}.png`, clip: r });
         }
      } else {
         // The screen as it opens.
         await p.screenshot({ path: `${out}/${tag}-${size}-screen.png` });
         // Then the whole window: a viewport tall enough that the window's
         // height cap (85 % of it) holds all its content, scrolled to the top.
         const ch = await p.evaluate((q) => {
            const s =
               document.querySelector(q).querySelector(".lh-dialog-scroll") ||
               document.querySelector(q);
            return s.scrollHeight;
         }, DIALOG);
         const tall = Math.min(Math.ceil(ch / 0.85) + 120, 7000);
         await p.setViewportSize({ width: w, height: tall });
         await p.waitForTimeout(2500);
         const r = await p.evaluate((q) => {
            const b = document.querySelector(q).getBoundingClientRect();
            return {
               x: Math.max(0, b.left - 16),
               y: Math.max(0, b.top - 16),
               width: Math.min(innerWidth, b.width + 32),
               height: b.height + 32,
            };
         }, DIALOG);
         r.height = Math.min(r.height, tall - r.y);
         await p.screenshot({ path: `${out}/${tag}-${size}.png`, clip: r });
      }
      log[size] = { ...info, errs };
      await ctx.close();
   }
   console.log(JSON.stringify(log, null, 1));
   await b.close();
})();
