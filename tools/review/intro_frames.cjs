// node intro_frames.cjs <url> <out.png> [w h] : the intro every 50 ms of its
// own time (clock slowed 8x), cropped to the companion and the lantern, at
// full resolution, for frame-by-frame review (round 4).
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const sharp = require("C:/Studio/code/web/portfolio-site/node_modules/sharp");
const [url, out, W = "1280", H = "800"] = process.argv.slice(2);
const SLOW = 8;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +W, height: +H } });
  await ctx.addInitScript((slow) => {
    const rn = performance.now.bind(performance); const t0 = rn();
    performance.now = () => t0 + (rn() - t0) / slow;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf(() => cb(performance.now()));
    const st = window.setTimeout.bind(window);
    window.setTimeout = (f, d, ...a) => st(f, (d || 0) * slow, ...a);
  }, SLOW);
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(2500);
  // the region: from the companion to the lantern
  const box = await p.evaluate(() => {
    const m = document.querySelector(".hero-mascot").getBoundingClientRect();
    const l = document.querySelector(".hero-lockup").getBoundingClientRect();
    const x0 = Math.max(0, Math.min(m.left, l.left) - 20), y0 = Math.max(0, Math.min(m.top, l.top) - 40);
    const x1 = Math.min(innerWidth, Math.max(m.right, l.left + l.width * 0.5) + 20), y1 = Math.min(innerHeight, Math.max(m.bottom, l.bottom) + 30);
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  });
  const shots = [];
  for (let i = 0; i < 64; i++) {
    const t = await p.evaluate(() => Math.round(performance.now()));
    try { shots.push([t, await p.screenshot({ clip: box })]); } catch { /* a frame mid-navigation: skipped */ }
    await p.waitForTimeout(400);
  }
  const tw = Math.round(box.width), th = Math.round(box.height), cols = 6;
  const comps = [];
  shots.forEach(([t, buf], i) => {
    comps.push({ input: buf, left: (i % cols) * (tw + 4), top: Math.floor(i / cols) * (th + 20) + 18 });
    comps.push({ input: Buffer.from(`<svg width="${tw}" height="18"><rect width="${tw}" height="18" fill="#000"/><text x="4" y="13" fill="#fff" font-family="monospace" font-size="13">intro ${t} ms</text></svg>`), left: (i % cols) * (tw + 4), top: Math.floor(i / cols) * (th + 20) });
  });
  await sharp({ create: { width: cols * (tw + 4), height: Math.ceil(shots.length / cols) * (th + 20), channels: 3, background: "#333" } }).composite(comps).png().toFile(out);
  console.log(JSON.stringify({ frames: shots.length, box }));
  await b.close();
})();
