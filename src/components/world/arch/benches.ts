/* Facet's seats on the walkways (architecture, round 5; Tristan,
   2026-12-02): where a host sits, a bench built into its walkway, stone or
   iron, each of its zone's own make, in the spirit of the city benches
   Tristan pointed to, drawn here:

   - bridge (the viaducts): a stone bench with carved scroll ends and an
     iron back of pointed arches, set in a break in the balustrade;
   - shaft (the tower bays): a sedile, a stone seat under a gabled canopy
     between two slender shafts, on a corbelled balcony of the cornice;
   - iron (the girders): a riveted plate seat on angle-iron legs with a
     lattice back, between the railing's end posts;
   - street (Contact): a low stone bench, its back a blind arcade in relief,
     iron scrolls for arms.

   And where a host leans (Skills), a stone pinnacle on the cornice. Every
   piece's last row stands directly on the walkway (the walkway's own
   painter, sections.ts, opens the rail or the cresting for it and lays its
   shadow); the seat's top is `seat` rows above the walkway, where the
   seated pose's feet come to rest on it. Pure. */

import {
   IRON,
   NEAR,
   ashlar,
   lancetIn,
   px,
   rustic,
   sc,
   set,
   type Px,
} from "./kit";

export type BenchKind = "bridge" | "shaft" | "iron" | "street";

/** The seat's top above the walkway, by host: where each seated pose's
    lowest pixel comes to rest on the walkway (measured from the sheets). */
export const SEAT: Record<string, number> = {
   about: 39,
   experience: 39,
   education: 39,
   services: 39,
   stats: 36,
   contact: 37,
};
export const seatFor = (id: string) => SEAT[id] ?? 38;
/** How far below its anchor a seated pose's hips rest (the older poses,
    drawn for sitting on a ledge, anchor at the top of the thighs): the
    bench's seat is that much lower than the anchor. */
const HIP: Record<string, number> = { contact: 10, stats: 9 };
export const benchSeatFor = (id: string) => seatFor(id) - (HIP[id] ?? 0);

const s = NEAR;

export interface Piece {
   art: Px;
   /** the seat's (or the lean's) x in the art: where the host's anchor goes */
   x: number;
   /** the run of the seat over the walkway, in the art (for its shadow) */
   shade: [number, number];
}

const block = (p: Px, x0: number, x1: number, y0: number, y1: number) => {
   for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
         let c = rustic(s, x, y, 8, 5);
         if (x === x0) c = s.lit;
         else if (x === x1 - 1) c = s.shade;
         if (y === y0) c = s.blockTop;
         set(p, x, y, c);
      }
};
const slab = (p: Px, x0: number, x1: number, y: number) => {
   for (let x = x0; x < x1; x++) {
      set(p, x, y, s.blockTop);
      set(p, x, y + 1, s.block);
      set(p, x, y + 2, s.block);
      set(p, x, y + 3, s.blockUnder);
   }
};

const bridge = (seatH: number): Piece => {
   const W = 92;
   const H = seatH + 32;
   const p = px(W, H);
   const seat = H - seatH;
   // the iron back: posts, rails, three pointed arches
   for (let y = seat - 30; y < seat; y++) {
      set(p, 11, y, IRON.mid);
      set(p, W - 12, y, IRON.dark);
   }
   for (let x = 11; x <= W - 12; x++) {
      set(p, x, seat - 30, IRON.edge);
      set(p, x, seat - 29, IRON.mid);
      set(p, x, seat - 2, IRON.dark);
   }
   const span = (W - 24) / 3;
   for (let i = 0; i < 3; i++) {
      const cx = Math.round(12 + span * (i + 0.5));
      const a = Math.floor(span / 2) - 2;
      const inO = lancetIn(cx, seat - 16, a, a * 1.4, seat - 3);
      const inR = lancetIn(cx, seat - 16, a + 1, a * 1.4 + 1, seat - 3);
      for (let y = seat - 28; y < seat - 2; y++)
         for (let x = cx - a - 1; x <= cx + a + 1; x++)
            if (inR(x, y) && !inO(x, y)) set(p, x, y, IRON.mid);
   }
   // the scroll ends, standing on the deck
   for (const [x0, x1] of [
      [0, 11],
      [W - 11, W],
   ] as const) {
      block(p, x0, x1, seat - 6, H);
      for (let y = seat - 9; y < seat - 6; y++)
         for (let x = x0 + 2; x < x1 - 2; x++)
            set(p, x, y, y === seat - 9 ? s.blockTop : s.block);
      const cx = Math.round((x0 + x1) / 2);
      for (const [dx, dy] of [
         [0, -3],
         [-1, -2],
         [1, -2],
         [0, -1],
      ])
         set(p, cx + dx, seat + dy, s.joint);
   }
   slab(p, 8, W - 8, seat);
   block(p, Math.round(W / 2) - 7, Math.round(W / 2) + 7, seat + 4, H);
   return { art: p, x: Math.round(W / 2), shade: [11, W - 11] };
};

/** A sedile: a stone seat in a shallow recess under a gabled canopy,
    between two slender shafts with pinnacles. */
const shaft = (seatH: number): Piece => {
   const W = 96;
   const H = seatH + 66;
   const p = px(W, H);
   const seat = H - seatH;
   const spring = seat - 30;
   const cx = W / 2 - 0.5;
   const a = W / 2 - 12;
   const R = a * 1.25;
   const rise = Math.round(Math.sqrt(R * R - (R - a) * (R - a)));
   const inO = lancetIn(cx, spring, a, R, seat);
   const inR = lancetIn(cx, spring, a + 3, R + 3, seat);
   const wallTop = spring - rise - 4;
   for (let y = wallTop; y < seat; y++)
      for (let x = 8; x < W - 8; x++) {
         if (inO(x, y)) set(p, x, y, sc(ashlar(s, x, y, 6, 12, 6), 0.72));
         else if (inR(x, y))
            set(
               p,
               x,
               y,
               y > spring
                  ? s.ring[1]
                  : Math.floor((x + y) / 3) % 2
                    ? s.ring[0]
                    : s.ring[1],
            );
         else set(p, x, y, ashlar(s, x, y, 7, 12, 6));
      }
   // the gable over it, a finial at its top
   const gTop = Math.max(3, wallTop - 14);
   for (let y = gTop; y < wallTop; y++) {
      const hw = ((y - gTop) / (wallTop - gTop)) * (W / 2 - 8);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
         set(p, x, y, x < cx ? s.blockTop : s.block);
   }
   for (let x = 6; x < W - 6; x++) {
      set(p, x, wallTop, s.blockTop);
      set(p, x, wallTop + 1, s.blockUnder);
   }
   set(p, Math.round(cx), gTop - 1, s.blockTop);
   set(p, Math.round(cx), gTop - 2, s.lit);
   // two slender shafts with pinnacles, standing on the walkway
   for (const [x0, lit] of [
      [1, true],
      [W - 7, false],
   ] as const) {
      for (let y = wallTop - 4; y < H; y++)
         for (let x = x0; x < x0 + 6; x++)
            set(
               p,
               x,
               y,
               x === x0
                  ? lit
                     ? s.lit
                     : s.ring[1]
                  : x === x0 + 5
                    ? s.shade
                    : s.ring[0],
            );
      for (let k = 0; k < 10; k++) {
         const hw = 3 - Math.floor(k / 3.5);
         for (let x = x0 + 3 - hw; x <= x0 + 2 + hw; x++)
            set(p, x, wallTop - 5 - k, k % 3 === 0 ? s.blockTop : s.block);
      }
      for (const y of [wallTop - 4, seat - 1, H - 3])
         for (let x = x0 - 1; x <= x0 + 6; x++) set(p, x, y, s.blockTop);
   }
   // the seat: a thick stone slab on a plain stone front
   slab(p, 7, W - 7, seat);
   for (let y = seat + 4; y < H; y++)
      for (let x = 9; x < W - 9; x++)
         set(
            p,
            x,
            y,
            y === seat + 4 ? s.blockUnder : ashlar(s, x, y, 4, 14, 6),
         );
   return { art: p, x: Math.round(W / 2), shade: [9, W - 9] };
};

const iron = (seatH: number): Piece => {
   const W = 90;
   const H = seatH + 30;
   const p = px(W, H);
   const seat = H - seatH;
   const back = seat - 28;
   for (const x of [9, W - 10])
      for (let y = back; y < seat; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
   for (let x = 9; x <= W - 9; x++) {
      set(p, x, back, IRON.edge);
      set(p, x, back + 1, IRON.mid);
      set(p, x, seat - 4, IRON.mid);
      set(p, x, seat - 3, IRON.dark);
   }
   for (let x = 11; x < W - 10; x++) {
      const m = (x - 11) % 22;
      const d = m < 11 ? m * 2 : (22 - m) * 2;
      if (d < 22) set(p, x, back + 2 + d, IRON.mid);
   }
   for (let x = 3; x < W - 3; x++) {
      set(p, x, seat, IRON.edge);
      set(p, x, seat + 1, IRON.plateHi);
      set(p, x, seat + 2, IRON.plate);
      set(p, x, seat + 3, IRON.dark);
      if (x % 6 === 3) set(p, x, seat + 2, IRON.edge);
   }
   for (const x of [8, W - 10]) {
      for (let y = seat + 4; y < H; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
      for (let i = 0; i < 10; i++)
         set(p, x + (x < W / 2 ? 2 + i : -1 - i), seat + 4 + i, IRON.dark);
      // the foot plate, bolted to the girder
      for (let i = -3; i <= 4; i++)
         set(p, x + i, H - 1, i === -3 ? IRON.edge : IRON.mid);
   }
   return { art: p, x: Math.round(W / 2), shade: [10, W - 10] };
};

const street = (seatH: number): Piece => {
   const W = 100;
   const H = seatH + 28;
   const p = px(W, H);
   const seat = H - seatH;
   const top = seat - 26;
   for (let y = top; y < seat; y++)
      for (let x = 6; x < W - 6; x++) set(p, x, y, ashlar(s, x, y, 5, 14, 7));
   for (let x = 4; x < W - 4; x++) {
      set(p, x, top - 2, s.blockTop);
      set(p, x, top - 1, s.block);
      set(p, x, top, s.blockUnder);
   }
   for (let i = 0; i < 5; i++) {
      const cx = Math.round(6 + ((W - 12) / 5) * (i + 0.5));
      const inO = lancetIn(cx, top + 10, 5, 7, seat - 2);
      for (let y = top + 1; y < seat - 1; y++)
         for (let x = cx - 6; x <= cx + 6; x++)
            if (inO(x, y))
               set(
                  p,
                  x,
                  y,
                  inO(x - 1, y) && inO(x, y - 1) ? s.soffit : s.ring[1],
               );
   }
   slab(p, 2, W - 2, seat);
   for (let y = seat + 4; y < H; y++)
      for (let x = 6; x < W - 6; x++)
         set(
            p,
            x,
            y,
            y === seat + 4 ? s.blockUnder : ashlar(s, x, y, 6, 12, 6),
         );
   for (let i = 0; i < 4; i++) {
      const cx = Math.round(6 + ((W - 12) / 4) * (i + 0.5));
      const cy = seat + 4 + Math.round((H - seat - 4) / 2);
      for (const [dx, dy] of [
         [0, -2],
         [0, 2],
         [-2, 0],
         [2, 0],
         [0, 0],
      ])
         set(p, cx + dx, cy + dy, s.soffit);
   }
   for (const [x0, dir] of [
      [3, 1],
      [W - 4, -1],
   ] as const) {
      for (let y = seat - 12; y < seat; y++) set(p, x0, y, IRON.mid);
      for (let i = 0; i < 6; i++) set(p, x0 + dir * i, seat - 12, IRON.mid);
      set(p, x0 + dir * 6, seat - 11, IRON.mid);
      set(p, x0 + dir * 6, seat - 10, IRON.edge);
      set(p, x0 + dir * 5, seat - 9, IRON.mid);
   }
   return { art: p, x: Math.round(W / 2), shade: [6, W - 6] };
};

export const paintBench = (kind: BenchKind, seat: number): Piece =>
   kind === "bridge"
      ? bridge(seat)
      : kind === "shaft"
        ? shaft(seat)
        : kind === "iron"
          ? iron(seat)
          : street(seat);

/** A stone pinnacle standing on a cornice, to lean against: a rusticated
    base, a shaft with a lit lancet, gablets, a crocketed spire. `x` is its
    left face, where a host leans. */
export const paintPinnacle = (): Piece => {
   const W = 24;
   const H = 96;
   const p = px(W, H);
   block(p, 1, W - 1, H - 12, H);
   for (let y = 34; y < H - 12; y++)
      for (let x = 5; x < W - 5; x++) {
         let c = ashlar(s, x, y, 9, 8, 5);
         if (x === 5) c = s.lit;
         else if (x >= W - 7) c = s.shade;
         set(p, x, y, c);
      }
   const inO = lancetIn(12, 52, 2, 4.8, 70);
   for (let y = 44; y <= 70; y++)
      for (let x = 9; x <= 15; x++)
         if (inO(x, y)) set(p, x, y, y < 58 ? [70, 55, 140] : [42, 156, 192]);
   for (let y = 24; y < 34; y++) {
      const hw = ((y - 24) / 10) * 8;
      for (let x = Math.floor(12 - hw); x <= Math.ceil(12 + hw); x++)
         set(p, x, y, x < 12 ? s.ring[1] : s.ring[0]);
   }
   for (let y = 2; y < 26; y++) {
      const hw = ((y - 2) / 24) * 5;
      for (let x = Math.floor(12 - hw); x <= Math.ceil(12 + hw); x++)
         set(p, x, y, x < 12 ? s.lit : s.block);
      if (y % 5 === 0) {
         set(p, Math.floor(12 - hw) - 1, y, s.blockTop);
         set(p, Math.ceil(12 + hw) + 1, y, s.block);
      }
   }
   set(p, 12, 1, s.blockTop);
   set(p, 11, 0, s.blockTop);
   set(p, 12, 0, s.lit);
   set(p, 13, 0, s.block);
   return { art: p, x: 5, shade: [1, W - 1] };
};
