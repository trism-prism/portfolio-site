/*
 * A cover's clip for a review board, stepped frame by frame on the cover
 * lab's clock (window.__labStep), so the clip shows every frame of the loop
 * as it plays, with no dropped frames from a live recording.
 * Needs the dev server on port 3217 and ffmpeg on the PATH.
 *
 *   node clip.cjs <out> <cover> [loops=2 | <n>s] [fps=30] [tint]
 *       writes <out>/clip-<cover>.mp4, 720 x 450 (the 360 px slot at 2x);
 *       "12s" records a fixed 12 seconds instead of whole loops
 *
 *   <cover> is a project slug or a reference scene by name, as in covers.cjs,
 *   or service:<key> for a focus-area scene (services.json key) in its art
 *   column.
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE || "http://localhost:3217/";
const [out, cover, loopsArg, fpsArg, tint] = process.argv.slice(2);
if (!out || !cover) {
   console.error("usage: node clip.cjs <out> <cover> [loops] [fps] [tint]");
   process.exit(1);
}
/* "2" is two loops; "12s" is a fixed length, for clips set side by side */
const SECONDS = loopsArg?.endsWith("s") ? Number(loopsArg.slice(0, -1)) : null;
const LOOPS = SECONDS ? null : Number(loopsArg ?? 2);
const FPS = Number(fpsArg ?? 30);
const isRef = /Scene(:|$)/.test(cover);
const isService = cover.startsWith("service:");

const query = () => {
   if (isService) return `service=${encodeURIComponent(cover.slice(8))}`;
   if (!isRef) return `cover=${encodeURIComponent(cover)}`;
   const [scene, variant] = cover.split(":");
   return `ref=${scene}${variant ? `&variant=${variant}` : ""}`;
};

/* the loop length, read from the scene's clock(...) */
const cycleOf = async (page) => {
   const ms = await page.evaluate(() =>
      Math.max(
         0,
         ...document
            .getAnimations()
            .map((a) => Number(a.effect?.getTiming().duration) || 0),
      ),
   );
   return ms || 6000;
};

(async () => {
   const frames = path.join(out, `frames-${cover.replace(/[^\w-]+/g, "_")}`);
   fs.rmSync(frames, { recursive: true, force: true });
   fs.mkdirSync(frames, { recursive: true });
   const browser = await chromium.launch();
   const page = await browser.newPage({
      viewport: { width: isService ? 460 : 400, height: 260 },
      deviceScaleFactor: 2,
   });
   const tintQuery = tint ? `&tint=${encodeURIComponent(tint)}` : "";
   await page.goto(
      `${BASE}lab/covers.html?${query()}${tintQuery}&width=360&clock=lab`,
      { waitUntil: "load" },
   );
   /* some covers draw in HTML only, so wait for any scene content */
   await page.waitForSelector("#slot [data-cover-scene] *");
   await page.evaluate(() => window.__labRemount());
   await page.waitForTimeout(600);
   const cycle = await cycleOf(page);
   const slot = page.locator("#slot");
   const total = Math.round((SECONDS ?? (cycle / 1000) * LOOPS) * FPS);
   for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.__labStep(t), (i * 1000) / FPS);
      await slot.screenshot({
         path: path.join(frames, `${String(i).padStart(4, "0")}.png`),
      });
   }
   await browser.close();
   const file = path.join(out, `clip-${cover.replace(/[^\w-]+/g, "_")}.mp4`);
   execFileSync("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-framerate",
      String(FPS),
      "-i",
      path.join(frames, "%04d.png"),
      "-vf",
      "scale=720:450:flags=lanczos,format=yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "18",
      "-movflags",
      "+faststart",
      file,
   ]);
   console.log(JSON.stringify({ file, frames: total, cycle, fps: FPS }));
})();
