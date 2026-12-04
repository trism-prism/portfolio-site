/* The 404 page's building (Tristan, rounds 2 to 7, approved 2026-12-04):
   the message cut into the site's inscription tablet, set in one five-bay
   front of the city, drawn as a single elevation, symmetrical about the
   message, every floor doing one thing:
     upper floor:  a pair of lancets under a relieving arch in each bay, and
                   over the message a door onto a balcony;
     main floor:   the message's surround (pilasters, a cornice on dentils,
                   a frieze of blind arches round a lit oculus, a sill on
                   corbels, two bracket lanterns) across the middle three
                   bays, and a balcony in each bay either side;
     ground floor: an arcade of lit doorways, the widest under the
                   message, a lantern either side of it.
   The building ends in quoined corners; past them, on wide screens, the
   far city (world.ts). Pure. */

import type { Canvas } from "../pixels";
import { bayer } from "../stone";
import { PILASTER } from "./sections";
import { paintCity } from "./world";
import {
   IRON,
   NEAR,
   TAG,
   archRise,
   ashlar,
   bracket,
   get,
   hang,
   lancet,
   lancetIn,
   light,
   mix,
   px,
   relieving,
   ringArch,
   rustic,
   sc,
   set,
   stringcourse,
   type Lamp,
   type RGB,
} from "./kit";

/** The message's tablet, in the page's pixels. */
export interface Tablet {
   l: number;
   r: number;
   t: number;
   b: number;
}

const GLASS = {
   v2: [106, 88, 192] as RGB,
   v1: [70, 55, 138] as RGB,
   c2: [42, 156, 192] as RGB,
   c1: [18, 112, 143] as RGB,
   lead: [8, 11, 18] as RGB,
};
const WOOD = { d: IRON.dark, m: IRON.plate, h: IRON.plateHi };

export const paintNotFound = (
   W: number,
   H: number,
   T: Tablet,
   phone: boolean,
): Canvas => {
   const s = NEAR;
   const p = px(W, H);
   const lamps: Lamp[] = [];
   const BASE = sc(s.stone[0], 0.92);
   const PIL = PILASTER;

   // the far city behind everything
   {
      const g = paintCity(W, H, Math.round(H * 0.66));
      let r = g.next();
      while (!r.done) r = g.next();
      p.data.set(r.value.data);
   }

   // the surround's extent first, so the front can be laid out round it
   const pw = phone ? 8 : 14;
   const cl0 = T.l - pw - 4 - (phone ? 6 : 12);
   const cr0 = T.r + 4 + pw + (phone ? 6 : 12);
   const fh = phone ? 22 : 34;
   const PT = T.t - (phone ? 14 : 20) - 9 - fh - 3 - (phone ? 14 : 20);
   const PB = T.b + 6 + 12 + (phone ? 14 : 22);

   // five bays, the message across the middle three, a bay as wide as a
   // third of the surround; quoined corners just outside
   const axis = Math.round(W / 2);
   const nb = 3;
   const B = Math.max(96, Math.ceil((cr0 - cl0 + (phone ? 12 : 40)) / nb));
   const PL = Math.round(axis - (nb / 2) * B);
   const PR = Math.round(axis + (nb / 2) * B);
   const KB = 2;
   const EDGE = 22;
   const BL = Math.round(axis - (KB + 0.5) * B) - EDGE;
   const BR = Math.round(axis + (KB + 0.5) * B) + EDGE;
   const bayX = (k: number) => Math.round(axis + k * B);
   const pilX = (k: number) => Math.round(axis + (k + 0.5) * B - PIL / 2);
   const inMsg = (k: number) => Math.abs(k) <= (nb - 1) / 2;

   // the wall, and the quiet panel the message is cut into
   for (let y = 0; y < H; y++)
      for (let x = Math.max(0, BL); x < Math.min(W, BR); x++)
         set(p, x, y, ashlar(s, x, y, 1));
   for (let y = PT; y < PB; y++)
      for (let x = PL + PIL / 2; x < PR - PIL / 2; x++)
         set(p, x, y, mix(ashlar(s, x, y, 1), BASE, 0.72));

   // pilasters between the bays, full height but across the panel
   const pilaster = (x0: number, y0: number, y1: number) => {
      for (let y = y0; y < y1; y++)
         for (let i = 0; i < PIL; i++) {
            let c = ashlar(s, x0 + i, y, 6, PIL, 8);
            if (i === 0) c = s.lit;
            else if (i === 1) c = mix(s.lit, c, 0.5);
            else if (i >= PIL - 2) c = s.shade;
            set(p, x0 + i, y, c);
         }
   };
   for (let k = -KB; k < KB; k++) {
      const x = pilX(k);
      if (x > PL && x + PIL < PR) {
         pilaster(x, 0, PT);
         pilaster(x, PB, H);
      } else pilaster(x, 0, H);
   }
   for (const y of [PT, PB]) stringcourse(p, s, BL, BR, y);

   // the corners: rusticated quoins, long and short in turn
   for (const [x0, lit] of [
      [BL, true],
      [BR - EDGE, false],
   ] as const)
      for (let y = 0; y < H; y++) {
         const inset = Math.floor(y / 9) % 2 === 0 ? 0 : 6;
         for (let i = 0; i < EDGE; i++) {
            const outer = lit ? i : EDGE - 1 - i;
            if (outer < inset) continue;
            let c = rustic(s, x0 + i, y, 22, 9);
            if (y % 9 === 0) c = s.blockTop;
            else if (y % 9 === 8) c = s.blockUnder;
            if (outer === inset) c = lit ? s.lit : s.shade;
            set(p, x0 + i, y, c);
         }
      }

   // upper floor: paired lancets in every bay but the middle one
   const ua = Math.max(3, Math.min(6, Math.round(B * 0.026)));
   const usill = PT - 14;
   const uspring = Math.max(24, Math.round(PT * 0.42));
   for (let k = -KB; k <= KB; k++) {
      if (k === 0) continue;
      if (usill - uspring > 24)
         relieving(p, s, bayX(k), uspring, usill, B >= 180 ? 3 : 2, ua);
      else lancet(p, s, bayX(k), Math.max(12, usill - 30), 3, 7.8, usill);
   }

   /** A balcony seen from in front: a pair of doors set back in a deep
       pointed reveal, lit glass over wooden leaves; a stone floor slab on
       stepped consoles; a pierced stone parapet with a square post at each
       end; the shadow the slab casts on the wall below. */
   const balcony = (
      cx: number,
      a: number,
      top: number,
      floor: number,
      hw: number,
   ) => {
      const R2 = (a + 4) * 1.7;
      const spring = Math.round(top + archRise(a + 4, R2));
      ringArch(
         p,
         s,
         cx,
         spring,
         a + 4,
         R2,
         floor,
         (x, y) => sc(ashlar(s, x, y, 4), 0.55),
         3,
      );
      const ds = spring + 3;
      const dtop = ds - archRise(a, a * 1.7);
      const inD = lancetIn(cx, ds, a, a * 1.7, floor);
      const leafTop = ds + Math.round(a * 0.35);
      const lh = floor - leafTop;
      const rail = Math.round(lh * 0.55);
      for (let y = Math.floor(dtop); y <= floor; y++)
         for (let x = cx - a; x <= cx + a; x++) {
            if (!inD(x, y)) continue;
            let c: RGB;
            if (!inD(x - 1, y) || !inD(x + 1, y) || !inD(x, y - 1)) c = WOOD.d;
            else if (y < leafTop) {
               // the glazed head
               const t =
                  (y - dtop) / Math.max(1, leafTop - dtop) +
                  (bayer(x, y) - 0.5) * 0.25;
               c =
                  y === leafTop - 1 || x === cx
                     ? GLASS.lead
                     : t < 0.45
                       ? GLASS.v2
                       : t < 0.8
                         ? GLASS.v1
                         : GLASS.c2;
            } else {
               // the two leaves: glass over a panel, in a wooden frame
               const lx = x < cx ? x - (cx - a) : x - cx;
               const ly = y - leafTop;
               if (x === cx || x === cx - 2) c = WOOD.d;
               else if (lx <= 1 || lx >= a - 1 || ly <= 1 || ly === rail)
                  c = WOOD.m;
               else if (ly < lh * 0.55)
                  c =
                     ly / (lh * 0.55) + (bayer(x, y) - 0.5) * 0.25 < 0.5
                        ? GLASS.c2
                        : GLASS.c1;
               else c = lx === 3 || ly === rail + 2 ? WOOD.d : WOOD.h;
            }
            set(p, x, y, c, TAG.light);
         }
      const x0 = cx - hw;
      const x1 = cx + hw;
      const ph = 18;
      for (let y = floor + 5; y < floor + 16; y++)
         for (let x = x0 - 1; x <= x1 + 4; x++)
            if (bayer(x, y) > (y - floor - 5) / 11) {
               const c = get(p, x, y);
               if (c) set(p, x, y, sc(c, 0.62));
            }
      const n = Math.max(2, Math.round((x1 - x0) / 30));
      for (let i = 0; i <= n; i++) {
         const ccx = Math.round(x0 + 4 + ((x1 - x0 - 8) * i) / n);
         for (let r = 0; r < 6; r++) {
            const step = Math.floor(r / 2);
            for (let x = ccx - 4 + step; x <= ccx + 4 - step; x++) {
               set(
                  p,
                  x,
                  floor + 4 + r * 2,
                  r === 0
                     ? s.block
                     : x === ccx - 4 + step
                       ? s.lit
                       : s.blockUnder,
               );
               set(p, x, floor + 5 + r * 2, s.blockUnder);
            }
         }
      }
      for (let x = x0 - 3; x <= x1 + 3; x++) {
         set(p, x, floor, s.blockTop);
         set(p, x, floor + 1, s.block);
         set(p, x, floor + 2, s.block);
         set(p, x, floor + 3, s.blockUnder);
      }
      for (let x = x0; x <= x1; x++)
         for (let y = floor - ph; y < floor; y++) {
            const yy = y - (floor - ph);
            let c: RGB;
            if (yy === 0) c = s.blockTop;
            else if (yy === 1) c = s.block;
            else if (yy === 2) c = s.blockUnder;
            else if (yy >= ph - 2) c = yy === ph - 2 ? s.block : s.blockUnder;
            else {
               // openings 3 wide every 6, pointed at the top
               const m = (((x - x0 - 3) % 6) + 6) % 6;
               const open =
                  m >= 1 && m <= 3 && (yy >= 5 || (yy === 4 && m === 2));
               c = open ? sc(ashlar(s, x, y, 4), 0.35) : rustic(s, x, y, 6, 4);
               if (!open && m === 0) c = s.lit;
            }
            set(p, x, y, c);
         }
      for (const px0 of [x0 - 2, x1 - 3])
         for (let y = floor - ph - 4; y < floor; y++)
            for (let i = 0; i < 6; i++) {
               const c =
                  y < floor - ph - 1
                     ? y === floor - ph - 4
                        ? s.blockTop
                        : s.block
                     : i === 0
                       ? s.lit
                       : i === 5
                         ? s.shade
                         : s.block;
               set(p, px0 + i, y, c);
            }
   };

   // main floor, either side of the message: a balcony in each bay, only
   // where the whole of it is on screen
   const msill = PB - 26;
   const da2 = Math.max(11, Math.min(30, Math.round(B * 0.12)));
   const hw2 = da2 + Math.round(B * 0.16);
   for (let k = -KB; k <= KB; k++) {
      if (inMsg(k)) continue;
      if (bayX(k) - hw2 - 12 < 0 || bayX(k) + hw2 + 12 > W) continue;
      balcony(bayX(k), da2, msill - Math.round(da2 * 4.6), msill, hw2);
   }
   // upper floor, over the message: a balcony between its two windows
   const da1 = Math.max(10, Math.min(24, Math.round(B * 0.1)));
   balcony(
      bayX(0),
      da1,
      Math.max(8, Math.min(usill - Math.round(da1 * 3.2), uspring - 24)),
      usill,
      da1 + Math.round(B * 0.15),
   );

   // ground floor: the arcade of lit doorways
   const gsill = Math.min(H + 40, PB + 260);
   for (let k = -KB; k <= KB; k++) {
      const da = k === 0 ? Math.round(B * 0.18) : Math.round(B * 0.1);
      const spring =
         PB + (k === 0 ? 30 : 46) + Math.ceil(archRise(da, da * 1.6));
      ringArch(
         p,
         s,
         bayX(k),
         spring,
         da + 3,
         (da + 3) * 1.6,
         gsill,
         (x, y) => sc(ashlar(s, x, y, 4), 0.7),
         3,
      );
      lancet(p, s, bayX(k), spring + 3, da - 1, (da - 1) * 1.6, gsill);
   }
   // a lantern either side of the main door: the street front's only lights
   const ly = PB + 34;
   for (const k of [-1, 0]) {
      const x = pilX(k);
      const dir = x + PIL / 2 < axis ? -1 : 1;
      const hook = bracket(p, dir < 0 ? x : x + PIL - 1, ly, dir, 12);
      const g = hang(p, hook, ly + 2, 3);
      lamps.push({ x: g.x, y: g.y, r: 62 });
   }

   /* ---- the message's surround ---- */
   const L = T.l - pw - 4;
   const R = T.r + 4;
   const top = T.t - (phone ? 14 : 20);
   const sill = T.b + 6;
   // a dressed reveal behind the tablet, a step darker
   for (let y = top; y < sill; y++)
      for (let x = L + pw; x < R; x++)
         set(p, x, y, sc(ashlar(s, x, y, 4, 12, 6), 0.8));
   // pilasters, lit on the left, a capital and a base each
   for (const [px0, lit] of [
      [L, true],
      [R, false],
   ] as const)
      for (let y = top; y < sill; y++)
         for (let i = 0; i < pw; i++) {
            let c = ashlar(s, px0 + i, y, 6, pw, 8);
            if (i === 0) c = lit ? s.lit : sc(s.lit, 0.85);
            else if (i === 1) c = mix(s.lit, c, 0.5);
            else if (i >= pw - 2) c = s.shade;
            set(p, px0 + i, y, c);
         }
   for (const px0 of [L, R])
      for (const [y0, n] of [
         [top + 2, 4],
         [sill - 6, 6],
      ] as const)
         for (let y = y0; y < y0 + n; y++)
            for (let x = px0 - 2; x < px0 + pw + 2; x++)
               set(
                  p,
                  x,
                  y,
                  y === y0
                     ? s.blockTop
                     : y === y0 + n - 1
                       ? s.blockUnder
                       : x === px0 - 2
                         ? s.lit
                         : x === px0 + pw + 1
                           ? s.shade
                           : s.block,
               );
   // the cornice, dentils under it
   const cl = L - (phone ? 6 : 12);
   const cr = R + pw + (phone ? 6 : 12);
   const ct = top - 9;
   for (let y = ct; y < top; y++) {
      const step = Math.max(0, top - 1 - y - 6);
      for (let x = cl + step; x < cr - step; x++)
         set(
            p,
            x,
            y,
            y === ct
               ? s.blockTop
               : y === ct + 1
                 ? mix(s.blockTop, s.block, 0.5)
                 : y >= top - 2
                   ? s.blockUnder
                   : s.block,
         );
   }
   for (let x = cl + 2; x < cr - 2; x++) {
      set(p, x, top, (x - cl) % 6 < 3 ? s.block : s.blockUnder);
      set(
         p,
         x,
         top + 1,
         (x - cl) % 6 < 3 ? s.blockUnder : sc(s.blockUnder, 0.8),
      );
   }
   // a frieze of blind pointed arches over the cornice, a coping on it, a
   // lit round window breaking it mid-way
   const gcx = Math.round((cl + cr) / 2);
   const fl = cl + 4;
   const fr = cr - 4;
   for (let y = ct - fh; y < ct; y++)
      for (let x = fl; x < fr; x++) set(p, x, y, ashlar(s, x, y, 4, 12, 6));
   const span = phone ? 14 : 22;
   const aa = Math.floor(span / 2) - 3;
   const nArch = Math.floor((fr - fl) / span);
   const off = fl + Math.round((fr - fl - nArch * span) / 2);
   const orr = phone ? 7 : 11;
   for (let i = 0; i < nArch; i++) {
      const acx = Math.round(off + span * (i + 0.5));
      if (Math.abs(acx - gcx) < orr + span * 0.6) continue;
      ringArch(
         p,
         s,
         acx,
         ct - Math.round(fh * 0.45),
         aa,
         aa * 1.3,
         ct - 3,
         (x, y) => sc(ashlar(s, x, y, 4), 0.72),
         2,
      );
   }
   for (let x = fl - 3; x < fr + 3; x++) {
      set(p, x, ct - fh - 3, s.blockTop);
      set(p, x, ct - fh - 2, s.block);
      set(p, x, ct - fh - 1, s.blockUnder);
   }
   const ocy = ct - Math.round(fh / 2) - 1;
   for (let y = ocy - orr - 3; y <= ocy + orr + 3; y++)
      for (let x = gcx - orr - 3; x <= gcx + orr + 3; x++) {
         const d = Math.hypot(x - gcx, y - ocy);
         if (d > orr + 2.5) continue;
         if (d > orr + 0.5) set(p, x, y, y < ocy ? s.blockTop : s.block);
         else if (
            d > orr - 0.6 ||
            Math.abs(x - gcx) < 0.6 ||
            Math.abs(y - ocy) < 0.6
         )
            set(p, x, y, GLASS.lead, TAG.light);
         else {
            const t =
               (y - (ocy - orr)) / (2 * orr) +
               (((x * 5 + y * 3) % 4) / 4 - 0.4) * 0.25;
            set(
               p,
               x,
               y,
               t < 0.3
                  ? GLASS.v2
                  : t < 0.55
                    ? GLASS.v1
                    : t < 0.8
                      ? GLASS.c2
                      : GLASS.c1,
               TAG.light,
            );
         }
      }
   // the sill on stepped corbels
   for (let y = sill; y < sill + 4; y++)
      for (let x = cl + 4; x < cr - 4; x++)
         set(
            p,
            x,
            y,
            y === sill ? s.blockTop : y === sill + 3 ? s.blockUnder : s.block,
         );
   const corbels = phone
      ? [L + 2, R + pw - 3]
      : [L + 2, Math.round((T.l + T.r) / 2), R + pw - 3];
   for (const cx of corbels)
      for (let r = 0; r < 4; r++)
         for (let x = cx - 5 + r; x <= cx + 5 - r; x++) {
            set(p, x, sill + 4 + r * 2, r === 0 ? s.block : s.blockUnder);
            set(p, x, sill + 5 + r * 2, s.blockUnder);
         }
   // the message's lanterns: on brackets out from the pilasters; on
   // phones, under the cornice's ends, where there is no room beside
   if (phone) {
      for (const x of [cl + 4, cr - 5]) {
         const g = hang(p, x, top + 2, 4);
         lamps.push({ x: g.x, y: g.y, r: 56 });
      }
   } else {
      const by = T.t + 26;
      for (const [wx, dir] of [
         [L, -1],
         [R + pw - 1, 1],
      ] as const) {
         const hook = bracket(p, wx, by, dir, 18);
         const g = hang(p, hook, by + 2, 4);
         lamps.push({ x: g.x, y: g.y, r: 70 });
      }
   }

   // the lamps' light, cut off before its faintest band: on a quiet wall
   // that band ends in a square edge
   const before = p.data.slice();
   light(p, lamps, 0.7);
   for (let q = 0; q < W * H; q++) {
      const x = q % W;
      const y = Math.floor(q / W);
      let v = 9;
      for (const l of lamps) {
         const below = y - (l.y + l.r * 0.35);
         v = Math.min(
            v,
            Math.hypot(x - l.x, below < 0 ? below * 1.5 : below * 0.6) / l.r,
         );
      }
      if (v > 0.86)
         for (let k = 0; k < 4; k++) p.data[q * 4 + k] = before[q * 4 + k];
   }
   return { w: p.w, h: p.h, data: p.data };
};
