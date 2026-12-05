/*
 * Cover fidelity check (STYLE-SPEC K-15, docs/redesign/covers/README.md).
 * Drives the dev-only cover lab (/lab/covers.html) under Playwright's fake
 * clock, so a cover is held at exact loop times and the same time always
 * gives the same frame. Run from a scratch folder outside the repo, with the
 * dev server on port 3217.
 *
 *   node covers.cjs <out> determinism <cover>
 *       renders one cover at 2.4 s twice and compares the pixels
 *   node covers.cjs <out> ranges
 *       measures the 21 kit covers and writes
 *       docs/redesign/covers/reference-ranges.json (what a new cover must stay inside)
 *   node covers.cjs <out> check <cover> <references, comma separated> [tint]
 *       measures one cover, compares it with the ranges, and writes a sheet:
 *       the cover and its references at the Reduced still and every 10 % of the loop.
 *       The tint defaults to the project's category colour (K-2).
 *
 *   <cover> is a project slug ("kiln") or a scene by name, registered or not
 *   ("ForgeScene", "GateScene:git"): upstream's reference covers by name.
 *
 * Per frame it measures, in the slot's own pixels and DOM: the share of the
 * stage drawn, the brightest part, the share of drawn pixels in the tint,
 * labels (count, size, inside the composition box), packets (count, inside
 * the box) and every colour used (each must be a kit token, a tint step or a
 * status colour). Over one loop stepped at 15 fps it counts the animated
 * nodes (K-22) and measures the drawing's extent at the hold (K-5).
 */
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const fs = require("fs");
const path = require("path");

const REPO = path.resolve(__dirname, "../..");
const sharp = require(path.join(REPO, "node_modules", "sharp"));
const BASE = process.env.BASE || "http://localhost:3217/";
const CONSTANTS = JSON.parse(
   fs.readFileSync(path.join(REPO, "scripts/lib/kit-constants.json"), "utf8"),
);
const RANGES_PATH = path.join(
   REPO,
   "docs/redesign/covers/reference-ranges.json",
);
const REFERENCE_TINT = "#f0a43a";
const WIDTH = 360;
const FRACTIONS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

/* ---------- covers: a project slug, or a reference scene by name ----------
   "kiln" is the project's registered cover; "ForgeScene" or "GateScene:git"
   is a scene file drawn by name, registered or not, so upstream's reference
   covers stay usable after their projects are cut (K-16). */

const COVERS_DIR = path.join(REPO, "src/pages/projects/covers");
const registry = fs.readFileSync(
   path.join(COVERS_DIR, "coverRegistry.ts"),
   "utf8",
);
const REGISTERED = [
   ...registry.matchAll(
      /^\s+"?([\w-]+)"?: \{ Scene: (\w+)(?:, variant: "([\w-]+)")?/gm,
   ),
].map((m) => ({ slug: m[1], scene: m[2], variant: m[3] ?? null }));
const isRef = (id) => /Scene(:|$)/.test(id);
const refOf = (id) => {
   if (isRef(id)) {
      const [scene, variant = null] = id.split(":");
      return { scene, variant };
   }
   const entry = REGISTERED.find((c) => c.slug === id);
   if (!entry) throw new Error(`no cover registered for ${id}`);
   return { scene: entry.scene, variant: entry.variant };
};
const queryOf = (id) => {
   if (!isRef(id)) return `cover=${encodeURIComponent(id)}`;
   const { scene, variant } = refOf(id);
   return `ref=${scene}${variant ? `&variant=${variant}` : ""}`;
};
const fileId = (id) => id.replace(/[^\w-]+/g, "_");
const sceneKey = (file) => {
   const base = path.basename(file, ".tsx");
   const dir = path.basename(path.dirname(file));
   if (dir === "covers") return { scene: base, variant: null };
   const scene = dir.charAt(0).toUpperCase() + dir.slice(1) + "Scene";
   return { scene, variant: base.replace(/Variant$/, "").toLowerCase() };
};
const KIT = CONSTANTS.scenes.map((s) => {
   const { scene, variant } = sceneKey(s.file);
   return {
      id: variant ? `${scene}:${variant}` : scene,
      file: s.file,
      cycle: Math.max(...s.clocks, 0) || 6,
   };
});
/* The loop length: measured for a kit scene, read from the source otherwise. */
const cycleOf = (id) => {
   const { scene, variant } = refOf(id);
   const kit = KIT.find(
      (k) => k.id === (variant ? `${scene}:${variant}` : scene),
   );
   if (kit) return kit.cycle;
   for (const dir of ["scenes", "reference", "."]) {
      const file = path.join(COVERS_DIR, dir, `${scene}.tsx`);
      if (!fs.existsSync(file)) continue;
      const m = fs
         .readFileSync(file, "utf8")
         .match(/clock\(([\d.]+)\)|CYCLE = ([\d.]+)/);
      if (m) return Number(m[1] ?? m[2]);
   }
   return 6;
};
const nameOf = (id) => id;

/* A project's tint is its category's colour (K-2). */
const CATEGORY_COLOURS = Object.fromEntries(
   [
      ...fs
         .readFileSync(
            path.join(REPO, "src/pages/projects/projectConstants.ts"),
            "utf8",
         )
         .matchAll(/^\s+(\w+): \{ accent: "(#[0-9a-f]{6})" \}/gim),
   ].map((m) => [m[1], m[2]]),
);
const tintOf = (id) => {
   if (isRef(id)) return REFERENCE_TINT;
   const { projects } = JSON.parse(
      fs.readFileSync(path.join(REPO, "data/projects.json"), "utf8"),
   );
   const project = projects.find((p) => p.slug === id);
   return CATEGORY_COLOURS[project?.category] ?? REFERENCE_TINT;
};

/* ---------- allowed colours ---------- */

const hexRgb = (hex) => {
   const h = hex.replace("#", "");
   return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const alphaSteps = CONSTANTS.allowed.tintAlphas.map(
   (a) => parseInt(a, 16) / 255,
);
const allowedColours = (tint) => {
   const out = [{ rgb: [0, 0, 0], a: 0, name: "transparent" }];
   for (const [name, a] of Object.entries(CONSTANTS.tokens.whites))
      out.push({ rgb: [255, 255, 255], a, name });
   out.push({
      rgb: [255, 255, 255],
      a: CONSTANTS.tokens.hairline,
      name: "hairline",
   });
   out.push({ rgb: [255, 255, 255], a: 1, name: "white" });
   for (const [name, hex] of [
      ["ink", CONSTANTS.tokens.ground.ink],
      ["panelSolid", CONSTANTS.tokens.ground.panelSolid],
      ["slot", "#0c1216"],
      ["groundTop", "#0e1a24"],
      ["fade", "#0e1417"],
   ])
      out.push({ rgb: hexRgb(hex), a: 1, name });
   for (const [name, hex] of [
      ["tint", tint],
      ["pass", CONSTANTS.tokens.status.pass],
      ["deny", CONSTANTS.tokens.status.deny],
   ]) {
      out.push({ rgb: hexRgb(hex), a: 1, name });
      for (const a of alphaSteps)
         out.push({ rgb: hexRgb(hex), a, name: `${name}~${a.toFixed(2)}` });
   }
   return out;
};
const parseCss = (value) => {
   const m = value.match(/rgba?\(([^)]+)\)/);
   if (!m) return null;
   const parts = m[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
   return { rgb: parts.slice(0, 3), a: parts.length > 3 ? parts[3] : 1 };
};
const matches = (c, allowed) =>
   allowed.some(
      (x) =>
         (c.a === 0 && x.a === 0) ||
         (x.rgb.every((v, i) => Math.abs(v - c.rgb[i]) <= 1) &&
            Math.abs(x.a - c.a) <= 0.012),
   );

/* ---------- rendering ---------- */

const openLab = async (
   browser,
   id,
   tint,
   { reduced = false, dpr = 2 } = {},
) => {
   const context = await browser.newContext({
      viewport: { width: WIDTH + 40, height: 300 },
      deviceScaleFactor: dpr,
   });
   const page = await context.newPage();
   const errors = [];
   page.on("pageerror", (e) => errors.push(String(e)));
   await page.addInitScript((r) => {
      try {
         localStorage.setItem(
            "portfolio-motion-preference",
            r ? "reduced" : "full",
         );
      } catch {
         /* storage blocked: the page keeps Full */
      }
   }, reduced);
   const url = `${BASE}lab/covers.html?${queryOf(id)}&tint=${encodeURIComponent(tint)}&width=${WIDTH}${reduced ? "" : "&clock=lab"}`;
   await page.goto(url, { waitUntil: "networkidle" });
   await page.waitForSelector("#slot svg", { timeout: 20000 });
   await page.evaluate(() => document.fonts.ready);
   return { context, page, errors };
};

/* Remount the scene on the lab clock, so every loop starts at t = 0. */
const startAtZero = async (page) => {
   await page.evaluate(() => window.__labRemount());
   await page.waitForSelector("#slot svg");
   await page.waitForTimeout(300);
   return 0;
};

/* Hold every loop at `ms` (the lab clock and the Web Animations alike). */
const seek = async (page, _start, ms) => {
   await page.evaluate((t) => window.__labSeek(t), ms);
   /* paused transforms reach the compositor a little later */
   await page.waitForTimeout(150);
};

const measureDom = (page) =>
   page.evaluate(() => {
      const slot = document.querySelector("#slot");
      const box = slot.getBoundingClientRect();
      const stage = (r) => ({
         x0: ((r.left - box.left) / box.width) * 320,
         x1: ((r.right - box.left) / box.width) * 320,
         y0: ((r.top - box.top) / box.height) * 200,
         y1: ((r.bottom - box.top) / box.height) * 200,
      });
      const shown = (el) => {
         let o = 1;
         for (let n = el; n && n !== slot; n = n.parentElement) {
            const s = getComputedStyle(n);
            if (s.display === "none" || s.visibility === "hidden") return 0;
            o *= Number(s.opacity);
         }
         return o;
      };
      const colours = new Set();
      const labels = [];
      const packets = [];
      for (const el of slot.querySelectorAll("*")) {
         const s = getComputedStyle(el);
         if (el instanceof SVGElement) {
            /* only what is drawn: a group's computed fill is the inherited default */
            const shape =
               /^(rect|circle|ellipse|path|line|polyline|polygon|text)$/.test(
                  el.tagName,
               ) && !el.closest("clipPath, mask, defs");
            /* an unset fill on a line has no area, so it draws nothing */
            const box = shape && el.getBBox ? el.getBBox() : null;
            const flat = box && (box.width === 0 || box.height === 0);
            const unsetFill = !el.getAttribute("fill") && !el.style.fill;
            if (
               shape &&
               s.fill &&
               s.fill !== "none" &&
               !s.fill.startsWith("url") &&
               !(flat && unsetFill)
            )
               colours.add(s.fill);
            if (shape && s.stroke && s.stroke !== "none") colours.add(s.stroke);
            if (el.tagName === "stop") colours.add(s.stopColor);
            continue;
         }
         const text = [...el.childNodes]
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent.trim())
            .join("");
         if (text) colours.add(s.color);
         if (s.backgroundColor) colours.add(s.backgroundColor);
         if (s.borderTopWidth !== "0px" && s.borderTopStyle !== "none")
            colours.add(s.borderTopColor);
         const visible = shown(el);
         if (visible < 0.05) continue;
         const r = el.getBoundingClientRect();
         if (text && s.fontSize === "8px")
            labels.push({
               text,
               ...stage(r),
               size: s.fontSize,
               family: s.fontFamily,
            });
         else if (text)
            labels.push({
               text,
               ...stage(r),
               size: s.fontSize,
               family: s.fontFamily,
               odd: true,
            });
         if (s.borderRadius === "50%" && r.width <= 7 && r.width >= 3)
            packets.push({ ...stage(r), w: r.width });
      }
      return { colours: [...colours], labels, packets };
   });

const measurePixels = async (png, tint) => {
   const { data, info } = await sharp(png)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
   const [tr, tg, tb] = tint
      .replace("#", "")
      .match(/../g)
      .map((h) => parseInt(h, 16));
   const hue = (r, g, b) => {
      const max = Math.max(r, g, b),
         min = Math.min(r, g, b),
         d = max - min;
      if (!d) return [0, 0];
      let h;
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      return [(h * 60 + 360) % 360, max ? d / max : 0];
   };
   const [tintHue] = hue(tr, tg, tb);
   const lums = [];
   let drawn = 0,
      tinted = 0;
   const n = info.width * info.height;
   for (let i = 0; i < data.length; i += 3) {
      const r = data[i],
         g = data[i + 1],
         b = data[i + 2];
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      lums.push(lum);
      if (lum > 0.13) {
         drawn++;
         const [h, s] = hue(r, g, b);
         if (
            s > 0.3 &&
            Math.min(Math.abs(h - tintHue), 360 - Math.abs(h - tintHue)) < 25
         )
            tinted++;
      }
   }
   lums.sort((a, b) => a - b);
   return {
      drawn: drawn / n,
      brightest: lums[Math.floor(n * 0.995)],
      tintShare: drawn ? tinted / drawn : 0,
   };
};

const COMP = CONSTANTS.tokens.composition;
const frameFaults = (dom, tint) => {
   const allowed = allowedColours(tint);
   const faults = [];
   for (const c of dom.colours) {
      const parsed = parseCss(c);
      if (parsed && !matches(parsed, allowed))
         faults.push(
            `colour ${c} is not a kit token, tint step or status colour`,
         );
   }
   for (const l of dom.labels) {
      if (l.odd)
         faults.push(`text "${l.text}" at ${l.size}, not the kit's 8 px label`);
      if (
         l.x0 < COMP.x[0] - 1 ||
         l.x1 > COMP.x[1] + 1 ||
         l.y0 < COMP.y[0] - 1 ||
         l.y1 > COMP.y[1] + 1
      )
         faults.push(`label "${l.text}" leaves the composition box`);
   }
   for (const p of dom.packets) {
      if (
         p.x0 < COMP.x[0] - 4 ||
         p.x1 > COMP.x[1] + 4 ||
         p.y0 < COMP.y[0] - 4 ||
         p.y1 > COMP.y[1] + 4
      )
         faults.push("a packet leaves the composition box");
   }
   return faults;
};

/* Every element whose own state changes over one loop, stepped at 15 fps on
   the lab clock (K-22: upstream's covers animate 7 to 12 nodes, grouping a
   beat's parts under one node), and the drawing's extent at the hold (K-5:
   every kit cover spans the box's width and starts near its top). */
const STATE_ATTRS = [
   "d",
   "x",
   "y",
   "width",
   "height",
   "cx",
   "cy",
   "r",
   "points",
   "stroke-dasharray",
   "stroke-dashoffset",
   "fill",
   "stroke",
   "opacity",
   "transform",
];
const measureMotion = async (page, cycle) => {
   await page.evaluate(() => window.__labRemount());
   await page.waitForSelector("#slot svg, #slot [data-cover-scene] *");
   await page.waitForTimeout(300);
   const steps = Math.round((cycle / 1000) * 15);
   let prev = null;
   const changed = new Set();
   let extent = null;
   for (let i = 0; i < steps; i++) {
      await page.evaluate((t) => window.__labStep(t), (i * 1000) / 15);
      const state = await page.evaluate((attrs) => {
         const slot = document.querySelector("#slot");
         return [...slot.querySelectorAll("*")].map((el) => {
            const s = getComputedStyle(el);
            const own = [s.opacity, s.transform, s.clipPath];
            if (el instanceof SVGElement)
               for (const a of attrs) own.push(el.getAttribute(a));
            else own.push(el.style.left, el.style.top, s.backgroundColor);
            return own.join("|");
         });
      }, STATE_ATTRS);
      if (prev)
         state.forEach((v, k) => {
            if (v !== prev[k]) changed.add(k);
         });
      prev = state;
      if (i === Math.round(steps * 0.85))
         extent = await page.evaluate(() => {
            const slot = document.querySelector("#slot");
            const sr = slot.getBoundingClientRect();
            let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
            for (const el of slot.querySelectorAll(
               "svg rect, svg path, svg circle, span",
            )) {
               if (el.closest("defs, clipPath, mask")) continue;
               let op = 1;
               for (let e = el; e && e !== slot; e = e.parentElement)
                  op *= Number(getComputedStyle(e).opacity);
               if (op < 0.05) continue;
               const b = el.getBoundingClientRect();
               if (b.width >= sr.width * 0.98 && b.height >= sr.height * 0.98)
                  continue;
               if (!b.width && !b.height) continue;
               x0 = Math.min(x0, b.left);
               y0 = Math.min(y0, b.top);
               x1 = Math.max(x1, b.right);
               y1 = Math.max(y1, b.bottom);
            }
            const X = (v) => ((v - sr.left) / sr.width) * 320;
            const Y = (v) => ((v - sr.top) / sr.height) * 200;
            return { top: Y(y0), width: X(x1) - X(x0), height: Y(y1) - Y(y0) };
         });
   }
   return { animatedNodes: changed.size, ...extent };
};

const run = async (browser, id, tint, out, { dpr = 2, save = true } = {}) => {
   const cycle = cycleOf(id) * 1000;
   const frames = [];
   /* the Reduced still */
   {
      const { context, page, errors } = await openLab(browser, id, tint, {
         reduced: true,
         dpr,
      });
      await page.waitForTimeout(1200);
      const png = await page.locator("#slot").screenshot();
      if (save)
         fs.writeFileSync(
            path.join(out, `cover-${fileId(id)}-reduced.png`),
            png,
         );
      frames.push({ at: "reduced", png, dom: await measureDom(page), errors });
      await context.close();
   }
   const { context, page, errors } = await openLab(browser, id, tint, { dpr });
   for (const f of FRACTIONS) {
      const start = await startAtZero(page);
      await seek(page, start, Math.round(f * cycle));
      const png = await page.locator("#slot").screenshot();
      if (save)
         fs.writeFileSync(
            path.join(out, `cover-${fileId(id)}-${Math.round(f * 100)}.png`),
            png,
         );
      frames.push({ at: f, png, dom: await measureDom(page), errors });
   }
   const motion = await measureMotion(page, cycle);
   await context.close();
   for (const fr of frames)
      Object.assign(fr, await measurePixels(fr.png, tint));
   const moving = frames.filter((fr) => fr.at !== "reduced");
   const mean = (k) => moving.reduce((s, fr) => s + fr[k], 0) / moving.length;
   return {
      id,
      name: nameOf(id),
      errors: [...new Set(frames.flatMap((fr) => fr.errors))],
      faults: [...new Set(frames.flatMap((fr) => frameFaults(fr.dom, tint)))],
      summary: {
         drawnMean: mean("drawn"),
         drawnReduced: frames[0].drawn,
         brightest: Math.max(...moving.map((fr) => fr.brightest)),
         tintShare: mean("tintShare"),
         labelsMax: Math.max(
            ...frames.map((fr) => fr.dom.labels.filter((l) => !l.odd).length),
         ),
         packetsMax: Math.max(...frames.map((fr) => fr.dom.packets.length)),
         animatedNodes: motion.animatedNodes,
         extentTop: motion.top,
         extentWidth: motion.width,
         extentHeight: motion.height,
      },
      frames: frames.map((fr) => ({
         at: fr.at,
         drawn: fr.drawn,
         brightest: fr.brightest,
         tintShare: fr.tintShare,
         labels: fr.dom.labels.length,
         packets: fr.dom.packets.length,
      })),
   };
};

const sheet = async (out, rows, file) => {
   const tiles = [];
   const cols = ["reduced", ...FRACTIONS.map((f) => Math.round(f * 100))];
   const meta = await sharp(
      path.join(out, `cover-${fileId(rows[0])}-0.png`),
   ).metadata();
   const w = Math.round(meta.width / 2),
      h = Math.round(meta.height / 2),
      gap = 6;
   for (const [r, id] of rows.entries())
      for (const [c, col] of cols.entries())
         tiles.push({
            input: await sharp(path.join(out, `cover-${fileId(id)}-${col}.png`))
               .resize(w, h)
               .toBuffer(),
            left: gap + c * (w + gap),
            top: gap + r * (h + gap),
         });
   await sharp({
      create: {
         width: gap + cols.length * (w + gap),
         height: gap + rows.length * (h + gap),
         channels: 3,
         background: "#0d121c",
      },
   })
      .composite(tiles)
      .png()
      .toFile(path.join(out, file));
};

(async () => {
   const [out, mode, arg, refsArg, tintArg] = process.argv.slice(2);
   if (!out || !mode)
      throw new Error(
         "usage: node covers.cjs <out> determinism|ranges|check ...",
      );
   fs.mkdirSync(out, { recursive: true });
   const browser = await chromium.launch();
   try {
      if (mode === "determinism") {
         const id = arg;
         const shots = [];
         for (let i = 0; i < 2; i++) {
            const { context, page } = await openLab(
               browser,
               id,
               REFERENCE_TINT,
            );
            const start = await startAtZero(page);
            await seek(page, start, 2400);
            shots.push(await page.locator("#slot").screenshot());
            await context.close();
         }
         const [a, b] = await Promise.all(
            shots.map((s) => sharp(s).raw().toBuffer()),
         );
         let diff = 0;
         for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
         fs.writeFileSync(path.join(out, "determinism-a.png"), shots[0]);
         fs.writeFileSync(path.join(out, "determinism-b.png"), shots[1]);
         console.log(
            `cover ${id} at 2.4 s twice: ${diff} of ${a.length} channel values differ`,
         );
         process.exitCode = diff ? 1 : 0;
      } else if (mode === "ranges") {
         const results = [];
         for (const k of KIT) {
            if (!k.id) continue;
            const r = await run(browser, k.id, REFERENCE_TINT, out, {
               save: true,
            });
            console.log(
               `${r.name}: faults ${r.faults.length}, errors ${r.errors.length}`,
               r.summary,
            );
            results.push(r);
         }
         const keys = Object.keys(results[0].summary);
         const ranges = Object.fromEntries(
            keys.map((k) => [
               k,
               [
                  Math.min(...results.map((r) => r.summary[k])),
                  Math.max(...results.map((r) => r.summary[k])),
               ],
            ]),
         );
         const { writeJson } = await import(
            require("url").pathToFileURL(
               path.join(REPO, "scripts/lib/write-json.js"),
            ).href
         );
         await writeJson(RANGES_PATH, {
            about: "The range the 21 kit covers span on each measure, at the Reduced still and every 10 % of the loop, card width 360 px, tint amber. Generated by tools/review/covers.cjs ranges; a new cover must stay inside every range (STYLE-SPEC K-15).",
            tint: REFERENCE_TINT,
            ranges,
            covers: results.map(({ id, name, summary, faults }) => ({
               id,
               name,
               summary,
               faults,
            })),
         });
         console.log("ranges", ranges);
      } else if (mode === "check") {
         const id = arg;
         const tint = tintArg || tintOf(id);
         const { ranges } = JSON.parse(fs.readFileSync(RANGES_PATH, "utf8"));
         const r = await run(browser, id, tint, out);
         const outside = Object.entries(ranges)
            .filter(
               ([k, [lo, hi]]) =>
                  r.summary[k] < lo - 1e-9 || r.summary[k] > hi + 1e-9,
            )
            .map(
               ([k, [lo, hi]]) =>
                  `${k} ${r.summary[k].toFixed(3)} outside ${lo.toFixed(3)}–${hi.toFixed(3)}`,
            );
         const refs = (refsArg || "").split(",").filter(Boolean);
         for (const ref of refs) await run(browser, ref, tint, out);
         await sheet(out, [id, ...refs], `sheet-${fileId(id)}.png`);
         const ok = !outside.length && !r.faults.length && !r.errors.length;
         console.log(
            JSON.stringify(
               {
                  cover: r.name,
                  ok,
                  outside,
                  faults: r.faults,
                  errors: r.errors,
                  summary: r.summary,
               },
               null,
               1,
            ),
         );
         console.log(`sheet: ${path.join(out, `sheet-${fileId(id)}.png`)}`);
         process.exitCode = ok ? 0 : 1;
      } else throw new Error(`unknown mode ${mode}`);
   } finally {
      await browser.close();
   }
})();
