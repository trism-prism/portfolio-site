/* The sections built into the city (architecture spec, round 5): every
   section is a structure on the page layer, full width, past the screen's
   edges. Painters here, pure; SectionArch.tsx shows them.

   - viaduct (Bridges): coping, iron balustrade and pedestals with lamp
     standards above the wall; pointed arches below it, open onto the city.
   - bay (Shafts, Street): a cornice with iron cresting above; a
     stringcourse and a corbel table below.
   - iron (Foundations): a plate girder on a lattice truss above, a truss
     below; no wall, the city behind.

   The wall between is a band tile (articulated ashlar at the sides, quiet
   behind the content: joints at low contrast, faded sideways only, so no
   edge ever shows) and, where the margins are wide, bays of lit lancets
   with lanterns on the pilasters. Cards and headings sit in 9-slice frames
   (frames()). */

import {
   FOG,
   INSET,
   INSET_TABLET,
   IRON,
   NEAR,
   TAG,
   archRise,
   ashlar,
   bracket,
   clearPx,
   crest,
   get,
   hang,
   lampStandard,
   lampStandardHeight,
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
   type Px,
   type RGB,
} from "./kit";
import { bayer } from "../stone";

export type ArchKind = "viaduct" | "bay" | "iron";

/** Which structure carries each section, by where it falls in the descent. */
export const ARCH_KIND: Record<string, ArchKind> = {
   about: "viaduct",
   experience: "viaduct",
   education: "bay",
   skills: "bay",
   projects: "bay",
   achievements: "bay",
   services: "iron",
   stats: "iron",
   news: "iron",
   contact: "bay",
};

/** The pilaster at each edge of the content field. */
export const PILASTER = 14;
/** The quiet field reaches this far past the content on each side. */
export const FIELD_PAD = 28;
/** The bays' storey: a lancet pair a storey, a lantern every other one. */
export const BAY_PERIOD = 200;
const BAND_H = 32;
const FADE = 56;

/** The field's edges in a section `w` wide whose content is `content` wide. */
export const fieldOf = (w: number, content: number) => {
   const fw = Math.min(w, content + FIELD_PAD * 2);
   const x0 = Math.round((w - fw) / 2);
   return { x0, x1: x0 + fw, margin: x0 };
};

/* ---------- the wall ---------- */

const quietOf = (c: RGB, base: RGB) => mix(c, base, 0.72);

/** The wall's band: `w` wide, BAND_H tall, to repeat down the section. */
export const paintWallBand = (w: number, content: number): Px => {
   const p = px(w, BAND_H);
   const s = NEAR;
   const { x0, x1, margin } = fieldOf(w, content);
   const base = sc(s.stone[0], 0.92);
   const pil = margin >= PILASTER + 8;
   for (let y = 0; y < BAND_H; y++)
      for (let x = 0; x < w; x++) {
         const c = ashlar(s, x, y, 1);
         // quietness: 0 in the margins, 1 inside the field, dithered between
         const k = Math.max(
            0,
            Math.min(1, (x - (x0 - 8)) / FADE, (x1 + 8 - x) / FADE),
         );
         set(p, x, y, bayer(x, y) < k * 0.999 ? quietOf(c, base) : c);
      }
   if (pil)
      for (const [px0, lit] of [
         [x0 - PILASTER, true],
         [x1, false],
      ] as const)
         for (let y = 0; y < BAND_H; y++)
            for (let i = 0; i < PILASTER; i++) {
               let c = ashlar(s, px0 + i, y, 6, PILASTER, 8);
               if (i === 0) c = lit ? s.lit : sc(s.lit, 0.85);
               else if (i === 1) c = mix(s.lit, c, 0.5);
               else if (i >= PILASTER - 2) c = s.shade;
               set(p, px0 + i, y, c);
            }
   return p;
};

/** One margin's bays, `bw` wide (the margin less its pilaster), two
    storeys tall: a lancet pair under a relieving arch a storey, a lantern
    on the pilaster in the first. `side` -1 is the left margin. */
export const paintBays = (
   bw: number,
   side: -1 | 1,
   xOff = 0,
): { art: Px; lamps: Lamp[] } => {
   const H = BAY_PERIOD * 2;
   const p = px(bw, H);
   const s = NEAR;
   for (let y = 0; y < H; y++)
      for (let x = 0; x < bw; x++) set(p, x, y, ashlar(s, x + xOff, y, 1));
   const lamps: Lamp[] = [];
   for (let k = 0; k < 2; k++) {
      const y0 = k * BAY_PERIOD;
      stringcourse(p, s, 0, bw, y0 + 2);
      if (bw >= 44) {
         const a = bw >= 90 ? 4 : 3;
         const cx = Math.round(bw / 2);
         relieving(p, s, cx, y0 + 64, y0 + 168, 2, a);
      }
   }
   if (bw >= 120) {
      // the lantern hangs from the pilaster's face, out over the bay
      const wall = side < 0 ? bw - 1 : 0;
      const hook = bracket(p, wall, 92, side < 0 ? -1 : 1, 16);
      const g = hang(p, hook, 94, 3);
      lamps.push({ x: g.x, y: g.y, r: 70 });
   }
   light(p, lamps);
   return { art: p, lamps };
};

/* ---------- frames ---------- */

export interface Frame {
   art: Px;
   /** the border's width in px (and the 9-slice's inset) */
   width: number;
}

/** A recessed panel's moulded stone frame: a 9-slice, `fw` wide, its edges
    `seg` long (joints between). */
export const paintStoneFrame = (fw = 6, seg = 16): Frame => {
   const n = fw * 2 + seg;
   const p = px(n, n);
   const s = NEAR;
   for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
         const dl = x;
         const dr = n - 1 - x;
         const dt = y;
         const db = n - 1 - y;
         const d = Math.min(dl, dr, dt, db);
         if (d >= fw) continue;
         const tl = Math.min(dl, dt) <= Math.min(dr, db);
         let c: RGB;
         if (d === 0) c = s.joint;
         else if (d < fw - 3)
            c = tl
               ? d === 1
                  ? s.blockTop
                  : s.block
               : d === fw - 4
                 ? s.blockUnder
                 : s.plinth;
         else if (d === fw - 3) c = tl ? s.ring[1] : s.blockUnder;
         else if (d === fw - 2) c = tl ? s.blockUnder : s.ring[0];
         else c = tl ? sc(INSET, 0.6) : sc(s.ring[0], 0.9);
         // joints across the moulding, mid-edge
         const along = dt === d || db === d ? x : y;
         if (d >= 1 && d < fw - 1 && along === fw + seg - 1) c = s.joint;
         set(p, x, y, c);
      }
   return { art: p, width: fw };
};

/** A riveted iron frame (Foundations): a 9-slice, rivets every `seg`. */
export const paintIronFrame = (fw = 6, seg = 10): Frame => {
   const n = fw * 2 + seg;
   const p = px(n, n);
   for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
         const d = Math.min(x, n - 1 - x, y, n - 1 - y);
         if (d >= fw) continue;
         const tl = Math.min(x, y) <= Math.min(n - 1 - x, n - 1 - y);
         let c: RGB =
            d === 0 || d === fw - 1
               ? IRON.dark
               : d === 1
                 ? tl
                    ? IRON.edge
                    : IRON.mid
                 : IRON.mid;
         const along = Math.min(x, n - 1 - x) === d ? y : x;
         if (d === 3 && along === fw + Math.floor(seg / 2)) c = IRON.edge;
         if (
            d === 3 &&
            Math.min(x, n - 1 - x) === 3 &&
            Math.min(y, n - 1 - y) === 3
         )
            c = IRON.edge;
         set(p, x, y, c);
      }
   return { art: p, width: fw };
};

/** The inscription tablet's frame: the stone frame, heavier. */
export const paintTabletFrame = (): Frame => paintStoneFrame(8, 16);

export const INSET_CSS = `rgb(${INSET.join(" ")})`;
export const INSET_TABLET_CSS = `rgb(${INSET_TABLET.join(" ")})`;

/* ---------- caps above and below ---------- */

export interface Cap {
   art: Px;
   lamps: Lamp[];
   /** rows of the art above the section's box (top caps) or below it */
   reach: number;
}

const pedestal = (p: Px, cx: number, top: number, bottom: number) => {
   const s = NEAR;
   for (let y = top; y < bottom; y++)
      for (let x = cx - 9; x <= cx + 9; x++)
         set(
            p,
            x,
            y,
            y === top
               ? s.blockTop
               : y === top + 1
                 ? s.block
                 : x === cx - 9
                   ? s.lit
                   : x === cx + 9
                     ? s.shade
                     : rustic(s, x, y, 9, 5),
         );
};

/** Above a viaduct: lamp standards on pedestals over the field's edges, an
    iron balustrade between, the coping on the section's top edge. */
export const paintViaductTop = (
   w: number,
   content: number,
   phone: boolean,
): Cap => {
   const shaft = phone ? 14 : 24;
   const lampH = lampStandardHeight(shaft, !phone);
   const pedH = phone ? 14 : 20;
   const H = lampH + pedH + 4;
   const p = px(w, H);
   const s = NEAR;
   const deck = H - 4;
   for (let x = 0; x < w; x++) {
      set(p, x, deck, s.blockTop);
      set(p, x, deck + 1, s.block);
      set(p, x, deck + 2, s.block);
      set(p, x, deck + 3, s.blockUnder);
      // the balustrade: top rail, stanchions, a scroll between each pair
      set(p, x, deck - 14, IRON.mid, TAG.light);
      set(p, x, deck - 13, IRON.dark, TAG.light);
      set(p, x, deck - 1, IRON.dark, TAG.light);
      if (x % 6 === 0)
         for (let y = deck - 12; y < deck - 1; y++)
            set(p, x, y, IRON.dark, TAG.light);
      if (x % 6 === 3) {
         set(p, x, deck - 7, IRON.mid, TAG.light);
         set(p, x - 1, deck - 6, IRON.dark, TAG.light);
         set(p, x + 1, deck - 6, IRON.dark, TAG.light);
      }
   }
   const { x0, x1, margin } = fieldOf(w, content);
   const posts = phone
      ? [Math.round(w * 0.82)]
      : margin >= 40
        ? [x0 - PILASTER / 2, x1 + PILASTER / 2]
        : [Math.round(w * 0.12), Math.round(w * 0.88)];
   if (!phone && margin >= 240)
      posts.push(Math.round(margin / 2), Math.round(w - margin / 2));
   const lamps: Lamp[] = [];
   for (const cx0 of posts) {
      const cx = Math.round(cx0);
      pedestal(p, cx, deck - pedH, deck);
      const g = lampStandard(p, s, cx, deck - pedH - 1, shaft, !phone);
      lamps.push({ x: g.x, y: g.y, r: phone ? 52 : 66 });
   }
   light(p, lamps);
   return { art: p, lamps, reach: H - 4 };
};

/** Below a viaduct: a stringcourse, then pointed arches springing from
    piers under the pilasters, open onto the city; lanterns hang in them. */
export const paintViaductBottom = (
   w: number,
   content: number,
   phone: boolean,
): Cap => {
   const H = phone ? 76 : 104;
   const p = px(w, H);
   const s = NEAR;
   for (let y = 0; y < H; y++)
      for (let x = 0; x < w; x++) set(p, x, y, ashlar(s, x, y, 4));
   const { x0, x1, margin } = fieldOf(w, content);
   // piers: under the pilasters, the bays between split evenly
   const pw = phone ? 16 : 24;
   const piers: number[] = [];
   const span = phone ? 120 : 190;
   const inner = x1 - x0;
   const n = Math.max(1, Math.round(inner / span));
   for (let i = 0; i <= n; i++) piers.push(Math.round(x0 + (inner * i) / n));
   for (let x = x0 - inner / n; x > -span; x -= inner / n)
      piers.unshift(Math.round(x));
   for (let x = x1 + inner / n; x < w + span; x += inner / n)
      piers.push(Math.round(x));
   const lamps: Lamp[] = [];
   const top = 10;
   for (let i = 0; i < piers.length - 1; i++) {
      const a = (piers[i + 1] - piers[i] - pw) / 2;
      if (a < 6) continue;
      const cx = Math.round((piers[i] + piers[i + 1]) / 2);
      const R = a * 1.22;
      const rise = archRise(a, R);
      const spring = top + 8 + Math.round(rise);
      const inO = lancetIn(cx, spring, a, R, H + 40);
      for (let y = top; y < H; y++)
         for (let x = Math.floor(cx - a - 1); x <= cx + a + 1; x++)
            if (inO(x, y)) clearPx(p, x, y);
      ringArch(p, s, cx, spring, Math.round(a), R, H + 40, null, phone ? 4 : 5);
      // a lantern from the crown of every other arch inside the field
      const crown = Math.round(spring - rise);
      if (!phone && cx > x0 && cx < x1 && i % 2 === 0) {
         const g = hang(p, cx, crown + 6, 8);
         lamps.push({ x: g.x, y: g.y, r: 60 });
      }
   }
   // pier faces
   for (const x of piers)
      for (let y = top + 6; y < H; y++) {
         if (!get(p, x - pw / 2, y)) continue;
         set(p, x - Math.round(pw / 2), y, s.lit);
         set(p, x + Math.round(pw / 2) - 1, y, s.shade);
      }
   stringcourse(p, s, 0, w, 0);
   // the piers fade into the fog below
   for (let y = H - 30; y < H; y++)
      for (let x = 0; x < w; x++) {
         const c = get(p, x, y);
         if (!c) continue;
         const t = (y - (H - 30)) / 30;
         if (bayer(x, y) < t * 0.9) set(p, x, y, mix(c, FOG, 0.6));
      }
   light(p, lamps);
   void margin;
   return { art: p, lamps, reach: H };
};

/** Above a bay: a moulded cornice with dentils, iron cresting on top. */
export const paintBayTop = (w: number): Cap => {
   const H = 16;
   const p = px(w, H);
   const s = NEAR;
   const rows = [
      s.blockTop,
      s.block,
      s.blockUnder,
      s.blockTop,
      s.ring[1],
      s.ring[0],
      s.blockUnder,
      s.soffit,
   ];
   rows.forEach((c, i) => {
      for (let x = 0; x < w; x++) set(p, x, 5 + i, c);
   });
   for (let x = 0; x < w; x += 8)
      for (let y = 13; y < 16; y++) {
         set(p, x, y, s.blockUnder);
         set(p, x + 1, y, s.block);
      }
   for (let x = 0; x < w; x++) set(p, x, 13, s.soffit);
   crest(p, 0, w - 1, 4);
   for (let x = 2; x < w; x += 8) {
      set(p, x, 1, IRON.edge, TAG.light);
      set(p, x, 0, IRON.mid, TAG.light);
   }
   return { art: p, lamps: [], reach: 5 };
};

/** Below a bay: a stringcourse and a corbel table of small pointed arches. */
export const paintBayBottom = (w: number): Cap => {
   const H = 18;
   const p = px(w, H);
   const s = NEAR;
   stringcourse(p, s, 0, w, 0, false);
   for (let x = 0; x < w; x += 14) {
      const cx = x + 7;
      const inO = lancetIn(cx, 10, 5, 7, 16);
      for (let y = 3; y < 12; y++)
         for (let xx = x; xx < x + 14; xx++)
            set(
               p,
               xx,
               y,
               inO(xx, y)
                  ? s.soffit
                  : y < 5
                    ? s.ring[1]
                    : xx - x < 2 || xx - x > 11
                      ? s.ring[0]
                      : s.stone[0],
            );
      for (let y = 10; y < 16; y++) {
         set(p, x, y, y === 15 ? s.blockUnder : s.block);
         set(p, x + 1, y, s.blockUnder);
      }
   }
   return { art: p, lamps: [], reach: H };
};

const girder = (p: Px, w: number, g0: number, g1: number) => {
   for (let x = 0; x < w; x++)
      for (let y = g0; y < g1; y++) {
         let c: RGB = IRON.plate;
         if (y <= g0 + 2) c = y === g0 ? IRON.edge : IRON.mid;
         else if (y >= g1 - 3) c = y === g1 - 1 ? IRON.dark : IRON.mid;
         else if (x % 64 < 3) c = x % 64 === 0 ? IRON.plateHi : IRON.dark;
         else if ((y === g0 + 5 || y === g1 - 6) && x % 7 === 3) c = IRON.edge;
         set(p, x, y, c, TAG.light);
      }
};
const truss = (p: Px, w: number, t0: number, depth: number) => {
   for (let x = 0; x < w; x++) {
      const m = x % 24;
      set(
         p,
         x,
         t0 + Math.round(m < 12 ? m * (depth / 12) : (24 - m) * (depth / 12)),
         IRON.mid,
         TAG.light,
      );
      set(p, x, t0 + depth, IRON.mid, TAG.light);
      set(p, x, t0 + depth + 1, IRON.dark, TAG.light);
      if (x % 48 === 0)
         for (let y = t0; y < t0 + depth; y++)
            set(p, x, y, IRON.dark, TAG.light);
   }
};

/** How far the lanterns hung from the iron top reach below its truss. */
export const IRON_HANG = 30;

/** Above an iron section: a railing on a plate girder on a lattice truss,
    lanterns hung from the truss over the margins. */
export const paintIronTop = (
   w: number,
   content: number,
   phone: boolean,
): Cap => {
   const H = phone ? 52 : 64;
   const p = px(w, H + IRON_HANG);
   const g0 = 12;
   const g1 = phone ? 32 : 40;
   for (let x = 0; x < w; x++) {
      set(p, x, g0 - 12, IRON.mid, TAG.light);
      set(p, x, g0 - 11, IRON.dark, TAG.light);
      if (x % 6 === 0)
         for (let y = g0 - 10; y < g0; y++) set(p, x, y, IRON.dark, TAG.light);
   }
   girder(p, w, g0, g1);
   truss(p, w, g1, H - g1 - 2);
   const { x0, x1, margin } = fieldOf(w, content);
   const lamps: Lamp[] = [];
   if (!phone && margin >= 60)
      for (const x of [
         Math.round(x0 - margin / 2),
         Math.round(x1 + margin / 2),
      ]) {
         const g = hang(p, x, H - 1, 2);
         lamps.push({ x: g.x, y: g.y, r: 64 });
      }
   return { art: p, lamps, reach: H };
};

/** Below an iron section: a lattice truss. */
export const paintIronBottom = (w: number, phone: boolean): Cap => {
   const H = phone ? 22 : 28;
   const p = px(w, H);
   girder(p, w, 0, 8);
   truss(p, w, 8, H - 10);
   return { art: p, lamps: [], reach: H };
};
