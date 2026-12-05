// node sideways.cjs [url]: S-6 sweep. At 320, 375, 400, 768, 1024 and 1280 px it
// scrolls the whole page (so lazy sections load), opens the search, and lists
// (1) any element that scrolls sideways, (2) the page itself scrolling sideways,
// and (3) visible content cut off past the right edge (html clips overflow-x, so
// that would be hidden rather than scrollable). Exits 1 on (1) or (2).
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { BASE, waitForIntroReady } = require("./waitForPage.cjs");
const url = process.argv[2] || BASE;
const WIDTHS = [320, 375, 400, 768, 1024, 1280];

const probe = () => {
   const vw = document.documentElement.clientWidth;
   const name = (el) =>
      el.tagName.toLowerCase() +
      (el.id ? "#" + el.id : "") +
      (typeof el.className === "string" && el.className
         ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
         : "");
   const scrollers = [];
   const cut = [];
   for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (
         (cs.overflowX === "auto" || cs.overflowX === "scroll") &&
         el.scrollWidth > el.clientWidth + 1
      ) {
         scrollers.push(`${name(el)} (${el.scrollWidth} > ${el.clientWidth})`);
      }
      // Text or controls running past the right edge, not decoration.
      if (
         cs.visibility === "hidden" ||
         cs.display === "none" ||
         el.closest('[aria-hidden="true"]')
      )
         continue;
      if (
         !/^(A|BUTTON|INPUT|SELECT|P|H1|H2|H3|H4|LI|SPAN|LABEL|IMG|DD|DT)$/.test(
            el.tagName,
         )
      )
         continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1 && r.left < vw)
         cut.push(`${name(el)} (right ${Math.round(r.right)} > ${vw})`);
   }
   return {
      page:
         document.documentElement.scrollWidth > vw + 1
            ? document.documentElement.scrollWidth
            : 0,
      scrollers,
      cut: cut.slice(0, 8),
      cutCount: cut.length,
   };
};

(async () => {
   const b = await chromium.launch();
   const report = {};
   let fail = false;
   for (const w of WIDTHS) {
      const mobile = w < 768;
      const ctx = await b.newContext({
         viewport: { width: w, height: 900 },
         ...(mobile ? { hasTouch: true, isMobile: true } : {}),
      });
      const p = await ctx.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(String(e)));
      await p.goto(url, { waitUntil: "commit" });
      await waitForIntroReady(p);
      await p.waitForTimeout(6000);
      // Walk down the page so every lazy section mounts, then measure.
      for (let y = 0; y < 40; y++) {
         const done = await p.evaluate(() => {
            window.scrollBy(0, innerHeight * 0.8);
            return (
               innerHeight + scrollY >=
               document.documentElement.scrollHeight - 2
            );
         });
         await p.waitForTimeout(250);
         if (done) break;
      }
      await p.waitForTimeout(1500);
      const pageProbe = await p.evaluate(probe);
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(600);
      const searchProbe = await p.evaluate(probe);
      report[w] = {
         page: pageProbe,
         search: { scrollers: searchProbe.scrollers, page: searchProbe.page },
         errs,
      };
      if (
         pageProbe.page ||
         pageProbe.scrollers.length ||
         searchProbe.page ||
         searchProbe.scrollers.length
      )
         fail = true;
      await ctx.close();
   }
   console.log(JSON.stringify(report, null, 1));
   await b.close();
   process.exit(fail ? 1 : 0);
})();
