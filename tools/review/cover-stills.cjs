/*
 * Pixel motion per cover (STYLE-SPEC K-20, round 43), from the frames
 * clip.cjs writes: the share of frames that differ from the one before, and
 * the longest still stretch (wrapping round the loop).
 *
 *   node clip.cjs <dir> <cover> 1 15   (once per cover, same <dir>)
 *   node cover-stills.cjs <dir> 15     (every frames-* folder in <dir>)
 */
const sharp = require("C:/Studio/code/web/portfolio-site/node_modules/sharp");
const fs = require("fs");
const path = require("path");
const [dir, fps] = [process.argv[2], Number(process.argv[3] || 15)];
(async () => {
   for (const d of fs
      .readdirSync(dir)
      .filter((n) => n.startsWith("frames-"))
      .sort()) {
      const files = fs
         .readdirSync(path.join(dir, d))
         .filter((f) => f.endsWith(".png"))
         .sort();
      const bufs = [];
      for (const f of files)
         bufs.push(
            await sharp(path.join(dir, d, f))
               .greyscale()
               .resize(360, 225)
               .raw()
               .toBuffer(),
         );
      const moving = bufs.map((b, i) => {
         const a = bufs[(i - 1 + bufs.length) % bufs.length];
         let n = 0;
         for (let k = 0; k < b.length; k++) if (Math.abs(b[k] - a[k]) > 6) n++;
         return n > 12;
      });
      const N = moving.length;
      let best = 0,
         run = 0,
         end = 0;
      for (let k = 0; k < 2 * N; k++) {
         if (!moving[k % N]) {
            run++;
            if (run > best && run <= N) {
               best = run;
               end = k % N;
            }
         } else run = 0;
      }
      console.log(
         d.replace("frames-", "").padEnd(22),
         "moving",
         ((100 * moving.filter(Boolean).length) / N).toFixed(0) + "%",
         "longest still",
         (best / fps).toFixed(2) + "s",
         "ending at",
         (end / N).toFixed(2),
      );
   }
})();
