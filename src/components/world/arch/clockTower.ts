/* The clock tower (Tristan, round 3 to 6, 2026-12-04): one of the
   midground's towers (World.tsx, the halls layer), in their stone and at
   their rate, standing over the left of the page from About down to the
   ground the framing towers' feet stand on (Tristan, 2026-12-04: a tower
   in the background that runs on behind the sections, not one rising out
   of the walkway). Three pieces, each painted once per size: the crown
   (a lower stage with one lit lancet, the clock stage with the dial set in
   a dressed square panel, a belfry pair under a relieving arch, an eave
   course, a slate spire in the city's cool iron with pinnacles and a
   finial; the face lights the stone round it), a storey to repeat down
   the shaft, and the rusticated foot. The dial here is the face alone:
   the hands are drawn live over it (liveClock.ts, clock.ts). Pure. */

import {
   BACK,
   IRON_COOL,
   TAG,
   ashlar,
   fog,
   lancet,
   light,
   mix,
   px,
   relieving,
   rustic,
   sc,
   set,
   stringcourse,
   type Px,
} from "./kit";
import { dialOuter, drawFace } from "./clock";

export interface ClockTower {
   art: Px;
   /** The tower's axis, from the art's left. */
   cx: number;
   /** The dial: its centre in the art, and its face radius. */
   dial: { x: number; y: number; R: number };
}

/** The dial's face radius by layout: phones, tablets, desktops. */
export const towerRadius = (phone: boolean, tablet: boolean) =>
   phone ? 24 : tablet ? 31 : 36;

// a step lighter than the framing towers, as approved (round 6): it
// stands in their layer but reads through the sections' arcades
const s = BACK;
const IC = {
   dark: sc(IRON_COOL.dark, 0.86),
   mid: sc(IRON_COOL.mid, 0.86),
   edge: sc(IRON_COOL.edge, 0.86),
   plate: sc(IRON_COOL.plate, 0.86),
   plateHi: sc(IRON_COOL.plateHi, 0.86),
};
/** The shaft's courses: 6 rows, the bond repeating every 12. */
const COURSE = 12;

/** The tower's plan for a dial of radius R: every piece shares it, so the
    shaft runs on from the crown and down into the foot. */
const plan = (R: number) => {
   const P = 2 * dialOuter(R) + 12;
   const TW = P + 10;
   const bw = 4;
   const W = TW + 2 * bw + 12;
   const cx = Math.floor(W / 2);
   const xl = cx - Math.floor(TW / 2);
   return { P, TW, bw, W, cx, xl, xr: xl + TW - 1 };
};

/** The shaft and its corner buttresses, lit on the left, rows y0..y1. */
const shaft = (p: Px, R: number, y0: number, y1: number, by0 = y0) => {
   const { bw, xl, xr } = plan(R);
   for (let y = y0; y < y1; y++)
      for (let x = xl; x <= xr; x++) {
         let c = ashlar(s, x, y, 3, 12, 6);
         if (x === xl) c = s.lit;
         else if (x === xl + 1) c = mix(s.lit, c, 0.5);
         else if (x >= xr - 1) c = s.shade;
         set(p, x, y, c);
      }
   for (const [b0, lit] of [
      [xl - bw, true],
      [xr + 1, false],
   ] as const)
      for (let y = by0; y < y1; y++)
         for (let i = 0; i < bw; i++) {
            let c = ashlar(s, b0 + i, y, 5, bw, 6);
            if (lit && i === 0) c = s.lit;
            if (!lit && i === bw - 1) c = s.shade;
            set(p, b0 + i, y, c);
         }
};

/** The crown's stages, top down, for a dial of radius R. */
const stages = (R: number, phone: boolean) => {
   const { P, TW } = plan(R);
   const belfry = phone ? 22 : 30;
   const roofH = Math.round(TW * (phone ? 1 : 1.1));
   const fin = 12;
   const eave = fin + roofH;
   const belTop = eave + 4;
   const clockTop = belTop + belfry + 4;
   const lowTop = clockTop + P + 6;
   // the lower stage, made up to a whole bond so the shaft runs on below
   const low0 = lowTop + 4 + (phone ? 36 : 58);
   const H = Math.ceil(low0 / COURSE) * COURSE;
   const cy = clockTop + 3 + Math.floor(P / 2);
   return { belfry, roofH, fin, eave, belTop, clockTop, lowTop, H, cy };
};

/** The crown's size and dial without painting it, so World.tsx can place
    the tower while the worker paints it (2026-12-05). */
export const crownPlan = (R: number, phone: boolean) => {
   const { W, cx } = plan(R);
   const { H, cy } = stages(R, phone);
   return { w: W, h: H, cx, dial: { x: cx, y: cy, R } };
};

export const paintClockTower = (R: number, phone: boolean): ClockTower => {
   const { P, TW, W, cx, xl, xr, bw } = plan(R);
   const { belfry, roofH, fin, eave, belTop, clockTop, lowTop, H, cy } = stages(
      R,
      phone,
   );
   const p = px(W, H);
   shaft(p, R, belTop, H, clockTop);
   // the lower stage: one tall lit lancet
   const la = phone ? 3 : 4;
   lancet(p, s, cx, lowTop + (phone ? 10 : 14), la, la * 2.6, H - 6);
   // the clock stage: a dressed square panel, darker inside, the dial
   const px0 = cx - Math.floor(P / 2);
   const py0 = clockTop + 3;
   for (let y = py0; y < py0 + P; y++)
      for (let x = px0; x < px0 + P; x++) {
         const e = Math.min(x - px0, px0 + P - 1 - x, y - py0, py0 + P - 1 - y);
         const tl = x - px0 + (y - py0) < P;
         const c =
            e === 0
               ? tl
                  ? s.blockTop
                  : s.blockUnder
               : e === 1
                 ? s.block
                 : sc(ashlar(s, x, y, 4, 10, 5), 0.78);
         set(p, x, y, c);
      }
   drawFace((x, y, c) => set(p, x, y, c, TAG.light), cx, cy, R);
   stringcourse(p, s, xl - bw - 2, xr + bw + 3, lowTop);
   stringcourse(p, s, xl - bw - 2, xr + bw + 3, clockTop - 2);
   // the belfry: a pair of lit lancets under a relieving arch
   relieving(
      p,
      s,
      cx,
      belTop + Math.round(belfry * 0.5),
      belTop + belfry - 3,
      2,
      phone ? 3 : 4,
   );
   // the eave course
   for (let y = eave; y < eave + 4; y++)
      for (let x = xl - 4; x <= xr + 4; x++)
         set(
            p,
            x,
            y,
            y === eave ? s.blockTop : y === eave + 3 ? s.blockUnder : s.block,
         );
   // the spire: slate in the city's iron, lit left, courses every 5 rows
   const half = TW / 2 + 3;
   for (let y = fin; y < eave; y++) {
      const hw = Math.round(((y - fin) / roofH) * half);
      for (let x = cx - hw; x <= cx + hw; x++) {
         let c = x < cx ? IC.plateHi : IC.plate;
         if ((y - fin) % 5 === 0 && (x + y) % 2 === 0) c = IC.dark;
         if (x === cx - hw) c = IC.edge;
         if (x === cx + hw) c = IC.dark;
         set(p, x, y, c);
      }
   }
   // pinnacles at the eave's corners, a finial
   for (const ex of [xl - 3, xr + 3])
      for (let y = eave - 9; y < eave; y++) {
         const hw = y < eave - 6 ? 0 : 1;
         for (let x = ex - hw; x <= ex + hw; x++)
            set(p, x, y, x < ex ? IC.edge : IC.mid);
      }
   for (let y = 0; y < fin + 2; y++) set(p, cx, y, IC.mid);
   for (const [dx, dy] of [
      [-1, 3],
      [1, 3],
      [0, 2],
      [0, 4],
      [-2, 7],
      [2, 7],
   ] as const)
      set(p, cx + dx, dy, dx < 0 ? IC.edge : IC.mid);
   // the lit face lights the stone round it
   light(p, [{ x: cx, y: cy, r: Math.round(R * 2.3) }], 0.75);
   return { art: p, cx, dial: { x: cx, y: cy, R } };
};

/** One storey of the shaft below the crown, `h` rows (a whole number of
    bonds), to repeat down the page: a stringcourse, one tall lancet. */
export const paintTowerStorey = (R: number, phone: boolean, h: number) => {
   const { W, cx, xl, xr, bw } = plan(R);
   const p = px(W, h);
   shaft(p, R, 0, h);
   stringcourse(p, s, xl - bw - 2, xr + bw + 3, 0);
   const la = phone ? 3 : 4;
   lancet(p, s, cx, Math.round(h * 0.34), la, la * 2.6, Math.round(h * 0.8));
   return p;
};

/** The foot, `h` rows: a stringcourse, then a rusticated base a step wider
    than the shaft, going into the street's fog from `fogAt` as the
    framing towers' feet do (world.ts paintFeet). */
export const paintTowerFoot = (R: number, h: number, fogAt: number) => {
   const { W, xl, xr, bw } = plan(R);
   const a = xl - bw - 3;
   const b = xr + bw + 3;
   const p = px(W, h);
   for (let y = 4; y < h; y++)
      for (let x = a; x <= b; x++) {
         let c = rustic(s, x, y, 12, 6);
         if (x === a) c = s.lit;
         else if (x === b) c = s.shade;
         set(p, x, y, c);
      }
   stringcourse(p, s, a - 1, b + 2, 0);
   fog(p, fogAt, h, 0.55);
   return p;
};

/** The pieces' common width and the tower's axis in it. */
export const towerPlan = (R: number) => {
   const { W, cx } = plan(R);
   return { w: W, cx };
};
