/* Facet's seats on the structures (architecture, round 5; Tristan,
   2026-12-02): a bench where a host sits, each made of its zone's own
   stuff, in the spirit of the city benches Tristan pointed to, drawn here:

   - bridge (the viaducts): a stone bench, carved scroll ends, an iron back
     of three pointed arches, as a parapet bench on a bridge deck;
   - shaft (the tower bays): a choir stall in dark oak and iron, a tall back
     of blind lancets, end boards with crocketed tops;
   - iron (the girders): a riveted plate seat on angle-iron legs, a lattice
     back, bolted to the girder;
   - street (Contact): a low stone bench, its back a blind arcade in relief,
     iron scrolls for arms.

   And where a host stands against something (Skills leans), a stone
   pinnacle on the cornice. Each piece stands on its walkway's top row (the
   art's last row); the seat's top is SEAT rows above it, where the seated
   poses' feet reach the walkway. Pure. */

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
   type RGB,
} from "./kit";

export type BenchKind = "bridge" | "shaft" | "iron" | "street";

/** The seat's top above the walkway, by host: where each seated pose's
    lowest pixel (its feet, or About's sketchbook strap) comes to rest on
    the walkway (measured from the sheets, 2026-12-02). */
export const SEAT: Record<string, number> = {
   about: 52,
   experience: 37,
   education: 39,
   services: 39,
   stats: 36,
   contact: 37,
};
export const seatFor = (id: string) => SEAT[id] ?? 38;

const s = NEAR;
const OAK = {
   hi: [74, 63, 51] as RGB,
   mid: [58, 49, 41] as RGB,
   low: [42, 36, 30] as RGB,
   dark: [29, 25, 21] as RGB,
};

export interface Piece {
   art: Px;
   /** the seat's (or the lean's) x in the art: where the host's anchor goes */
   x: number;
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
/** A shadow on the walkway under the seat. */
const shadow = (p: Px, x0: number, x1: number) => {
   for (let x = x0; x < x1; x++) set(p, x, p.h - 1, sc(s.blockUnder, 0.7));
};

const bridge = (SEAT: number): Piece => {
   const W = 92;
   const H = SEAT + 34;
   const p = px(W, H);
   const seat = H - 1 - SEAT;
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
      for (let y = seat - 28; y < seat - 2; y++)
         if (inO(cx, y) && y > seat - 12) set(p, cx, y, IRON.dark);
   }
   // the scroll ends
   for (const [x0, x1, lit] of [
      [0, 11, true],
      [W - 11, W, false],
   ] as const) {
      block(p, x0, x1, seat - 6, H - 1);
      for (let y = seat - 9; y < seat - 6; y++)
         for (let x = x0 + 2; x < x1 - 2; x++)
            set(p, x, y, y === seat - 9 ? s.blockTop : s.block);
      const cx = Math.round((x0 + x1) / 2);
      set(p, cx, seat - 3, s.joint);
      set(p, cx - 1, seat - 2, s.joint);
      set(p, cx + 1, seat - 2, s.joint);
      set(p, cx, seat - 1, s.joint);
      if (!lit)
         for (let y = seat - 6; y < H - 1; y++) set(p, x1 - 1, y, s.shade);
   }
   slab(p, 8, W - 8, seat);
   block(p, Math.round(W / 2) - 7, Math.round(W / 2) + 7, seat + 4, H - 1);
   shadow(p, 11, W - 11);
   return { art: p, x: Math.round(W / 2) };
};

const shaft = (SEAT: number): Piece => {
   const W = 96;
   const H = SEAT + 58;
   const p = px(W, H);
   const seat = H - 1 - SEAT;
   const top = seat - 44;
   // the back: oak boards, three blind lancets
   for (let y = top; y < seat; y++)
      for (let x = 7; x < W - 7; x++)
         set(p, x, y, (x - 7) % 9 === 0 ? OAK.low : OAK.mid);
   for (let x = 7; x < W - 7; x++) {
      set(p, x, top, OAK.hi);
      set(p, x, top + 1, OAK.dark);
   }
   const span = (W - 14) / 3;
   for (let i = 0; i < 3; i++) {
      const cx = Math.round(7 + span * (i + 0.5));
      const a = Math.floor(span / 2) - 4;
      const inO = lancetIn(cx, top + 14, a, a * 1.6, seat - 4);
      for (let y = top + 3; y < seat - 3; y++)
         for (let x = cx - a - 1; x <= cx + a + 1; x++) {
            if (inO(x, y))
               set(p, x, y, inO(x - 1, y) && inO(x, y - 1) ? OAK.dark : OAK.hi);
         }
   }
   // the end boards, crocketed, a trefoil cut low down
   for (const [x0, lit] of [
      [0, true],
      [W - 7, false],
   ] as const) {
      const peak = top - 12;
      for (let y = peak; y < H - 1; y++)
         for (let x = x0; x < x0 + 7; x++) {
            const fromTop = y - peak;
            const half = fromTop < 8 ? fromTop / 2 : 4;
            if (Math.abs(x - (x0 + 3)) > half) continue;
            let c =
               x === x0
                  ? lit
                     ? OAK.hi
                     : OAK.mid
                  : x === x0 + 6
                    ? OAK.dark
                    : OAK.mid;
            if (y > seat + 12 && y < seat + 22 && Math.abs(x - (x0 + 3)) <= 1)
               c = OAK.dark;
            set(p, x, y, c);
         }
      set(p, x0 + 3, peak - 1, IRON.edge);
      for (const cy of [peak + 4, peak + 9]) {
         set(p, x0 - 1, cy, OAK.hi);
         set(p, x0 + 7, cy + 1, OAK.mid);
      }
   }
   // the seat and its apron
   for (let x = 4; x < W - 4; x++) {
      set(p, x, seat, OAK.hi);
      set(p, x, seat + 1, OAK.mid);
      set(p, x, seat + 2, OAK.low);
      set(p, x, seat + 3, OAK.dark);
      for (let y = seat + 4; y < seat + 10; y++)
         set(
            p,
            x,
            y,
            (x % 8 === 4 && y === seat + 6) || y === seat + 9
               ? OAK.dark
               : OAK.low,
         );
   }
   shadow(p, 7, W - 7);
   return { art: p, x: Math.round(W / 2) };
};

const iron = (SEAT: number): Piece => {
   const W = 90;
   const H = SEAT + 32;
   const p = px(W, H);
   const seat = H - 1 - SEAT;
   const back = seat - 28;
   // posts and lattice back
   for (const x of [9, W - 10])
      for (let y = back; y < H - 1; y++) {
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
      set(p, x, seat - 5 - d, IRON.dark);
   }
   // the plate seat, riveted
   for (let x = 3; x < W - 3; x++) {
      set(p, x, seat, IRON.edge);
      set(p, x, seat + 1, IRON.plateHi);
      set(p, x, seat + 2, IRON.plate);
      set(p, x, seat + 3, IRON.dark);
      if (x % 6 === 3) set(p, x, seat + 2, IRON.edge);
   }
   // angle-iron legs, braced
   for (const x of [12, W - 13]) {
      for (let y = seat + 4; y < H - 1; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
      for (let i = 0; i < 12; i++)
         set(p, x + (x < W / 2 ? 2 + i : -1 - i), seat + 4 + i, IRON.dark);
      for (let i = -2; i <= 3; i++) set(p, x + i, H - 2, IRON.mid);
      set(p, x - 2, H - 2, IRON.edge);
   }
   shadow(p, 10, W - 10);
   return { art: p, x: Math.round(W / 2) };
};

const street = (SEAT: number): Piece => {
   const W = 100;
   const H = SEAT + 30;
   const p = px(W, H);
   const seat = H - 1 - SEAT;
   const top = seat - 26;
   // the back: dressed stone, a blind arcade in relief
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
   // the front: a carved apron of quatrefoils on two plinths
   for (let y = seat + 4; y < H - 1; y++)
      for (let x = 6; x < W - 6; x++) {
         let c = ashlar(s, x, y, 6, 12, 6);
         if (y === seat + 4) c = s.blockUnder;
         set(p, x, y, c);
      }
   for (let i = 0; i < 4; i++) {
      const cx = Math.round(6 + ((W - 12) / 4) * (i + 0.5));
      const cy = seat + 4 + Math.round((H - 1 - seat - 4) / 2);
      for (const [dx, dy] of [
         [0, -2],
         [0, 2],
         [-2, 0],
         [2, 0],
         [0, 0],
      ])
         set(p, cx + dx, cy + dy, s.soffit);
   }
   // iron scrolls for arms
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
   shadow(p, 6, W - 6);
   return { art: p, x: Math.round(W / 2) };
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
   return { art: p, x: 5 };
};
