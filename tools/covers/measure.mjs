#!/usr/bin/env node
/*
 * Measures upstream's cover kit (portfolio-react 83b9cab) and its 21 kit
 * scenes, and writes every constant the cover standard uses to
 * scripts/lib/kit-constants.json. STYLE-SPEC §9, the cover tests
 * and the cover lab all read that file, so they share one set of numbers.
 *
 * Static: it reads the source, never runs it. Rerun after the kit changes:
 *   node tools/covers/measure.mjs
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeJson } from "../../scripts/lib/write-json.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const COVERS = join(ROOT, "src/pages/projects/covers");
const OUT = join(ROOT, "scripts/lib/kit-constants.json");
const rel = (p) => relative(ROOT, p).replaceAll("\\", "/");
const read = (p) => readFileSync(p, "utf8");

/* ---------- the kit's own tokens ---------- */

const tokensSrc = read(join(COVERS, "kit/sceneTokens.ts"));
const primitivesSrc = read(join(COVERS, "kit/primitives.tsx"));
const theme = read(join(ROOT, "src/constants/theme.ts"));

const constOf = (src, name) => {
   const m = src.match(new RegExp(`(?:export )?const ${name} = ([^;]+);`));
   if (!m) throw new Error(`missing const ${name}`);
   return m[1].trim().replace(/^"|"$/g, "");
};
const num = (src, name) => Number(constOf(src, name));
const block = (src, name) => {
   const m = src.match(
      new RegExp(`const ${name}[^=]*= \\{([\\s\\S]*?)\\n\\};`),
   );
   if (!m) throw new Error(`missing block ${name}`);
   return m[1];
};
const field = (src, key) => {
   const m = src.match(new RegExp(`\\b${key}: ([^,\\n]+)`));
   return m ? m[1].trim().replace(/^"|"$/g, "") : null;
};

const whites = Object.fromEntries(
   [
      ...tokensSrc.matchAll(
         /export const (W\d\d) = "rgba\(255,255,255,([\d.]+)\)"/g,
      ),
   ].map(([, name, alpha]) => [name, Number(alpha)]),
);
const textures = Object.fromEntries(
   ["DOTS", "GRID", "RAILS", "COLUMNS"].map((name) => {
      const b = block(tokensSrc, name);
      return [name, { backgroundSize: field(b, "backgroundSize") }];
   }),
);
const labelBlock = block(tokensSrc, "label");
const defaultOf = (component, prop) => {
   const m = primitivesSrc.match(
      new RegExp(`export const ${component}[\\s\\S]*?\\b${prop} = ([^,\\n]+),`),
   );
   return m ? m[1].trim().replace(/^"|"$/g, "") : null;
};

const tokens = {
   stage: {
      width: num(tokensSrc, "STAGE_W"),
      height: num(tokensSrc, "STAGE_H"),
   },
   /* stated in the kit's header comment */
   composition: { x: [26, 294], y: [16, 170], fadeStartsAt: 0.72 },
   ground: {
      gradient: "linear-gradient(160deg, #0e1a24 0%, BG_PRIMARY 60%)",
      ink: constOf(theme, "BG_PRIMARY"),
      panelSolid: constOf(tokensSrc, "PANEL_SOLID"),
   },
   whites,
   hairline: 0.045,
   textures,
   wash: { alphaSuffix: "1f", fadeTo: "transparent 60%" },
   label: {
      fontFamily: constOf(theme, "MONO_FONT"),
      fontSize: Number(field(labelBlock, "fontSize")),
      fontWeight: Number(field(labelBlock, "fontWeight")),
      letterSpacing: Number(field(labelBlock, "letterSpacing")),
      lineHeight: Number(field(labelBlock, "lineHeight")),
      textTransform: field(labelBlock, "textTransform"),
      defaultColor: defaultOf("Label", "color"),
   },
   panel: {
      rx: Number(defaultOf("Panel", "rx")),
      fill: defaultOf("Panel", "fill"),
      stroke: defaultOf("Panel", "stroke"),
   },
   packet: { size: Number(defaultOf("Packet", "size")) },
   pip: { size: Number(defaultOf("Pip", "size")) },
   motion: {
      fade: num(tokensSrc, "FADE"),
      routeSamplesPerLeg: num(tokensSrc, "SAMPLES"),
      arcLengthTable: num(tokensSrc, "TABLE"),
      cometLength: 0.1,
      ease: "easeInOut per segment; packets linear on sampled stops",
      driver:
         "sceneDriver (src/utils/sceneClock.ts): a shared 60 Hz clock above 85 Hz",
   },
   status: { pass: constOf(theme, "GREEN"), deny: constOf(theme, "AMBER") },
};

/* ---------- the 21 kit scenes ---------- */

const walk = (dir) =>
   readdirSync(dir).flatMap((name) => {
      const p = join(dir, name);
      return statSync(p).isDirectory() ? walk(p) : [p];
   });
const KIT_SCENES = walk(COVERS)
   .filter((p) => /\.tsx$/.test(p) && !p.includes(`${join("covers", "kit")}`))
   .filter((p) => /from "\.{1,2}\/kit\/primitives"/.test(read(p)))
   .sort();

const tagBlocks = (src, tag) =>
   [
      ...src.matchAll(
         new RegExp(`<${tag}\\b([\\s\\S]*?)(/>|>([\\s\\S]*?)</${tag}>)`, "g"),
      ),
   ].map((m) => ({ attrs: m[1], children: (m[3] ?? "").trim() }));
const attr = (attrs, name) => {
   const m = attrs.match(
      new RegExp(`\\b${name}=(?:\\{([^}]*(?:\\}[^\\s/>]*)?)\\}|"([^"]*)")`),
   );
   return m ? (m[1] ?? m[2]).trim() : null;
};
const numbers = (values) => values.map(Number).filter(Number.isFinite);

const scenes = KIT_SCENES.map((p) => {
   const src = read(p);
   const clocks = numbers([
      ...[...src.matchAll(/clock\(([\d.]+)\)/g)].map((m) => m[1]),
      ...[...src.matchAll(/\bCYCLE = ([\d.]+)/g)].map((m) => m[1]),
   ]);
   const labels = tagBlocks(src, "Label").map(({ attrs, children }) => ({
      text: children,
      color: attr(attrs, "color") ?? "W55",
   }));
   const packets = tagBlocks(src, "Packet").map(({ attrs }) =>
      Number(attr(attrs, "size") ?? tokens.packet.size),
   );
   const pips = tagBlocks(src, "Pip").map(({ attrs }) =>
      Number(attr(attrs, "size") ?? tokens.pip.size),
   );
   const traceWidths = numbers(
      tagBlocks(src, "Trace").map(({ attrs }) => attr(attrs, "width")),
   );
   const panelRx = numbers(
      tagBlocks(src, "Panel").map(
         ({ attrs }) => attr(attrs, "rx") ?? tokens.panel.rx,
      ),
   );
   const focus = src.match(/focus="([\d.]+)% ([\d.]+)%"/);
   return {
      file: rel(p),
      clocks: [...new Set(clocks)],
      texture: src.match(/texture=\{(\w+)\}/)?.[1] ?? null,
      focus: focus ? [Number(focus[1]), Number(focus[2])] : null,
      labels,
      packets,
      pips,
      traces: tagBlocks(src, "Trace").length,
      traceWidths,
      panelRx,
      tintAlphas: [
         ...new Set(
            [...src.matchAll(/\$\{tint\}([0-9a-f]{2})/g)].map((m) => m[1]),
         ),
      ].sort(),
      whites: [
         ...new Set([...src.matchAll(/\b(W\d\d)\b/g)].map((m) => m[1])),
      ].sort(),
      hold: src.match(/\bHOLD = ([\d.]+)/)?.[1] ?? null,
      gone: src.match(/\bGONE = ([\d.]+)/)?.[1] ?? null,
      imports: [
         ...new Set([...src.matchAll(/from "([^"]+)"/g)].map((m) => m[1])),
      ].sort(),
   };
});

/* ---------- what the standard allows ---------- */

const all = (pick) => scenes.flatMap(pick);
const range = (values) =>
   values.length ? [Math.min(...values), Math.max(...values)] : null;
const uniq = (values) =>
   [...new Set(values)].sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));
const labelTexts = all((s) => s.labels.map((l) => l.text)).filter((t) =>
   /^[A-Z0-9_ ./:#+-]+$/.test(t),
);

const allowed = {
   clocks: uniq(all((s) => s.clocks)),
   textures: uniq(all((s) => (s.texture ? [s.texture] : []))),
   focusX: range(all((s) => (s.focus ? [s.focus[0]] : []))),
   focusY: range(all((s) => (s.focus ? [s.focus[1]] : []))),
   labelsPerScene: range(scenes.map((s) => s.labels.length)),
   labelChars: range(labelTexts.map((t) => t.length)),
   labelColors: uniq(all((s) => s.labels.map((l) => l.color))),
   packetsPerScene: range(scenes.map((s) => s.packets.length)),
   packetSizes: uniq(all((s) => s.packets)),
   pipSizes: uniq(all((s) => s.pips)),
   traceWidths: range(all((s) => s.traceWidths)),
   panelRx: range(all((s) => s.panelRx)),
   tintAlphas: uniq(all((s) => s.tintAlphas)),
   whites: uniq(all((s) => s.whites)),
   hold: uniq(all((s) => (s.hold ? [Number(s.hold)] : []))),
   gone: uniq(all((s) => (s.gone ? [Number(s.gone)] : []))),
   imports: uniq(
      all((s) => s.imports).map((i) => i.replace(/^\.\.\/kit\//, "./kit/")),
   ),
};

/* ---------- the reference set (K-16) ----------
   Upstream's cover files as kept here: everything under covers/ except the
   kit, Tristan's scenes, the registry and the slot. The test checks each
   file still hashes the same, so the reference stays untouched. */
const sha = (p) =>
   createHash("sha256").update(read(p).replace(/\r\n/g, "\n")).digest("hex");
const reference = Object.fromEntries(
   walk(COVERS)
      .map((p) => rel(p))
      .filter((p) => !/\/covers\/(kit|scenes|reference)\//.test(p))
      .filter((p) => !/\/(coverRegistry\.ts|ProjectCover\.tsx)$/.test(p))
      .sort()
      .map((p) => [p, sha(join(ROOT, p))]),
);

await writeJson(OUT, {
   about: "Measured from upstream's cover kit and its 21 kit scenes (portfolio-react 83b9cab). Generated by tools/covers/measure.mjs; do not edit by hand. STYLE-SPEC §9 cites these values.",
   tokens,
   allowed,
   scenes,
   reference,
});
console.log(`${scenes.length} kit scenes measured -> ${rel(OUT)}`);
console.log(JSON.stringify(allowed, null, 1));
