// The link preview, public/og-image.jpg (1200 x 630): round 52's approved
// crystal ridge (PixelLab, tools/facet/gen/social-starfall-crystal-02, 400 x
// 210, so 3 px per art pixel), with the name in Young Serif and the hero's
// lantern as the dot of its i, hanging on its chain (the lantern's own pixel
// map from lanternArt.ts, on the same 3 px grid).
//
//    node tools/brand/social.cjs
//
// Playwright comes from the kiln checkout, as tools/review's scripts do.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");

const ROOT = path.resolve(__dirname, "../..");
const BG = path.join(
   ROOT,
   "tools/facet/gen/social-starfall-crystal-02/frame-00.png",
);
const OUT = path.join(ROOT, "public/og-image.jpg");
const art = fs.readFileSync(
   path.join(ROOT, "src/components/lantern/lanternArt.ts"),
   "utf8",
);
const MAP = [
   ...art.match(/LANTERN_MAP = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g),
].map((m) => m[1]);
const COLOURS = {};
for (const m of art.matchAll(/^\s+(\w): \["(#\w+)"/gm)) COLOURS[m[1]] = m[2];
const PRISM = Object.fromEntries(
   [...art.match(/prism: \{([^}]*)\}/)[1].matchAll(/(\w): "(#\w+)"/g)].map(
      (m) => [m[1], m[2]],
   ),
);
const FONT =
   "file:///" +
   path
      .join(
         ROOT,
         "node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff2",
      )
      .replace(/\\/g, "/");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Young Serif"; src: url("${FONT}") format("woff2"); }
body { margin: 0; }
</style></head><body><script>
const MAP = ${JSON.stringify(MAP)}, COLOURS = ${JSON.stringify(COLOURS)}, PRISM = ${JSON.stringify(PRISM)};
const W = 1200, H = 630, A = 3, INK = "#ebe4d6", IRON = ["#1d1915", "#3d342b"];
window.render = async (bg) => {
   await document.fonts.load("400 112px 'Young Serif'");
   const c = document.createElement("canvas"); c.width = W; c.height = H;
   const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
   const img = new Image(); img.src = bg; await img.decode();
   g.drawImage(img, 0, 0, W, H);
   const put = (x, y, col) => { g.fillStyle = col; g.fillRect(x * A, y * A, A, A); };
   // The name, centred in the open sky; the lantern hangs as the dot of its i.
   const y = 300, size = 112;
   g.font = "400 " + size + "px 'Young Serif'"; g.fillStyle = INK;
   const parts = ["Tr", "ı", "stan Morton"];
   const widths = parts.map((p) => g.measureText(p).width);
   const total = widths.reduce((a, b) => a + b, 0);
   let x = (W - total) / 2;
   parts.forEach((p, i) => { g.fillText(p, x, y); x += widths[i]; });
   const iCentre = (W - total) / 2 + widths[0] + widths[1] / 2;
   const xHeight = g.measureText("x").actualBoundingBoxAscent;
   const lx = Math.round(iCentre / A), ly = Math.round((y - xHeight) / A) - 17;
   for (let yy = 0; yy < ly - 13; yy++) put(lx, yy, IRON[yy % 2]);
   MAP.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== ".") put(lx - 7 + xx, ly - 13 + yy, PRISM[ch] || COLOURS[ch]); }));
   return c.toDataURL("image/png");
};
</script></body></html>`;

(async () => {
   const page = path.join(
      fs.mkdtempSync(path.join(os.tmpdir(), "og-")),
      "og.html",
   );
   fs.writeFileSync(page, html);
   const b = await chromium.launch();
   const p = await b.newPage();
   await p.goto("file:///" + page.replace(/\\/g, "/"));
   const bg = "data:image/png;base64," + fs.readFileSync(BG).toString("base64");
   const png = await p.evaluate((bg) => window.render(bg), bg);
   await b.close();
   // JPEG for the preview, as the meta tags declare it.
   const sharp = require(path.join(ROOT, "node_modules/sharp"));
   await sharp(Buffer.from(png.split(",")[1], "base64"))
      .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
      .toFile(OUT);
   console.log("public/og-image.jpg written");
})();
