/*
 * Every element that changes over one loop, per cover (round 43's audit):
 * steps each cover at 15 fps on the lab clock and records, per animated
 * element, which properties change, their values and the loop windows they
 * change in. The count per kit cover matches the animated-node count its own
 * file states. covers.cjs counts the nodes for the check; this writes the
 * detail. Needs the dev server on port 3217.
 *
 *   node cover-nodes.cjs <out.json> <cover> [<cover> ...]
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const fs = require("fs");
const [outFile, ...covers] = process.argv.slice(2);
const FPS = 15;
(async () => {
   const b = await chromium.launch();
   const p = await b.newPage({ viewport: { width: 400, height: 260 } });
   const all = {};
   for (const cover of covers) {
      const [scene, variant] = cover.split(":");
      const q = /Scene/.test(cover)
         ? `ref=${scene}${variant ? "&variant=" + variant : ""}`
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
      const frames = [];
      for (let i = 0; i < n; i++) {
         await p.evaluate((t) => window.__labStep(t), (i * 1000) / FPS);
         frames.push(
            await p.evaluate(() => {
               const slot = document.querySelector("#slot");
               const A = [
                  "d",
                  "x",
                  "y",
                  "width",
                  "height",
                  "cx",
                  "cy",
                  "r",
                  "x1",
                  "y1",
                  "x2",
                  "y2",
                  "points",
                  "stroke-dasharray",
                  "stroke-dashoffset",
                  "pathLength",
                  "fill",
                  "stroke",
                  "opacity",
                  "transform",
                  "clip-path",
                  "stroke-width",
               ];
               return [...slot.querySelectorAll("*")].map((el) => {
                  const cs = getComputedStyle(el);
                  const o = {
                     op: cs.opacity,
                     tf: cs.transform,
                     vis: cs.visibility,
                  };
                  if (el instanceof SVGElement) {
                     for (const a of A) {
                        const v = el.getAttribute(a);
                        if (v !== null) o[a] = v;
                     }
                     o.sf = cs.fill;
                     o.ss = cs.stroke;
                     o.stf = el.style.transform;
                  } else {
                     o.l = el.style.left;
                     o.t = el.style.top;
                     o.w = el.style.width;
                     o.h = el.style.height;
                     o.bg = cs.backgroundColor;
                     o.bgi = cs.backgroundImage.slice(0, 60);
                     o.col = cs.color;
                     o.cp = cs.clipPath;
                     o.txt = [...el.childNodes]
                        .filter((c) => c.nodeType === 3)
                        .map((c) => c.textContent)
                        .join("")
                        .trim();
                  }
                  o.tag = el.tagName.toLowerCase();
                  return o;
               });
            }),
         );
      }
      const els = frames[0].length;
      const nodes = [];
      for (let e = 0; e < els; e++) {
         const changed = {};
         let active = [];
         for (let i = 1; i < n; i++) {
            const a = frames[i - 1][e],
               c = frames[i][e];
            if (!a || !c) continue;
            let ch = false;
            for (const k of Object.keys(c))
               if (k !== "tag" && a[k] !== c[k]) {
                  (changed[k] ??= new Set()).add(a[k]).add(c[k]);
                  ch = true;
               }
            if (ch) active.push(i);
         }
         if (!Object.keys(changed).length) continue;
         const wins = [];
         for (const i of active) {
            const w = wins.at(-1);
            if (w && i === w[1] + 1) w[1] = i;
            else wins.push([i, i]);
         }
         const f0 = frames[0][e];
         const who =
            f0.txt ||
            f0.d?.slice(0, 18) ||
            (f0.width
               ? `${f0.tag}${f0.x},${f0.y} ${f0.width}x${f0.height}`
               : "") ||
            (f0.w ? `${f0.w}x${f0.h}@${f0.l},${f0.t}` : "") ||
            (f0.cx ? `c${f0.cx},${f0.cy}` : "");
         nodes.push({
            tag: f0.tag,
            who,
            props: Object.keys(changed).sort(),
            values: Object.fromEntries(
               Object.entries(changed).map(([k, s]) => [k, [...s].slice(0, 6)]),
            ),
            windows: wins.map(([a, z]) => [
               +(a / n).toFixed(2),
               +(z / n).toFixed(2),
            ]),
         });
      }
      all[cover] = { cycle, nodes };
      console.log(cover, cycle, nodes.length);
   }
   fs.writeFileSync(outFile, JSON.stringify(all, null, 1));
   await b.close();
})();
