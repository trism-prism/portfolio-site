/*
 * Label alignment probe for the focus-area scenes (round 65's rule): every
 * label sits on the centre of the zone it names, within half a CSS pixel.
 * Needs the dev server on port 3217.
 *
 *   node align.cjs <service-key> [<service-key> ...]
 *
 * It measures what is painted, not the layout: Chrome snaps text to its
 * pixel grid, so a box that is centred can still paint its glyphs off
 * centre. For each `[data-canvas-label]` (CanvasLabel), everything else in
 * the scene is hidden, the label is painted opaque white, and its zone is
 * captured at 4x (the page is only read, so the probe may rewrite a label's
 * text). The ink box is the run of rows and columns whose
 * brightest pixel is at least half covered, and its centre is compared with
 * the centre of the zone (the label's parent).
 *
 * Each scene is measured at the desktop scale as the lab draws it and at the
 * phone scale (2x, labels 4 canvas px), since the label size in canvas units
 * changes between them. Exits 1 if any label is off by more than 0.5 px, or
 * its ink leaves its zone.
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");

const BASE = process.env.BASE || "http://localhost:3217/";
const LIMIT = 0.5;
const DPR = 4;
const PAD = 3;
const keys = process.argv.slice(2);
if (!keys.length) {
   console.error("usage: node align.cjs <service-key> [...]");
   process.exit(1);
}

const STYLE = `
   #slot * { visibility: hidden !important; }
   #slot .align-probe {
      visibility: visible !important;
      color: #fff !important;
   }
`;

/* Show only label i, white and opaque; return its zone's box */
const isolate = (i) => {
   const span = document.querySelectorAll("[data-canvas-label]")[i];
   document
      .querySelectorAll(".align-probe")
      .forEach((e) => e.classList.remove("align-probe"));
   document
      .querySelectorAll("[data-align-lit]")
      .forEach((e) => e.style.removeProperty("opacity"));
   /* its own text, kept from before the Q rewrite below */
   const text = (span.dataset.alignText ??= span.textContent.toUpperCase());
   span.classList.add("align-probe");
   /* a Q's tail hangs below the capitals, which the eye (and the label's
      placement) centres on: measure it as an O */
   span.textContent = span.textContent.replace(/Q/gi, "O");
   /* a lit copy's zone fades with the loop; !important beats the animation */
   span.parentElement.style.setProperty("opacity", "1", "important");
   span.parentElement.setAttribute("data-align-lit", "");
   const z = span.parentElement.getBoundingClientRect();
   return {
      text,
      left: z.left,
      top: z.top,
      width: z.width,
      height: z.height,
   };
};

/* The ink box of a capture, in CSS px from the capture's corner */
const inkOf = async ([b64, dpr]) => {
   const img = new Image();
   img.src = `data:image/png;base64,${b64}`;
   await img.decode();
   const c = document.createElement("canvas");
   c.width = img.width;
   c.height = img.height;
   const ctx = c.getContext("2d");
   ctx.drawImage(img, 0, 0);
   const { data } = ctx.getImageData(0, 0, c.width, c.height);
   const lum = (i) => Math.max(data[i], data[i + 1], data[i + 2]);
   const bg = lum(0);
   const cols = new Array(c.width).fill(0);
   const rows = new Array(c.height).fill(0);
   for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
         const v = (lum((y * c.width + x) * 4) - bg) / (255 - bg);
         cols[x] = Math.max(cols[x], v);
         rows[y] = Math.max(rows[y], v);
      }
   const first = (a) => a.findIndex((v) => v >= 0.5);
   const last = (a) =>
      a.length - 1 - [...a].reverse().findIndex((v) => v >= 0.5);
   return {
      left: first(cols) / dpr,
      right: (last(cols) + 1) / dpr,
      top: first(rows) / dpr,
      bottom: (last(rows) + 1) / dpr,
   };
};

(async () => {
   const browser = await chromium.launch();
   const page = await browser.newPage({
      viewport: { width: 460, height: 260 },
      deviceScaleFactor: DPR,
   });
   let failed = false;
   for (const key of keys) {
      await page.goto(
         `${BASE}lab/covers.html?service=${encodeURIComponent(key)}&width=360&clock=lab`,
         { waitUntil: "load" },
      );
      await page.waitForSelector("[data-canvas-label]");
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: STYLE });
      const count = await page.locator("[data-canvas-label]").count();
      for (const pass of ["desk", "phone"]) {
         if (pass === "phone")
            await page.evaluate(() => {
               const frame = document.querySelector(
                  "#slot [style*='--art-label']",
               );
               frame.style.transform = "scale(2)";
               frame.style.setProperty("--art-label", "4px");
            });
         const seen = new Set();
         for (let i = 0; i < count; i++) {
            const z = await page.evaluate(isolate, i);
            const clip = {
               x: z.left - PAD,
               y: z.top - PAD,
               width: z.width + 2 * PAD,
               height: z.height + 2 * PAD,
            };
            const png = await page.screenshot({ clip });
            const ink = await page.evaluate(inkOf, [
               png.toString("base64"),
               DPR,
            ]);
            const dx = (ink.left + ink.right) / 2 - (PAD + z.width / 2);
            const dy = (ink.top + ink.bottom) / 2 - (PAD + z.height / 2);
            const fits =
               ink.left >= PAD &&
               ink.right <= PAD + z.width &&
               ink.top >= PAD &&
               ink.bottom <= PAD + z.height;
            const bad = Math.abs(dx) > LIMIT || Math.abs(dy) > LIMIT || !fits;
            failed ||= bad;
            /* the lit copy sits on the plain one; report a pair once */
            const line = `${bad ? "FAIL" : "ok  "} ${key} ${pass.padEnd(5)} ${z.text.padEnd(9)} dx ${dx.toFixed(2)} dy ${dy.toFixed(2)}${fits ? "" : " (ink leaves its zone)"}`;
            if (!seen.has(line)) console.log(line);
            seen.add(line);
         }
      }
   }
   await browser.close();
   process.exit(failed ? 1 : 0);
})();
