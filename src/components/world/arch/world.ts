/* The world behind the page, rebuilt (architecture spec, round 5): the far
   city of many roofs, and in the midground the two framing towers down the
   page's sides (their crowns in the first screen, storeys down the page,
   buttress feet and rusticated bases at the foot). The centre is left open
   onto the far city; the sections themselves are built on the page layer
   (sections.ts). Painters as generators (paint.worker.ts runs them). */

import type { Canvas, Painting } from "../paintWorld";
import {
   FAR,
   FOG,
   MID,
   bracket,
   clamp,
   lancet,
   fog,
   hang,
   light,
   px,
   relieving,
   rustic,
   ashlar,
   set,
   sky,
   stringcourse,
   buttress,
   type Lamp,
   type Px,
   type RGB,
} from "./kit";
import { farViaduct, needle, skyline } from "./crowns";
import { hex } from "../stone";

const asCanvas = (p: Px): Canvas => ({ w: p.w, h: p.h, data: p.data });
const hx = (h: string): RGB => hex(h) as unknown as RGB;
const SLATE = [
   hx("#121826"),
   hx("#171e2d"),
   hx("#1d2639"),
   hx("#0d121c"),
] as const;
const IRON_CREST = hx("#2d3047");

/** Slate: courses every 4 rows, the lit side a step lighter, a rim on the
    lit edge. */
const slate = (x: number, y: number, cx: number, edge: boolean): RGB =>
   edge ? SLATE[2] : y % 4 === 0 ? SLATE[3] : x < cx ? SLATE[1] : SLATE[0];

/** A roof of half-width f(s) (s 0 at the top, 1 at the eaves) in slate. */
const roof = (
   p: Px,
   cx: number,
   eaves: number,
   H: number,
   f: (s: number) => number,
) => {
   for (let y = eaves - H; y <= eaves; y++) {
      const hw = f((y - (eaves - H)) / H);
      if (hw < 0) continue;
      const a = Math.floor(cx - hw);
      const b = Math.ceil(cx + hw);
      for (let x = a; x <= b; x++) set(p, x, y, slate(x, y, cx, x === a));
   }
};

/** A stage of dressed stone x0..x0+w, y0..y1, lit on its left. */
const stage = (p: Px, x0: number, w: number, y0: number, y1: number) => {
   for (let y = y0; y < y1; y++)
      for (let x = x0; x < x0 + w; x++) {
         let c = ashlar(MID, x, y, 8, 12, 6);
         if (x === x0) c = MID.lit;
         else if (x >= x0 + w - 2) c = MID.shade;
         set(p, x, y, c);
      }
};

/** The left tower's crown: a belfry stage with two lit lancets under a
    bell-cast slate cap, ribbed, an iron finial with a ball. */
const belfryCrown = (
   p: Px,
   x0: number,
   tw: number,
   base: number,
   lamps: Lamp[],
) => {
   const sw = Math.round(tw * 0.68);
   const sx = Math.round(x0 + (tw - sw) / 2);
   const sh = Math.round(tw * 0.78);
   const cx = sx + sw / 2;
   stage(p, sx, sw, base - sh, base);
   for (let x = x0 - 2; x < x0 + tw + 2; x++) {
      set(p, x, base, MID.blockTop);
      set(p, x, base + 1, MID.blockUnder);
   }
   const a = Math.max(3, Math.round(tw / 30));
   const sill = base - Math.round(sh * 0.14);
   const spring = base - Math.round(sh * 0.62);
   for (const k of [-1, 1])
      relievingLancet(p, Math.round(cx + k * sw * 0.2), spring, sill, a);
   stringcourse(p, MID, sx - 3, sx + sw + 3, base - sh, true);
   const ch = Math.round(sw * 1.05);
   const capBase = base - sh - 1;
   roof(
      p,
      cx - 0.5,
      capBase,
      ch,
      (s) => (sw / 2 + 4) * Math.pow(s, 1.7) + (s > 0.9 ? 2 : 0),
   );
   for (const r of [-0.5, 0.45])
      for (let y = capBase - ch + 6; y < capBase; y++) {
         const s = (y - (capBase - ch)) / ch;
         set(
            p,
            Math.round(cx + r * (sw / 2 + 4) * Math.pow(s, 1.7)),
            y,
            SLATE[2],
         );
      }
   const top = capBase - ch;
   for (let y = top - 12; y < top; y++)
      set(p, Math.round(cx - 0.5), y, IRON_CREST);
   set(p, Math.round(cx - 1.5), top - 13, IRON_CREST);
   set(p, Math.round(cx - 0.5), top - 13, hx("#7a6650"));
   set(p, Math.round(cx + 0.5), top - 13, IRON_CREST);
   set(p, Math.round(cx - 0.5), top - 14, IRON_CREST);
   needle(p, sx + 1, base - sh, 14, MID.stone[0], MID.lit);
   needle(p, sx + sw - 2, base - sh, 14, MID.stone[0], MID.lit);
   void lamps;
};

/** The right tower's crown: a steep hipped slate roof with iron cresting,
    two wall dormers with lit lancets, corbelled corner turrets under
    conical caps. */
const chateauCrown = (p: Px, x0: number, tw: number, base: number) => {
   const cx = x0 + tw / 2;
   const rh = Math.round(tw * 0.85);
   for (let x = x0 - 2; x < x0 + tw + 2; x++) {
      set(p, x, base, MID.blockTop);
      set(p, x, base + 1, MID.blockUnder);
   }
   roof(
      p,
      cx - 0.5,
      base - 1,
      rh,
      (s) => (tw / 2) * (0.26 + 0.7 * s) + (s > 0.92 ? 2 : 0),
   );
   const ridge = Math.round((tw / 2) * 0.26);
   for (let x = Math.round(cx - ridge); x <= Math.round(cx + ridge); x++) {
      set(p, x, base - rh - 1, IRON_CREST);
      if (x % 4 === 0) {
         set(p, x, base - rh - 2, IRON_CREST);
         set(p, x, base - rh - 3, IRON_CREST);
      }
   }
   // dormers
   const dw = Math.max(12, Math.round(tw * 0.13));
   for (const k of [-1, 1]) {
      const dx = Math.round(cx + k * tw * 0.2 - dw / 2);
      const dt = base - Math.round(rh * 0.5);
      stage(p, dx, dw, dt, base - 1);
      relievingLancet(
         p,
         Math.round(dx + dw / 2),
         dt + 8,
         base - 6,
         Math.max(2, Math.round(dw / 6)),
      );
      roof(
         p,
         dx + dw / 2 - 0.5,
         dt,
         Math.round(dw * 0.7),
         (s) => (dw / 2 + 1) * s,
      );
   }
   // corner turrets
   const tt = Math.max(9, Math.round(tw * 0.15));
   for (const tx of [x0 - 3, x0 + tw - tt + 3]) {
      const t0 = base - Math.round(rh * 0.45);
      const t1 = base + 34;
      for (let y = t0; y < t1; y++) {
         const narrow = y > base + 18 ? Math.round((y - base - 18) * 0.35) : 0;
         for (let x = tx + narrow; x < tx + tt - narrow; x++) {
            const u = (x - tx) / (tt - 1);
            let c =
               u < 0.25
                  ? MID.lit
                  : u > 0.75
                    ? MID.shade
                    : ashlar(MID, x, y, 6, 6, 4);
            if (y > base + 18 && (y - base) % 4 === 2) c = MID.blockUnder;
            set(p, x, y, c);
         }
      }
      relievingLancet(p, Math.round(tx + tt / 2), t0 + 10, t0 + 26, 1);
      const ch = Math.round(tt * 2.6);
      roof(
         p,
         tx + tt / 2 - 0.5,
         t0,
         ch,
         (s) => (tt / 2 + 1) * Math.pow(s, 1.25),
      );
      for (let y = t0 - ch - 7; y < t0 - ch; y++)
         set(p, Math.round(tx + tt / 2 - 0.5), y, IRON_CREST);
   }
};

/** A single lit lancet with its surround (the crowns' openings). */
const relievingLancet = (
   p: Px,
   cx: number,
   spring: number,
   sill: number,
   a: number,
) => lancet(p, MID, cx, spring, a, a * 2.4, sill);

/** The framing towers' width at each side, by the page's width. */
export const towerW = (w: number) =>
   w < 768 ? Math.round(w * 0.08) : Math.round(clamp(w * 0.13, 84, 250));

/** The far city: sky, two ranks of towers sinking into the fog, distant
    viaducts; `horizon` rows down. */
export function* paintCity(w: number, h: number, horizon: number): Painting {
   const p = px(w, h);
   sky(p, 0, horizon + 60);
   yield;
   const k = clamp(w / 1200, 0.9, 1.7);
   skyline(
      p,
      horizon - 40,
      FAR.a,
      5,
      70 * k,
      230 * k,
      0.03,
      -8,
      w + 8,
      1.5 * k,
   );
   farViaduct(
      p,
      Math.round(w * 0.06),
      Math.round(w * 0.55),
      horizon - 92,
      { body: FAR.a.body, rim: hx("#131a2b") },
      Math.round(16 * k),
   );
   yield;
   fog(p, horizon - 160, horizon + 20, 0.75);
   yield;
   skyline(
      p,
      horizon + 90,
      FAR.b,
      19,
      110 * k,
      340 * k,
      0.05,
      -8,
      w + 8,
      2.1 * k,
   );
   farViaduct(
      p,
      Math.round(w * 0.3),
      Math.round(w * 0.62),
      horizon - 20,
      FAR.b,
      Math.round(20 * k),
   );
   farViaduct(
      p,
      Math.round(w * 0.7),
      Math.round(w * 0.96),
      horizon - 60,
      FAR.b,
      Math.round(18 * k),
   );
   yield;
   fog(p, horizon - 60, horizon + 160, 0.9);
   yield;
   for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
         if (!p.data[(y * w + x) * 4 + 3]) set(p, x, y, FOG);
   return asCanvas(p);
}

/* One side's tower shaft from y0 to y1 at x0..x1 (inner face lit or shaded
   by side), with its storeys every `storey` rows from `first`. */
const shaft = (
   p: Px,
   x0: number,
   x1: number,
   y0: number,
   y1: number,
   side: -1 | 1,
   first: number,
   storey: number,
   lamps: Lamp[],
) => {
   const s = MID;
   for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
         let c = ashlar(s, x, y, 2);
         if (x === x0) c = side < 0 ? s.shade : s.lit;
         if (x === x1 - 1) c = side < 0 ? s.lit : s.shade;
         set(p, x, y, c);
      }
   const cx = Math.round((x0 + x1) / 2);
   const tw = x1 - x0;
   const a = tw >= 180 ? 5 : tw >= 120 ? 4 : 3;
   let n = 0;
   for (let y = first; y < y1; y += storey, n++) {
      if (y + 4 > y0) stringcourse(p, s, x0, x1, y);
      const spring = y + Math.round(storey * 0.3);
      const sill = y + Math.round(storey * 0.82);
      if (spring - 40 > y0 && sill < y1)
         relieving(p, s, cx, spring, sill, n % 3 === 2 ? 3 : 2, a);
      // a lantern on the inner face, every other storey
      if (
         n % 2 === 0 &&
         y + storey * 0.45 < y1 - 30 &&
         y + storey * 0.45 > y0 + 10
      ) {
         const wall = side < 0 ? x1 : x0 - 1;
         const hook = bracket(
            p,
            wall,
            Math.round(y + storey * 0.45),
            side < 0 ? 1 : -1,
            14,
         );
         const g = hang(p, hook, Math.round(y + storey * 0.45) + 2, 3);
         lamps.push({ x: g.x, y: g.y, r: 64 });
      }
   }
};

/** The first screen's towers: the framing towers' crowns (a belfry on the
    left, a château roof with turrets on the right) and their top storeys. */
export function* paintCrowns(w: number, h: number): Painting {
   const p = px(w, h);
   const tw = towerW(w);
   const base = Math.round(clamp(h * 0.34, 330, 520));
   const lamps: Lamp[] = [];
   shaft(p, 0, tw, base, h, -1, base + 40, 300, lamps);
   shaft(p, w - tw, w, base, h, 1, base + 40, 300, lamps);
   yield;
   for (let x = -3; x < tw + 3; x++) {
      set(p, x, base, MID.blockTop);
      set(p, x, base + 1, MID.blockUnder);
      set(p, w - 1 - x, base, MID.blockTop);
      set(p, w - 1 - x, base + 1, MID.blockUnder);
   }
   belfryCrown(p, 0, tw, base - 1, lamps);
   chateauCrown(p, w - tw, tw, base - 1);
   yield;
   light(p, lamps);
   return asCanvas(p);
}

/** The towers' storeys, to repeat down the page (`h` rows: a tile). */
export function* paintStoreys(w: number, h: number): Painting {
   const p = px(w, h);
   const tw = towerW(w);
   const lamps: Lamp[] = [];
   shaft(p, 0, tw, 0, h, -1, 0, 300, lamps);
   shaft(p, w - tw, w, 0, h, 1, 0, 300, lamps);
   yield;
   light(p, lamps);
   return asCanvas(p);
}

/** The towers' feet: stepped buttresses on the inner faces, rusticated
    bases at the foot, the street's fog between. */
export function* paintFeet(w: number, h: number): Painting {
   const p = px(w, h);
   const tw = towerW(w);
   const lamps: Lamp[] = [];
   shaft(p, 0, tw, 0, h, -1, 0, 300, lamps);
   shaft(p, w - tw, w, 0, h, 1, 0, 300, lamps);
   const bw = Math.round(tw * 0.3);
   buttress(p, MID, tw, bw, Math.round(h * 0.25), h, 1, 3);
   buttress(p, MID, w - tw - 1, bw, Math.round(h * 0.25), h, -1, 3);
   yield;
   const rb = Math.round(h * 0.7);
   for (let y = rb; y < h; y++)
      for (const [a, b] of [
         [0, tw + bw],
         [w - tw - bw, w],
      ] as const)
         for (let x = a; x < b; x++) set(p, x, y, rustic(MID, x, y));
   stringcourse(p, MID, 0, tw + bw, rb - 4);
   stringcourse(p, MID, w - tw - bw, w, rb - 4);
   fog(p, Math.round(h * 0.8), h, 0.55, FOG);
   light(p, lamps);
   return asCanvas(p);
}
