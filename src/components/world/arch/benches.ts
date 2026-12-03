/* Facet's seats on the walkways (architecture; Tristan, 2026-12-02):
   every bench is a variant of the footer's bench (benchArt.ts) at its own
   size, its back redrawn for where it stands; the hosts that sit on one are
   made from the footer's seated figure, so the character is one size
   everywhere. Contact, Stats and Focus areas sit on the walkway's edge.
   Also the Skills pinnacle and the Projects forge. Every piece's last row
   stands on the walkway (sections.ts opens the rail or the cresting for it
   and lays its shadow). Pure. */

import { BENCH_ART } from "@components/layout/Footer/scenes/lantern/benchArt";
import {
   IRON_COOL as IRON,
   NEAR,
   ashlar,
   lancetIn,
   px,
   rustic,
   set,
   type Px,
   type RGB,
} from "./kit";
import { hex } from "../stone";
import { ANVIL, ANVIL_COLOURS } from "./anvilArt";

export type BenchKind = "bridge" | "shaft" | "iron";

/* Round 7 (Tristan, 2026-12-02): every bench is a variant of the footer's
   bench, at its height, and the character stays one size: the hosts that
   sit on one are made from the footer's seated figure, which sits that
   bench as it should. Contact, Stats and Focus areas sit on the walkway's
   edge instead, legs over its face, as they were drawn to sit the heading's
   ledge. */
export const BENCH_HOSTS = new Set([
   "about",
   "experience",
   "education",
   "services",
]);
/** The footer bench's seat row, from its top (benchArt.ts: the seat's top
    face), and the rows below it to the walkway. */
const SEAT_ROW = 33;
/** Where a seated host's anchor row goes, above the walkway's top row: on
    a bench, one above its seat (the footer's placing); on the edge, on it. */
export const seatFor = (id: string) =>
   BENCH_HOSTS.has(id) ? BENCH_ART.h - SEAT_ROW + 1 : 1;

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

/** The footer bench (benchArt.ts) at its own size, its back redrawn for
    where it stands: on the bridges, pointed arches like the balustrade's,
    its feet on small stone plinths; in the tower bays, a pointed arcade of
    pickets with a quatrefoil in the middle bay. */
export const paintBench = (kind: BenchKind): Piece => {
   const A = BENCH_ART;
   const pal = A.palette.map((h) => hex(h) as unknown as RGB);
   const BACK0 = 5;
   const BACK1 = 30;
   const W = A.w;
   const H = A.h;
   const p = px(W, H);
   for (let y = 0; y < A.h; y++) {
      const row = A.rows[y];
      for (let x = 0; x < W; x++) {
         const ch = row[x];
         if (ch === ".") continue;
         if (y >= BACK0 && y < BACK1 && x >= 13 && x < W - 13) continue;
         set(p, x, y, pal[ch.charCodeAt(0) - 97]);
      }
   }
   if (kind === "shaft") {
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
   } else if (kind === "iron") {
      // on the girders: a riveted lattice, like the trusses round it
      for (let x = 13; x < W - 13; x++) {
         const m = (x - 13) % 22;
         const d = m < 11 ? m : 22 - m;
         const y1 = BACK0 + 2 + Math.round(d * ((BACK1 - BACK0 - 5) / 11));
         const y2 = BACK1 - 3 - Math.round(d * ((BACK1 - BACK0 - 5) / 11));
         set(p, x, y1, pal[4]);
         set(p, x, y2, pal[3]);
      }
      for (let i = 0; i <= 4; i++) {
         const x = Math.round(13 + ((W - 26) / 4) * i);
         for (let y = BACK0; y < BACK1; y++)
            set(p, x, y, y % 4 === 1 ? pal[6] : pal[4]);
      }
      for (let x = 13; x < W - 13; x++) {
         set(p, x, BACK1 - 1, pal[4]);
         if (x % 6 === 3) set(p, x, BACK1 - 1, pal[6]);
      }
   } else {
      // four pointed arches, as in the viaduct's balustrade, on a rail
      const n = 4;
      const span = (W - 26) / n;
      for (let i = 0; i < n; i++) {
         const cx = Math.round(13 + span * (i + 0.5));
         const a = Math.floor(span / 2) - 1;
         const inR = lancetIn(cx, BACK0 + 12, a, a * 1.35, BACK1 - 1);
         const inO = lancetIn(cx, BACK0 + 12, a - 2, a * 1.35 - 2, BACK1 - 1);
         for (let y = BACK0; y < BACK1; y++)
            for (let x = cx - a; x <= cx + a; x++)
               if (inR(x, y) && !inO(x, y))
                  set(p, x, y, x < cx ? pal[5] : pal[3]);
         for (let y = BACK1 - 9; y < BACK1 - 1; y++) set(p, cx, y, pal[4]);
      }
      for (let x = 13; x < W - 13; x++) {
         set(p, x, BACK1 - 1, pal[4]);
         set(p, x, BACK1 - 2, pal[2]);
      }
      // the feet on small stone plinths (in the bench's own last rows, so
      // its seat stays at the footer bench's height)
      for (const [x0, x1] of [
         [0, 9],
         [W - 9, W],
      ] as const)
         for (let y = A.h - 3; y < H; y++)
            for (let x = x0; x < x1; x++)
               set(
                  p,
                  x,
                  y,
                  y === A.h - 3
                     ? s.blockTop
                     : x === x0
                       ? s.lit
                       : x === x1 - 1
                         ? s.shade
                         : s.block,
               );
   }
   return { art: p, x: 58, shade: [6, W - 6] };
};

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
   anvil: [number, number];
   trough: [number, number];
} => {
   const L = 170; // the anchor's x in the art
   const W = L + 118;
   const H = 112;
   const p = px(W, H);
   const ground = H - 1;
   // the smelter: stepped plinth, iron-banded firebox, sloped hood & tapered chimney
   const f0 = L - 164;
   const f1 = L - 112;
   const mx = Math.round((f0 + f1) / 2);
   const top = ground - 52;
   const hoodTop = ground - 68;

   // stepped stone plinth at the base
   for (let y = ground - 4; y <= ground; y++)
      for (let x = f0 - 2; x < f1 + 2; x++) {
         let c = rustic(s, x, y, 10, 5);
         if (y === ground - 4) c = s.blockTop;
         else if (y === ground) c = s.blockUnder;
         else if (x === f0 - 2) c = s.lit;
         else if (x === f1 + 1) c = s.shade;
         set(p, x, y, c);
      }

   // main rusticated firebox body
   for (let y = top; y < ground - 4; y++)
      for (let x = f0; x < f1; x++) {
         let c = rustic(s, x, y, 12, 7);
         if (x === f0) c = s.lit;
         else if (x === f1 - 1) c = s.shade;
         if (y === top) c = s.blockTop;
         set(p, x, y, c);
      }

   // two forged iron reinforcement straps with rivets across the firebox
   for (const bandY of [top + 2, ground - 38]) {
      for (let x = f0; x < f1; x++) {
         set(p, x, bandY, IRON.edge);
         set(p, x, bandY + 1, IRON.mid);
         set(p, x, bandY + 2, IRON.dark);
         if ((x - f0) % 8 === 3) set(p, x, bandY + 1, IRON.plateHi);
      }
   }

   // small wrought-iron draft vent left of the arch
   const vx0 = f0 + 4;
   const vx1 = f0 + 11;
   for (let y = ground - 17; y <= ground - 9; y++)
      for (let x = vx0; x <= vx1; x++) {
         const border =
            x === vx0 || x === vx1 || y === ground - 17 || y === ground - 9;
         if (border) {
            set(p, x, y, y === ground - 17 ? IRON.edge : IRON.dark);
         } else if (y % 2 === 0) {
            set(p, x, y, IRON.mid);
         } else {
            set(p, x, y, y > ground - 13 ? [114, 107, 246] : [16, 11, 20]);
         }
      }

   // arched mouth + recessed throat + textured ember coals
   const inO = lancetIn(mx, ground - 16, 9, 12, ground - 2);
   const inR = lancetIn(mx, ground - 16, 12, 15, ground - 2);
   for (let y = ground - 34; y <= ground - 2; y++)
      for (let x = mx - 13; x <= mx + 13; x++) {
         if (inO(x, y)) {
            const k = (ground - 2 - y) / 22;
            const coal = ((x * 5 + y * 3) & 7) === 0;
            const rim = !inO(x, y - 1) || !inO(x - 1, y) || !inO(x + 1, y);
            set(
               p,
               x,
               y,
               rim
                  ? IRON.dark
                  : k < 0.24
                    ? [241, 248, 251]
                    : k < 0.52
                      ? coal
                         ? [241, 248, 251]
                         : [4, 198, 243]
                      : k < 0.8
                        ? coal
                           ? [4, 198, 243]
                           : [114, 107, 246]
                        : [42, 33, 80],
            );
         } else if (inR(x, y)) set(p, x, y, y % 4 < 2 ? s.ring[1] : s.ring[0]);
      }

   // projecting hearth sill
   for (let x = mx - 15; x <= mx + 15; x++) {
      set(p, x, ground - 2, Math.abs(x - mx) < 8 ? s.lit : s.blockTop);
      set(p, x, ground - 1, s.block);
      set(p, x, ground, s.blockUnder);
   }

   // sloped corbeled hood tapering to the chimney neck
   for (let y = hoodTop; y < top; y++) {
      const t = (top - y) / (top - hoodTop);
      const half = Math.round(25 - t * 14);
      const x0 = mx - half;
      const x1 = mx + half;
      for (let x = x0; x <= x1; x++) {
         let c = rustic(s, x, y, 10, 4);
         if (x === x0) c = s.lit;
         else if (x === x1) c = s.shade;
         if (y <= hoodTop + 2) {
            c =
               y === hoodTop
                  ? IRON.edge
                  : y === hoodTop + 1
                    ? IRON.mid
                    : IRON.dark;
            if ((x - x0) % 6 === 2 && y === hoodTop + 1) c = IRON.plateHi;
         }
         set(p, x, y, c);
      }
   }

   // tiered chimney with iron strapping collars and crenellated cap
   const c0 = mx - 8;
   const c1 = mx + 8;
   const cTop = 4;
   for (let y = cTop; y < hoodTop; y++) {
      const flare = y >= hoodTop - 6 ? 1 : 0;
      for (let x = c0 - flare; x < c1 + flare; x++) {
         const ash = ashlar(s, x, y, 8, 8, 4);
         let c = ash;
         if (x === c0 - flare) c = s.lit;
         else if (x === c1 + flare - 1) c = s.shade;
         else if (y < cTop + 9) {
            c = [
               Math.max(12, Math.round(ash[0] * 0.72)),
               Math.max(14, Math.round(ash[1] * 0.72)),
               Math.max(22, Math.round(ash[2] * 0.78)),
            ];
         }
         set(p, x, y, c);
      }
      if (y === 18 || y === 30) {
         for (let x = c0 - 1; x <= c1; x++) {
            set(p, x, y, IRON.edge);
            set(p, x, y + 1, IRON.dark);
         }
         set(p, mx, y, IRON.plateHi);
      }
   }
   for (let x = c0 - 3; x < c1 + 3; x++) {
      const ventGap = Math.abs(x - mx) <= 3;
      set(p, x, cTop, ventGap ? IRON.dark : s.blockTop);
      set(p, x, cTop + 1, s.block);
      set(p, x, cTop + 2, s.blockUnder);
   }
   for (let x = c0 - 2; x < c1 + 2; x++) {
      set(p, x, cTop + 3, IRON.dark);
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
      anvil: [L - 8, ground - 26],
      trough: [t0 + 4, ground - 13],
   };
};
