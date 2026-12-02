/* The lantern scene's set, painted in code on the sprite's own pixel grid.

   One art pixel = ART CSS pixels, the mascot sprite's scale. The set and
   the figure share that grid. At ART = 1 the figure (117 px standing, 100
   seated) is at human scale against the architecture: arch openings about
   twice its standing height, stones and the bench sized to match (review
   round 2, round 77).

   The space: a covered stone arcade at night. A pier carries a lantern on a
   scrolled bracket, with a bench below, where the figure sits with its mug
   (round 79). Every pier carries a lantern on each face, so each arch has
   one on both sides (round 76); the night still frames the group. Rain falls
   only beyond the arches. Depth is drawn, not implied:
   - piers are pilasters (plinth, impost block, lit and shadowed edges);
   - each arch shows its thickness: the inner face on the side away from the
     viewer, a soffit band under the curve, radial voussoir joints;
   - the floor is in perspective: rows widen toward the viewer and joints
     converge on the vanishing point.

   Pure and deterministic: the same size always paints the same picture. */

import {
   drawLanternBody,
   IRON,
   LANTERN_OY,
} from "@components/lantern/lanternArt";
import sheets from "@assets/mascot/sheets.json";
import { BENCH_ART } from "./benchArt";

export const ART = 1;

// The seated figure's frame (tools/facet/mugseat_build.py): where it goes
// from the lantern's pier and the floor line, and its mug's rim.
const SEATED = sheets.loops.mugseat;

const OPEN_R = 60; // arch opening radius (opening width 120)
const PIER_W = 56;
const BAY = OPEN_R * 2 + PIER_W; // opening centre to opening centre

export interface Layout {
   w: number;
   h: number;
   floor: number; // the wall's base line: the floor starts here
   feet: number; // the floor line's front: the arcade's focus sits above it
   spring: number; // the arches spring from this row
   fx: number; // the opening left of the lantern's pier
   pier: number; // centre of the lantern's pier
   vp: { x: number; y: number }; // vanishing point
   figure: { x: number; y: number }; // the seated figure's frame, top-left
   lantern: { x: number; y: number }; // centre of the glass: the figure's lantern
   lanterns: Lamp[]; // every lantern on the stage, the figure's first
   /** The bare piers: none hold banners or statues since the architecture
       (round 5), so this stays empty. */
   bare: number[];
   bench: { x0: number; x1: number; top: number; seat: number; feet: number };
   mug: { x: number; y: number }; // the left of the rim of the mug in its hands
}

/** One lantern: its glass centre, the pier it hangs from, and the face it
    hangs on (-1 the pier's left face, 1 its right). */
export interface Lamp {
   x: number;
   y: number;
   pier: number;
   side: -1 | 1;
}

const LAMP_OUT = PIER_W / 2 + 11; // glass centre from its pier's centre

/* The bench (round 77): a wrought-iron bench with heart scrolls, the rest
   bench of Hollow Knight's City of Tears as an easter egg Tristan asked for.
   Generated from his reference and built into benchArt.ts by
   tools/facet/bench_build.py; it keeps its own iron colours in the pool. */

export const layoutFor = (w: number, h: number): Layout => {
   const floor = h - Math.max(40, Math.round(h * 0.2));
   const feet = floor + 14;
   const spring = floor - Math.round(floor * 0.62);
   const cx = Math.round(w / 2);
   const fx = cx - 50;
   const pier = fx + BAY / 2;
   const benchFeet = floor + 9;
   const benchTop = benchFeet - (BENCH_ART.h - 1);
   // The bench stands in its alcove (architecture, round 5): the arch left
   // of the lantern's pier, walled up at the back to hold it.
   const alcove = fx;
   const bench = {
      x0: alcove - Math.floor(BENCH_ART.w / 2),
      x1: alcove - Math.floor(BENCH_ART.w / 2) + BENCH_ART.w - 1,
      top: benchTop,
      seat: benchTop + BENCH_ART.seat,
      feet: benchFeet,
   };
   const figure = {
      x: alcove + SEATED.place.x,
      y: floor + SEATED.place.y,
   };
   const ly = feet - 124;
   const lanterns: Lamp[] = [{ x: pier - LAMP_OUT, y: ly, pier, side: -1 }];
   // No statues or banners on the bare piers since the architecture
   // (round 5): the bare piers stay bare.
   const bare: number[] = [];
   for (let k = Math.floor(-pier / BAY) - 1; k * BAY + pier < w + BAY; k++) {
      const p = pier + k * BAY;
      // a pair of lanterns on every other pier (the figure's among them)
      if (k % 2 !== 0) continue;
      for (const side of [-1, 1] as const) {
         if (k === 0 && side === -1) continue;
         const x = p + side * LAMP_OUT;
         if (x > -12 && x < w + 12) lanterns.push({ x, y: ly, pier: p, side });
      }
   }
   return {
      w,
      h,
      floor,
      feet,
      spring,
      fx,
      pier,
      vp: { x: cx, y: feet - 70 },
      figure,
      lantern: { x: lanterns[0].x, y: ly },
      lanterns,
      bare,
      bench,
      mug: {
         x: figure.x + SEATED.mug.x - 2,
         y: figure.y + SEATED.mug.y,
      },
   };
};

import { bayer, C, hex, noise, relight } from "@components/world/stone";

export { bayer, noise };

export interface SceneSet {
   layout: Layout;
   base: Uint8ClampedArray; // RGBA, unlit
   lightable: Uint8Array; // 1 where lantern light falls
   opening: Uint8Array; // 1 where rain falls
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/* The set and its light are painted in slices of rows (yields), so building
   the footer never holds the main thread for one long task (round 3: it was
   350-450 ms at 150 % scaling). The plain functions run them to the end. */
const drain = <T>(g: Generator<void, T, void>): T => {
   for (;;) {
      const r = g.next();
      if (r.done) return r.value;
   }
};
const ROWS = 16;

export const paintSet = (w: number, h: number): SceneSet =>
   drain(paintSetSteps(w, h));

export function* paintSetSteps(
   w: number,
   h: number,
): Generator<void, SceneSet, void> {
   const layout = layoutFor(w, h);
   const { floor, spring, fx, vp } = layout;
   const base = new Uint8ClampedArray(w * h * 4);
   const lightable = new Uint8Array(w * h);
   const opening = new Uint8Array(w * h);
   const put = (x: number, y: number, c: string, lit = 1) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const [r, g, b] = hex(c);
      const i = (y * w + x) * 4;
      base[i] = r;
      base[i + 1] = g;
      base[i + 2] = b;
      base[i + 3] = 255;
      lightable[y * w + x] = lit;
   };

   const sill = floor - 8; // openings stop at the wall's plinth
   const openingOf = (x: number) => fx + Math.round((x - fx) / BAY) * BAY;
   const archDist = (x: number, y: number, oc: number) =>
      Math.hypot(x - oc, spring - y);
   const inOpening = (x: number, y: number) => {
      if (y >= sill) return false;
      const oc = openingOf(x);
      if (Math.abs(x - oc) >= OPEN_R) return false;
      return y >= spring || archDist(x, y, oc) < OPEN_R;
   };

   // Floor rows widen toward the viewer.
   const rowEdges = new Set<number>();
   for (let y = floor, s = 3; y < h; y += s, s += 2) rowEdges.add(y);

   for (let y = 0; y < h; y++) {
      if (y % ROWS === 0) yield;
      for (let x = 0; x < w; x++) {
         const oc = openingOf(x);
         const dx = x - oc; // from the opening centre
         const pierX = Math.abs(Math.abs(dx) - BAY / 2); // from the pier centre
         if (y >= floor) {
            // Floor in perspective: u is the column on the wall's base line.
            const u = ((x - vp.x) * (floor - vp.y)) / (y - vp.y);
            const u1 = ((x + 1 - vp.x) * (floor - vp.y)) / (y - vp.y);
            const jointX = Math.floor(u / 24) !== Math.floor(u1 / 24);
            let c: string = C.slab[mod(Math.floor(u / 24) + y, 2)];
            if (rowEdges.has(y)) c = C.slabEdge;
            if (jointX) c = C.slabJoint;
            // wet: the night in each opening reflects straight below it
            if (
               !jointX &&
               oc !== fx &&
               Math.abs(dx) < OPEN_R - 6 &&
               noise(x, y, 3) < 0.2 * (1 - (y - floor) / (h - floor))
            )
               c = C.wetSky;
            put(x, y, c);
         } else if (inOpening(x, y) && oc === fx) {
            // The bench's alcove: the arch walled up a stone's depth back,
            // in shadow, its soffit and both reveals showing.
            const course = Math.floor(y / 8);
            const off = (course % 2) * 8;
            let c: string = C.reveal;
            if (y % 8 === 7 || mod(x + off, 16) === 15) c = C.soffit;
            if (Math.abs(dx) > OPEN_R - 5) c = dx < 0 ? C.pierLit : C.reveal;
            if (y < spring && archDist(x, y, oc) > OPEN_R - 5) c = C.soffit;
            if (y >= sill - 3) c = y === sill - 3 ? C.blockTop : C.plinth;
            put(x, y, c);
         } else if (inOpening(x, y)) {
            // Beyond: night sky bands and a low balustrade. The arch's own
            // thickness shows as a reveal on the far side and a soffit band.
            const t = y / floor;
            const band = t + (bayer(x, y) - 0.5) * 0.12;
            let c: string =
               band < 0.4 ? C.sky[0] : band < 0.7 ? C.sky[1] : C.sky[2];
            let lit = 0;
            const balTop = sill - 26;
            if (y >= balTop) {
               lit = 1;
               if (y < balTop + 2) c = C.railTop;
               else if (mod(dx, 9) < 3 || y >= sill - 4) c = C.balustrade;
            }
            const rw = Math.min(9, 2 + Math.round(Math.abs(oc - vp.x) * 0.04));
            const farSide =
               oc < vp.x
                  ? dx < -OPEN_R + rw
                  : oc > vp.x
                    ? dx > OPEN_R - rw
                    : false;
            if (farSide) {
               c = C.reveal;
               lit = 1;
            }
            if (y < spring && archDist(x, y, oc) > OPEN_R - 5) {
               c = C.soffit;
               lit = 1;
            }
            put(x, y, c, lit);
            opening[y * w + x] = y < balTop && !farSide ? 1 : 0;
         } else {
            // Wall: ashlar 16 x 8, staggered, quiet tonal noise.
            const course = Math.floor(y / 8);
            const off = (course % 2) * 8;
            const jy = y % 8 === 7;
            const jx = mod(x + off, 16) === 15;
            let c: string =
               C.stone[
                  Math.floor(
                     noise(
                        Math.floor((x + off) / 16) * 31 + course * 17,
                        0,
                        1,
                     ) * 3,
                  )
               ];
            if (jy || jx) c = C.joint;
            // Voussoirs: a ring around each arch with radial joints.
            const ad = archDist(x, y, oc);
            if (y < spring && ad < OPEN_R + 9 && Math.abs(dx) < OPEN_R + 9) {
               const seg = (Math.atan2(spring - y, dx) / Math.PI) * 11;
               c =
                  seg - Math.floor(seg) < 0.12 || ad > OPEN_R + 8
                     ? C.ringJoint
                     : C.ring[Math.floor(seg) % 2];
            }
            // Piers: pilasters with a lit left edge and a shadowed right edge.
            if (pierX <= PIER_W / 2 && y >= spring) {
               const fromLeft = dx > 0 ? dx - OPEN_R : dx + BAY - OPEN_R;
               if (fromLeft >= 0 && fromLeft < 2) c = C.pierLit;
               if (fromLeft >= PIER_W - 3) c = C.pierShade;
            }
            // Impost blocks where the arches spring.
            if (pierX <= PIER_W / 2 + 4 && y >= spring - 6 && y < spring)
               c =
                  y === spring - 6
                     ? C.blockTop
                     : y === spring - 1
                       ? C.blockUnder
                       : C.block;
            // The wall's plinth, and each pier's base block standing proud of it.
            if (y >= floor - 8) c = y === floor - 8 ? C.blockTop : C.plinth;
            if (pierX <= PIER_W / 2 + 3 && y >= floor - 12)
               c = y === floor - 12 ? C.blockTop : C.block;
            put(x, y, c);
         }
      }
   }

   // Bench in its alcove; the mug is in the figure's hands. Its shadow
   // falls on the slabs under it.
   const { bench } = layout;
   for (let y = floor + 1; y < Math.min(h, bench.feet + 3); y++)
      for (let x = bench.x0 + 6; x <= bench.x1 - 6; x++) {
         const i = (y * w + x) * 4;
         if (!base[i + 3]) continue;
         base[i] = Math.round(base[i] * 0.62);
         base[i + 1] = Math.round(base[i + 1] * 0.62);
         base[i + 2] = Math.round(base[i + 2] * 0.62);
      }
   BENCH_ART.rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
         const k = row.charCodeAt(rx) - 97; // "a" is palette 0, "." is clear
         if (k >= 0)
            put(bench.x0 + rx, bench.top + ry, BENCH_ART.palette[k], 0);
      }
   });

   return { layout, base, lightable, opening };
}

/* The light is the spell's prism (D-28, round 21), as the hero's pool: cyan
   at the heart, violet through the middle, peach at the rim. Each is the
   light's own glass colour (lanternArt.ts), as 0 to 1 per channel. */
type Tint = readonly [number, number, number];
const tint = (hex: string): Tint => [
   parseInt(hex.slice(1, 3), 16) / 255,
   parseInt(hex.slice(3, 5), 16) / 255,
   parseInt(hex.slice(5, 7), 16) / 255,
];
const CYAN = tint("#04c6f3");
const VIOLET = tint("#ac67f4");
const PEACH = tint("#fcb28e");

/* relight lives with the stone (stone.ts): the page's world lights its
   lanterns' pools with the same rule. */
export { relight };

const LEVELS = [0.74, 0.5, 0.3, 0.14]; // from the heart of the pool outward
const LEVEL_LIGHT: readonly Tint[] = [CYAN, VIOLET, VIOLET, PEACH];
export const NIGHT = LEVELS.length;
const POOL_DROP = 52; // the pool's centre sits this far below the glass

/** Light level by distance: 0 = the heart of the pool ... NIGHT = unlit.
    Dithered edges. The pool hangs below the lantern (its cap shades the wall
    above), so it reaches the floor and never rings the figure's head. */
export const levelAt = (
   x: number,
   y: number,
   lx: number,
   ly: number,
   radius: number,
) => {
   if (radius <= 0) return NIGHT;
   const dx = x - lx;
   const below = y - (ly + POOL_DROP);
   const dy = below < 0 ? below * (y < ly - 8 ? 2.4 : 1.0) : below * 0.55;
   const v = Math.sqrt(dx * dx + dy * dy) / radius + (bayer(x, y) - 0.5) * 0.18;
   return v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : v < 1.05 ? 3 : NIGHT;
};

/** The brightest level any lantern gives at (x, y). */
export const levelOfAll = (
   x: number,
   y: number,
   lamps: readonly Lamp[],
   radius: number,
) => {
   let best = NIGHT;
   for (const l of lamps) {
      if (Math.abs(x - l.x) > radius * 1.2) continue;
      const v = levelAt(x, y, l.x, l.y, radius);
      if (v < best) best = v;
   }
   return best;
};

/* Away from the lantern the arcade sinks into the night, in dithered steps.
   On a wide stage this frames about three bays around the figure, the way
   the phone does, without zooming out to a row of identical arches (review
   round 2). */
const AMBIENT = [1, 0.86, 0.72, 0.6, 0.5, 0.41, 0.34, 0.28, 0.23, 0.19];
const AMBIENT_FROM = 190; // art pixels from the focus before the dark sets in
const AMBIENT_STEP = 34;

/** How much of its own colour a pixel keeps, by its distance from the focus:
    an elliptical vignette around the figure and the lantern, in fine dithered steps. */
export const ambientAt = (layout: Layout, x: number, y: number) => {
   const dx = x - (layout.fx + 40);
   const dy = (y - (layout.feet - 70)) * 1.4;
   const d = Math.sqrt(dx * dx + dy * dy) - AMBIENT_FROM;
   if (d <= 0) return 1;
   const step = d / AMBIENT_STEP + (bayer(x, y) - 0.5);
   return AMBIENT[
      Math.max(0, Math.min(AMBIENT.length - 1, Math.floor(step) + 1))
   ];
};

/** The set with the lantern's pool at `radius`, into `out` (RGBA, same size). */
export const composeLit = (
   set: SceneSet,
   radius: number,
   out: Uint8ClampedArray,
) => drain(composeLitSteps(set, radius, out));

export function* composeLitSteps(
   set: SceneSet,
   radius: number,
   out: Uint8ClampedArray,
): Generator<void, void, void> {
   const { base, lightable, layout } = set;
   const { w, h, lanterns } = layout;
   for (let y = 0; y < h; y++) {
      if (y % ROWS === 0) yield;
      for (let x = 0; x < w; x++) {
         const p = y * w + x;
         const i = p * 4;
         const lvl = lightable[p] ? levelOfAll(x, y, lanterns, radius) : NIGHT;
         // The far pools sink into the night with the arcade around them.
         const k = ambientAt(layout, x, y);
         if (lvl === NIGHT) {
            out[i] = base[i] * k;
            out[i + 1] = base[i + 1] * k;
            out[i + 2] = base[i + 2] * k;
         } else {
            const [r, g, b] = relight(
               base[i],
               base[i + 1],
               base[i + 2],
               LEVELS[lvl],
               LEVEL_LIGHT[lvl],
            );
            out[i] = r * k;
            out[i + 1] = g * k;
            out[i + 2] = b * k;
         }
         out[i + 3] = 255;
      }
   }
   // Wet floor: where a pool is strong, its lantern glints back as broken
   // cyan dashes, densest straight below it.
   for (let y = layout.floor + 2; y < h; y++) {
      if (y % ROWS === 0) yield;
      if ((y - layout.floor) % 3 !== 1) continue;
      for (let x = 0; x < w; x++) {
         let near = -1;
         for (const l of lanterns) {
            if (Math.abs(x - l.x) > radius * 1.2) continue;
            if (levelAt(x, y, l.x, l.y, radius) > 1) continue;
            near = Math.max(
               near,
               1 - Math.min(1, Math.abs(x - l.x) / (radius * 0.5)),
            );
         }
         if (near < 0 || noise(x, y, 5) > 0.12 + 0.5 * near) continue;
         const i = (y * w + x) * 4;
         const k = ambientAt(layout, x, y);
         out[i] = 22 * k;
         out[i + 1] = 132 * k;
         out[i + 2] = 164 * k;
      }
   }
}

/* ---- the lantern: shared art (src/components/lantern/lanternArt.ts) ---- */

/** Every lantern, its chain and its scrolled bracket, drawn last so no light
    level touches them. A lantern on a pier's right face is the left one
    mirrored about the pier. `dim` dims the figure's lantern only. */
export const drawLantern = (
   put: (x: number, y: number, c: string) => void,
   layout: Layout,
   dim: boolean,
) => {
   layout.lanterns.forEach((lamp, i) => drawLamp(put, lamp, i === 0 && dim));
};

const drawLamp = (
   paint: (x: number, y: number, c: string) => void,
   lamp: Lamp,
   dim: boolean,
) => {
   const { pier, side } = lamp;
   // Drawn as the left-face lantern, mirrored for the right face.
   const put = (x: number, y: number, c: string) =>
      paint(side === -1 ? x : 2 * pier - x, y, c);
   const lantern = { x: pier - LAMP_OUT, y: lamp.y };
   const top = lantern.y - LANTERN_OY;
   // The prism glass, as the hero's lantern; a flicker dims it to violet.
   drawLanternBody(
      put,
      lantern.x,
      lantern.y,
      dim ? "dim" : "lit",
      0,
      dim ? "violet" : "prism",
   );
   // Chain: alternating links from the bracket's arm down to the finial.
   const arm = top - 6;
   for (let y = arm + 2; y < top; y++)
      put(lantern.x, y, y % 2 ? IRON.mid : IRON.dark);
   // Bracket: an iron arm from a wall plate on the pier, a scroll beneath it.
   const face = pier - PIER_W / 2;
   for (let x = lantern.x - 2; x <= face + 1; x++) {
      put(x, arm - 1, IRON.edge);
      put(x, arm, IRON.mid);
      put(x, arm + 1, IRON.dark);
   }
   put(lantern.x - 3, arm - 1, IRON.mid);
   put(lantern.x - 3, arm, IRON.dark);
   const r = 6;
   for (let a = 0; a <= 90; a += 6) {
      const rad = (a * Math.PI) / 180;
      const sx = Math.round(face - r + r * Math.cos(rad));
      const sy = Math.round(arm + 2 + r * Math.sin(rad));
      put(sx, sy, IRON.mid);
      put(sx, sy + 1, IRON.dark);
   }
   for (let y = arm - 3; y <= arm + 10; y++) {
      put(face, y, IRON.dark);
      put(face + 1, y, y === arm - 3 ? IRON.edge : IRON.mid);
   }
};
