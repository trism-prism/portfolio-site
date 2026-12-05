/*
 * Packet trips per cover (STYLE-SPEC K-24, round 43): steps each cover one
 * loop at 30 fps on the lab clock and measures its dot packets: the trips
 * (moving runs), their median time, length and speed, the peak speed, and
 * the holds between trips. Needs the dev server on port 3217.
 *
 *   node cover-trips.cjs <cover> [<cover> ...]
 *       one line per cover: packets, trips, median trip ms, median length,
 *       median speed, peak speed, holds (s). A cover is a project slug or a
 *       reference scene by name, as in covers.cjs.
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const covers = process.argv.slice(2);
const FPS = 30;
(async () => {
   const b = await chromium.launch();
   const p = await b.newPage({ viewport: { width: 400, height: 260 } });
   const rows = [];
   for (const cover of covers) {
      const q = /Scene/.test(cover)
         ? `ref=${cover.split(":")[0]}${cover.includes(":") ? "&variant=" + cover.split(":")[1] : ""}`
         : `cover=${cover}`;
      await p.goto(
         `http://localhost:3217/lab/covers.html?${q}&width=360&clock=lab`,
         { waitUntil: "load" },
      );
      await p.waitForSelector("#slot [data-cover-scene] *");
      await p.evaluate(() => window.__labRemount());
      await p.waitForTimeout(500);
      const cycle =
         (await p.evaluate(() =>
            Math.max(
               0,
               ...document
                  .getAnimations()
                  .map((a) => Number(a.effect?.getTiming().duration) || 0),
            ),
         )) || 6000;
      const n = Math.round((cycle / 1000) * FPS);
      const tracks = {};
      for (let i = 0; i < n; i++) {
         await p.evaluate((t) => window.__labStep(t), (i * 1000) / FPS);
         const fr = await p.evaluate(() => {
            const slot = document.querySelector("#slot");
            const sr = slot.getBoundingClientRect();
            const out = [];
            [...slot.querySelectorAll("div > span")].forEach((s, k) => {
               const cs = getComputedStyle(s);
               if (cs.borderRadius !== "50%") return;
               const w = s.parentElement;
               if (
                  w.style.position !== "absolute" ||
                  !(w.style.inset === "0px" || w.style.inset === "0")
               )
                  return;
               let op = 1;
               for (let e = s; e && e !== slot; e = e.parentElement)
                  op *= +getComputedStyle(e).opacity;
               const r = s.getBoundingClientRect();
               out.push([
                  k,
                  +(((r.x + r.width / 2 - sr.x) / sr.width) * 320).toFixed(2),
                  +(((r.y + r.height / 2 - sr.y) / sr.height) * 200).toFixed(2),
                  +op.toFixed(2),
                  Math.round(r.width),
               ]);
            });
            return out;
         });
         for (const [k, x, y, op, w] of fr)
            (tracks[k] ??= []).push({ i, x, y, op, w });
      }
      const trips = [],
         holds = [];
      let packets = 0;
      for (const t of Object.values(tracks)) {
         const vis = t.filter((f) => f.op > 0.5);
         if (vis.length < 3) continue;
         packets++;
         let run = null,
            still = null;
         for (let j = 1; j < vis.length; j++) {
            const a = vis[j - 1],
               c = vis[j];
            if (c.i !== a.i + 1) {
               if (run) trips.push(run);
               run = null;
               still = null;
               continue;
            }
            const d = Math.hypot(c.x - a.x, c.y - a.y);
            if (d > 0.15) {
               if (still && run === null && still.n >= 2 && trips.length)
                  holds.push(still.n / FPS);
               still = null;
               run ??= { n: 0, dist: 0, peak: 0 };
               run.n++;
               run.dist += d;
               run.peak = Math.max(run.peak, d * FPS);
            } else {
               if (run) {
                  trips.push(run);
                  run = null;
               }
               still ??= { n: 0 };
               still.n++;
            }
         }
         if (run) trips.push(run);
      }
      const big = trips.filter((t) => t.dist > 8);
      const f = (v) => v.toFixed(0);
      const med = (a) => {
         const s = [...a].sort((x, y) => x - y);
         return s.length ? s[Math.floor(s.length / 2)] : 0;
      };
      rows.push(
         [
            cover,
            packets,
            big.length,
            f(med(big.map((t) => (t.n / FPS) * 1000))) + "ms",
            f(med(big.map((t) => t.dist))) + "u",
            f(med(big.map((t) => t.dist / (t.n / FPS)))) + "u/s",
            f(Math.max(0, ...big.map((t) => t.peak))) + "u/s",
            holds.length ? holds.map((h) => h.toFixed(2)).join(",") : "-",
         ].join("  "),
      );
      console.log(rows.at(-1));
   }
   await b.close();
})();
