/* Facet's seats on the walkways (architecture, round 5; Tristan,
   2026-12-02): benches first, built as real benches to the footer bench's
   proportions (its seat about a quarter of Facet's height up, a seat top
   you can see, wide enough for two), and Facet's seated poses made to sit
   on them (tools/facet/gs_build.py shortens the shins, so the feet rest on
   the walkway). Stone or iron, each of its zone's own make:

   - bridge (the viaducts): a stone slab on two carved end blocks that rise
     into arms, an iron back of pointed arches;
   - shaft (the tower bays): a variant of the footer's wrought-iron bench,
     its back a pointed arcade of pickets instead of heart scrolls;
   - iron (the girders): a riveted plate seat on angle-iron legs, braced,
     a lattice back, arms;
   - street (Contact): a stone bench, its back a blind arcade in relief,
     iron scrolls for arms.

   And where a host leans (Skills), a stone pinnacle on the cornice. Every
   piece's last row stands directly on the walkway (sections.ts opens the
   rail or the cresting for it and lays its shadow). `seat` is the seat's
   front edge above the walkway, `depth` the rows of seat top behind it.
   Pure. */

import { BENCH_ART } from "@components/layout/Footer/scenes/lantern/benchArt";
import {
   IRON_COOL as IRON,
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
import { hex } from "../stone";
import { ANVIL, ANVIL_COLOURS } from "./anvilArt";

export type BenchKind = "bridge" | "shaft" | "iron" | "street";

/** Where each seated host's feet are, below its anchor (its hips' row on
    the seat's front edge), measured from the sheets. */
export const SEAT: Record<string, number> = {
   about: 29,
   experience: 29,
   education: 29,
   services: 29,
   stats: 36,
   contact: 37,
};
export const seatFor = (id: string) => SEAT[id] ?? 29;
/** How far below its anchor a seated pose's hips rest (the older poses,
    drawn for sitting on a ledge, anchor at the top of the thighs). */
const HIP: Record<string, number> = { contact: 10, stats: 8 };
/** The bench's seat front above the walkway, for a host. */
export const benchSeatFor = (id: string) => seatFor(id) - (HIP[id] ?? 0);
/** Rows of seat top behind the front edge: Stats rests a hand on it. */
export const depthFor = (id: string) => (id === "stats" ? 9 : 7);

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

/** A stone seat: its top (lit toward the front, joints across), its front
    face, x0..x1. */
const stoneSeat = (
   p: Px,
   x0: number,
   x1: number,
   back: number,
   front: number,
) => {
   for (let y = back; y < front; y++)
      for (let x = x0; x < x1; x++) {
         const k = (y - back) / Math.max(1, front - back);
         let c: RGB = k > 0.7 ? s.lit : k > 0.3 ? s.blockTop : s.block;
         if ((x - x0) % 30 === 29) c = s.joint;
         set(p, x, y, c);
      }
   for (let x = x0 - 1; x <= x1; x++) {
      set(p, x, front, s.blockTop);
      set(p, x, front + 1, s.block);
      set(p, x, front + 2, s.block);
      set(p, x, front + 3, s.blockUnder);
   }
};

const bridge = (seatH: number, depth: number): Piece => {
   const W = 112;
   const back = 24;
   const H = seatH + depth + back + 2;
   const p = px(W, H);
   const front = H - seatH;
   const seatBack = front - depth;
   // the iron back: posts, rails, four pointed arches
   const bt = seatBack - back;
   for (let y = bt; y < seatBack; y++) {
      set(p, 12, y, IRON.mid);
      set(p, 13, y, IRON.dark);
      set(p, W - 14, y, IRON.mid);
      set(p, W - 13, y, IRON.dark);
   }
   for (let x = 12; x <= W - 13; x++) {
      set(p, x, bt, IRON.edge);
      set(p, x, bt + 1, IRON.mid);
      set(p, x, seatBack - 1, IRON.dark);
   }
   const span = (W - 26) / 4;
   for (let i = 0; i < 4; i++) {
      const cx = Math.round(13 + span * (i + 0.5));
      const a = Math.floor(span / 2) - 2;
      const inO = lancetIn(cx, bt + 12, a, a * 1.4, seatBack - 2);
      const inR = lancetIn(cx, bt + 12, a + 1, a * 1.4 + 1, seatBack - 2);
      for (let y = bt + 2; y < seatBack - 1; y++)
         for (let x = cx - a - 1; x <= cx + a + 1; x++)
            if (inR(x, y) && !inO(x, y)) set(p, x, y, IRON.mid);
   }
   // the seat, then the end blocks rising into arms
   stoneSeat(p, 8, W - 8, seatBack, front);
   for (let y = front + 4; y < H; y++)
      for (let x = 10; x < W - 10; x++) set(p, x, y, sc(s.soffit, 0.8));
   for (const [x0, x1] of [
      [0, 11],
      [W - 11, W],
   ] as const) {
      block(p, x0, x1, seatBack - 8, H);
      const cx = Math.round((x0 + x1) / 2);
      for (const [dx, dy] of [
         [0, -5],
         [-1, -4],
         [1, -4],
         [0, -3],
      ])
         set(p, cx + dx, seatBack + dy, s.joint);
   }
   return { art: p, x: Math.round(W / 2), shade: [11, W - 11] };
};

/** The footer bench, its back redrawn: a pointed arcade of iron pickets
    (and a quatrefoil in the middle bay) for its heart scrolls; its legs
    stretched or squeezed to `seatH`. */
const shaft = (seatH: number): Piece => {
   const A = BENCH_ART;
   const pal = A.palette.map((h) => hex(h) as unknown as RGB);
   const BACK0 = 5;
   const BACK1 = 30;
   const SEAT_FRONT = 37; // the seat's front edge in the art
   const legs = A.h - 1 - SEAT_FRONT;
   const W = A.w;
   const H = SEAT_FRONT + seatH;
   const p = px(W, H);
   const rowFor = (y: number) => {
      if (y <= SEAT_FRONT) return y;
      const t = (y - SEAT_FRONT) / Math.max(1, H - 1 - SEAT_FRONT);
      return SEAT_FRONT + Math.round(t * legs);
   };
   for (let y = 0; y < H; y++) {
      const row = A.rows[rowFor(y)];
      for (let x = 0; x < W; x++) {
         const ch = row[x];
         if (ch === ".") continue;
         if (y >= BACK0 && y < BACK1 && x >= 13 && x < W - 13) continue;
         set(p, x, y, pal[ch.charCodeAt(0) - 97]);
      }
   }
   const n = 9;
   const span = (W - 26) / n;
   for (let i = 0; i <= n; i++) {
      const x = Math.round(13 + span * i);
      for (let y = BACK0 + 6; y < BACK1; y++) {
         set(p, x, y, pal[3]);
         set(p, x + 1, y, pal[5]);
      }
   }
   for (let i = 0; i < n; i++) {
      const cx = Math.round(13 + span * (i + 0.5)) + 1;
      const a = Math.floor(span / 2);
      const inR = lancetIn(cx, BACK0 + 9, a, a * 1.5, BACK1);
      const inO = lancetIn(cx, BACK0 + 9, a - 1, a * 1.5 - 1, BACK1);
      for (let y = BACK0; y < BACK0 + 10; y++)
         for (let x = cx - a; x <= cx + a; x++)
            if (inR(x, y) && !inO(x, y))
               set(p, x, y, y < BACK0 + 4 ? pal[5] : pal[4]);
      if (i === Math.floor(n / 2)) {
         const cy = BACK0 + 17;
         for (const [dx, dy] of [
            [0, -3],
            [-3, 0],
            [3, 0],
            [0, 3],
         ])
            for (const [ex, ey] of [
               [0, 0],
               [1, 0],
               [0, 1],
               [-1, 0],
               [0, -1],
            ])
               set(p, cx + dx + ex, cy + dy + ey, pal[5]);
         set(p, cx, cy, pal[6]);
      }
   }
   for (let x = 13; x < W - 13; x++) set(p, x, BACK1 - 3, pal[4]);
   return { art: p, x: Math.round(W / 2), shade: [6, W - 6] };
};

const iron = (seatH: number, depth: number): Piece => {
   const W = 104;
   const back = 24;
   const H = seatH + depth + back + 2;
   const p = px(W, H);
   const front = H - seatH;
   const seatBack = front - depth;
   const bt = seatBack - back;
   for (const x of [8, W - 10])
      for (let y = bt; y < seatBack; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
   for (let x = 8; x <= W - 9; x++) {
      set(p, x, bt, IRON.edge);
      set(p, x, bt + 1, IRON.mid);
      set(p, x, seatBack - 2, IRON.mid);
      set(p, x, seatBack - 1, IRON.dark);
   }
   for (let x = 10; x < W - 10; x++) {
      const m = (x - 10) % 20;
      const d = m < 10 ? m * 2 : (20 - m) * 2;
      if (bt + 2 + d < seatBack - 2) set(p, x, bt + 2 + d, IRON.mid);
   }
   // the seat top: riveted plates, lit toward the front
   for (let y = seatBack; y < front; y++)
      for (let x = 4; x < W - 4; x++) {
         let c: RGB =
            y >= front - 2
               ? IRON.edge
               : (x - 4) % 24 === 23
                 ? IRON.dark
                 : IRON.plateHi;
         if ((y === seatBack + 1 || y === front - 3) && x % 8 === 4)
            c = IRON.edge;
         set(p, x, y, c);
      }
   for (let x = 3; x < W - 3; x++) {
      set(p, x, front, IRON.mid);
      set(p, x, front + 1, IRON.plate);
      set(p, x, front + 2, IRON.dark);
   }
   for (const [x0, dir] of [
      [3, 1],
      [W - 4, -1],
   ] as const) {
      for (let i = 0; i < 9; i++) set(p, x0 + dir * i, seatBack - 9, IRON.mid);
      for (let y = seatBack - 9; y < front; y++) set(p, x0, y, IRON.mid);
   }
   for (const x of [7, W - 9]) {
      for (let y = front + 3; y < H; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
      for (let i = 0; i < Math.min(10, seatH - 6); i++)
         set(p, x + (x < W / 2 ? 2 + i : -1 - i), front + 3 + i, IRON.dark);
      for (let i = -3; i <= 4; i++)
         set(p, x + i, H - 1, i === -3 ? IRON.edge : IRON.mid);
   }
   return { art: p, x: Math.round(W / 2), shade: [8, W - 8] };
};

const street = (seatH: number, depth: number): Piece => {
   const W = 108;
   const back = 22;
   const H = seatH + depth + back + 4;
   const p = px(W, H);
   const front = H - seatH;
   const seatBack = front - depth;
   const top = seatBack - back;
   for (let y = top; y < seatBack; y++)
      for (let x = 6; x < W - 6; x++) set(p, x, y, ashlar(s, x, y, 5, 14, 7));
   for (let x = 4; x < W - 4; x++) {
      set(p, x, top - 2, s.blockTop);
      set(p, x, top - 1, s.block);
      set(p, x, top, s.blockUnder);
   }
   for (let i = 0; i < 5; i++) {
      const cx = Math.round(6 + ((W - 12) / 5) * (i + 0.5));
      const inO = lancetIn(cx, top + 9, 5, 7, seatBack - 2);
      for (let y = top + 1; y < seatBack - 1; y++)
         for (let x = cx - 6; x <= cx + 6; x++)
            if (inO(x, y))
               set(
                  p,
                  x,
                  y,
                  inO(x - 1, y) && inO(x, y - 1) ? s.soffit : s.ring[1],
               );
   }
   stoneSeat(p, 3, W - 3, seatBack, front);
   for (let y = front + 4; y < H; y++)
      for (let x = 6; x < W - 6; x++)
         set(
            p,
            x,
            y,
            y === front + 4 ? s.blockUnder : ashlar(s, x, y, 6, 12, 6),
         );
   for (let i = 0; i < 4; i++) {
      const cx = Math.round(6 + ((W - 12) / 4) * (i + 0.5));
      const cy = front + 4 + Math.round((H - front - 4) / 2);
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
      [2, 1],
      [W - 3, -1],
   ] as const) {
      for (let y = seatBack - 10; y < front; y++) set(p, x0, y, IRON.mid);
      for (let i = 0; i < 7; i++) set(p, x0 + dir * i, seatBack - 10, IRON.mid);
      set(p, x0 + dir * 7, seatBack - 9, IRON.mid);
      set(p, x0 + dir * 7, seatBack - 8, IRON.edge);
      set(p, x0 + dir * 6, seatBack - 7, IRON.mid);
   }
   return { art: p, x: Math.round(W / 2), shade: [6, W - 6] };
};

export const paintBench = (kind: BenchKind, seat: number, depth = 7): Piece =>
   kind === "bridge"
      ? bridge(seat, depth)
      : kind === "shaft"
        ? shaft(seat)
        : kind === "iron"
          ? iron(seat, depth)
          : street(seat, depth);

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

/** An outdoor forge on the Projects cornice (Tristan, 2026-12-02): the
    city's anvil where the host kneels (anvilArt.ts, pixel for pixel where
    the sprite's is, so it stays when Facet is away), a stone smelter with
    an arched mouth and a chimney left of it, an iron tool rack and a stone
    quench trough right of it. Its fire and smoke move (SectionArch.tsx,
    lantern.css); `fire` and `smoke` say where, in the art. */
export const paintForge = (): Piece & {
   fire: [number, number];
   smoke: [number, number];
} => {
   const L = 170; // the anchor's x in the art
   const W = L + 118;
   const H = 112;
   const p = px(W, H);
   const ground = H - 1;
   // the smelter: a rusticated body, chamfered shoulders, an arched mouth
   const f0 = L - 164;
   const f1 = L - 112;
   const top = ground - 56;
   for (let y = top; y <= ground; y++)
      for (let x = f0; x < f1; x++) {
         const ch = Math.max(0, 6 - (y - top));
         if (x < f0 + ch || x >= f1 - ch) continue;
         let c = rustic(s, x, y, 12, 7);
         if (x === f0 + ch) c = s.lit;
         else if (x === f1 - ch - 1) c = s.shade;
         if (y === top) c = s.blockTop;
         set(p, x, y, c);
      }
   const mx = Math.round((f0 + f1) / 2);
   const inO = lancetIn(mx, ground - 16, 9, 12, ground - 2);
   const inR = lancetIn(mx, ground - 16, 12, 15, ground - 2);
   for (let y = ground - 34; y <= ground; y++)
      for (let x = mx - 13; x <= mx + 13; x++) {
         if (inO(x, y)) {
            // the fire's bed: embers in the city's prism light
            const k = (ground - 2 - y) / 22;
            set(
               p,
               x,
               y,
               k < 0.25
                  ? [241, 248, 251]
                  : k < 0.5
                    ? [4, 198, 243]
                    : k < 0.8
                      ? [114, 107, 246]
                      : [42, 33, 80],
            );
         } else if (inR(x, y)) set(p, x, y, y % 4 < 2 ? s.ring[1] : s.ring[0]);
      }
   for (let x = mx - 14; x <= mx + 14; x++) {
      set(p, x, ground - 1, s.blockTop);
      set(p, x, ground, s.blockUnder);
   }
   // the chimney
   const c0 = mx - 8;
   const c1 = mx + 8;
   const cTop = 4;
   for (let y = cTop; y < top; y++)
      for (let x = c0; x < c1; x++)
         set(
            p,
            x,
            y,
            x === c0
               ? s.lit
               : x === c1 - 1
                 ? s.shade
                 : ashlar(s, x, y, 8, 8, 4),
         );
   for (let x = c0 - 2; x < c1 + 2; x++) {
      set(p, x, cTop, s.blockTop);
      set(p, x, cTop + 1, s.block);
      set(p, x, cTop + 2, s.blockUnder);
   }
   // the tool rack: two posts, a bar, tongs and a hammer hung from it
   const r0 = L + 34;
   for (const x of [r0, r0 + 20])
      for (let y = ground - 30; y <= ground; y++) {
         set(p, x, y, IRON.mid);
         set(p, x + 1, y, IRON.dark);
      }
   for (let x = r0; x <= r0 + 21; x++) {
      set(p, x, ground - 30, IRON.edge);
      set(p, x, ground - 29, IRON.mid);
   }
   for (const [x, len] of [
      [r0 + 5, 16],
      [r0 + 9, 13],
      [r0 + 14, 18],
   ] as const) {
      for (let y = ground - 28; y < ground - 28 + len; y++)
         set(p, x, y, IRON.mid);
      set(p, x - 1, ground - 28 + len, IRON.edge);
      set(p, x + 1, ground - 28 + len, IRON.mid);
   }
   for (let x = r0 + 16; x <= r0 + 19; x++)
      for (let y = ground - 12; y < ground - 9; y++) set(p, x, y, IRON.plateHi);
   // the quench trough: stone, dark water with a glint
   const t0 = L + 62;
   const t1 = L + 112;
   for (let y = ground - 14; y <= ground; y++)
      for (let x = t0; x < t1; x++) {
         let c = rustic(s, x, y, 10, 5);
         if (y === ground - 14) c = s.blockTop;
         else if (x === t0) c = s.lit;
         else if (x === t1 - 1) c = s.shade;
         set(p, x, y, c);
      }
   for (let x = t0 + 2; x < t1 - 2; x++) {
      set(p, x, ground - 13, [18, 40, 60]);
      if (x % 9 === 3) set(p, x, ground - 13, [42, 156, 192]);
   }
   // the anvil
   const pal = ANVIL_COLOURS.map((h) => hex(h) as unknown as RGB);
   for (const [dx, dy, c] of ANVIL) set(p, L + dx, ground + 1 + dy, pal[c]);
   return {
      art: p,
      x: L,
      shade: [f0, t1],
      fire: [mx, ground - 8],
      smoke: [mx, cTop],
   };
};
