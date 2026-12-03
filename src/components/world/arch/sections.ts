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
   INSET,
   INSET_TABLET,
   IRON_COOL as IRON,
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
   // where the margins hold bays, they paint the margins themselves
   const bays = margin - PILASTER >= BAYS_MIN;
   const base = sc(s.stone[0], 0.92);
   const pil = margin >= PILASTER + 8;
   for (let y = 0; y < BAND_H; y++)
      for (let x = 0; x < w; x++) {
         if (bays && (x < x0 - PILASTER || x >= x1 + PILASTER)) continue;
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

/** The margins hold bays where they are this wide (less the pilaster). */
export const BAYS_MIN = 44;

type BayKind = "balcony" | "pair" | "tall" | "triple" | "lamp" | "blind";
/* The storeys' order down a margin: varied, never twice running; every
   window lit. */
const BAY_ORDER: BayKind[] = [
   "balcony",
   "pair",
   "tall",
   "lamp",
   "triple",
   "blind",
   "balcony",
   "tall",
   "pair",
   "lamp",
   "triple",
   "blind",
];

/** One margin's bays, `bw` wide (the margin less its pilaster) and `h`
    tall: storeys fitted to the height, each a different bay (an open
    pointed loggia onto the city, a lancet pair or triple under a relieving
    arch, a rose window, a blind arcade, a lantern on the pilaster).
    `side` -1 is the left margin; `seed` varies the order per section. */
export const paintBays = (
   bw: number,
   side: -1 | 1,
   xOff: number,
   h: number,
   seed: number,
): { art: Px; lamps: Lamp[] } => {
   const p = px(bw, h);
   const s = NEAR;
   for (let y = 0; y < h; y++)
      for (let x = 0; x < bw; x++) set(p, x, y, ashlar(s, x + xOff, y, 1));
   const lamps: Lamp[] = [];
   const n = Math.max(1, Math.round(h / 230));
   const sh = h / n;
   const cx = Math.round(bw / 2);
   const wall = side < 0 ? bw - 1 : 0;
   for (let k = 0; k < n; k++) {
      const y0 = Math.round(k * sh);
      const y1 = Math.round((k + 1) * sh);
      if (k > 0) stringcourse(p, s, 0, bw, y0);
      const kind =
         BAY_ORDER[(seed + k * 5 + (side > 0 ? 3 : 0)) % BAY_ORDER.length];
      const room = y1 - y0;
      if (kind === "balcony" && bw >= 60) {
         // a lit doorway onto a small corbelled balcony with an iron rail
         const a = Math.round(Math.min(bw * 0.16, 12));
         const sill = y1 - 34;
         const spring = Math.max(y0 + 30, sill - Math.round(room * 0.5));
         lancet(p, s, cx, spring, a, a * 1.9, sill);
         for (let x = cx - a - 10; x <= cx + a + 10; x++) {
            set(p, x, sill + 1, s.blockTop);
            set(p, x, sill + 2, s.block);
            set(p, x, sill + 3, s.blockUnder);
            set(p, x, sill - 10, IRON.mid, TAG.light);
            if ((x - cx) % 4 === 0)
               for (let y = sill - 9; y <= sill; y++)
                  set(p, x, y, IRON.dark, TAG.light);
         }
         for (const dx of [-a - 7, 0, a + 7])
            for (let r = 0; r < 3; r++)
               for (let x = cx + dx - 3 + r; x <= cx + dx + 3 - r; x++)
                  set(p, x, sill + 4 + r * 2, r === 0 ? s.block : s.blockUnder);
      } else if (kind === "tall" && bw >= 44) {
         const a = bw >= 90 ? 5 : 4;
         lancet(p, s, cx, y0 + Math.round(room * 0.22), a, a * 2.6, y1 - 20);
      } else if (kind === "triple" && bw >= 56) {
         relieving(
            p,
            s,
            cx,
            y0 + Math.round(room * 0.3),
            y1 - 22,
            3,
            bw >= 100 ? 4 : 3,
         );
      } else if (kind === "blind") {
         const arches = bw >= 90 ? 3 : 2;
         const span = Math.floor((bw - 12) / arches);
         const a = Math.floor(span / 2) - 3;
         for (let i = 0; i < arches; i++) {
            const acx = Math.round(6 + span * (i + 0.5));
            const sp = y0 + Math.round(room * 0.4);
            ringArch(
               p,
               s,
               acx,
               sp,
               a,
               a * 1.3,
               y1 - 20,
               (x, y) => sc(ashlar(s, x + xOff, y, 4), 0.9),
               2,
            );
         }
         for (let x = 0; x < bw; x++) {
            set(p, x, y1 - 19, s.blockTop);
            set(p, x, y1 - 18, s.blockUnder);
         }
      } else if (kind === "lamp" && bw >= 70) {
         lancet(
            p,
            s,
            side < 0 ? Math.round(bw * 0.38) : Math.round(bw * 0.62),
            y0 + Math.round(room * 0.4),
            3,
            7.2,
            y1 - 26,
         );
         const hy = y0 + Math.round(room * 0.3);
         const hook = bracket(p, wall, hy, side < 0 ? -1 : 1, 16);
         const g = hang(p, hook, hy + 2, 3);
         lamps.push({ x: g.x, y: g.y, r: 70 });
      } else {
         relieving(
            p,
            s,
            cx,
            y0 + Math.round(room * 0.32),
            y1 - 24,
            2,
            bw >= 90 ? 4 : 3,
         );
      }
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
                  ? s.lit
                  : s.blockTop
               : d === fw - 4
                 ? s.blockUnder
                 : s.block;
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
            d === 0
               ? IRON.plate
               : d === fw - 1
                 ? IRON.dark
                 : d === 1
                   ? tl
                      ? IRON.edge
                      : IRON.plateHi
                   : d === 2
                     ? tl
                        ? IRON.plateHi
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
   piers: readonly number[] | null = null,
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
   if (piers) {
      // the lower tier: the upper tier's piers stand on this deck, so the
      // balustrade stops at each, and the light hangs in their arches
      openAt(p, piers, pierW(phone), deck);
      return { art: p, lamps: [], reach: H - 4 };
   }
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

/** Above a bay: a moulded cornice with dentils, iron cresting on top. */
export const paintBayTop = (
   w: number,
   piers: readonly number[] | null = null,
   phone = false,
): Cap => {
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
   // under a loggia, its piers stand on this cornice: the cresting stops
   if (piers) openAt(p, piers, pierW(phone), 5);
   return { art: p, lamps: [], reach: 5 };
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

/* ---------- the companion's place on a walkway ---------- */

export interface PerchSpec {
   /** the host's anchor x on the walkway */
   x: number;
   /** what stands there: a bench, a pinnacle, or nothing (the figure alone) */
   piece: { art: Px; x: number; shade: [number, number] } | null;
}

const blit = (p: Px, art: Px, ox: number, oy: number) => {
   for (let y = 0; y < art.h; y++)
      for (let x = 0; x < art.w; x++) {
         const i = (y * art.w + x) * 4;
         if (!art.data[i + 3]) continue;
         set(
            p,
            ox + x,
            oy + y,
            [art.data[i], art.data[i + 1], art.data[i + 2]],
            TAG.bench,
         );
      }
};

/** Grows a cap upward by `extra` rows (transparent), keeping its lamps. */
const growTop = (cap: Cap, extra: number): Cap => {
   if (extra <= 0) return cap;
   const p = px(cap.art.w, cap.art.h + extra);
   p.data.set(cap.art.data, cap.art.w * extra * 4);
   p.tag.set(cap.art.tag, cap.art.w * extra);
   return {
      art: p,
      lamps: cap.lamps.map((l) => ({ ...l, y: l.y + extra })),
      reach: cap.reach + extra,
   };
};

/** Makes room on a walkway for what stands on it and sets it there: the
    balustrade breaks between two pedestals (viaduct), the cresting stops
    over a corbelled balcony (bay), the railing ends at heavy posts (iron);
    the piece stands on the walkway with its shadow under it. */
export const withPerch = (
   kind: ArchKind,
   cap0: Cap,
   perch: PerchSpec,
   phone: boolean,
): Cap => {
   const piece = perch.piece;
   if (!piece) return cap0;
   const walk0 = kind === "iron" ? 12 : cap0.reach;
   const extra = Math.max(0, piece.art.h + 2 - walk0);
   let cap = growTop(cap0, extra);
   // room below the walkway for a balcony's corbels
   const below = walk0 + extra + 18 - cap.art.h;
   if (below > 0) {
      const q = px(cap.art.w, cap.art.h + below);
      q.data.set(cap.art.data);
      q.tag.set(cap.art.tag);
      cap = { ...cap, art: q };
   }
   const p = cap.art;
   const walk = walk0 + extra;
   const s = NEAR;
   const left = Math.round(perch.x - piece.x);
   const g0 = left - 8;
   const g1 = left + piece.art.w + 8;
   // open the rail or the cresting over the gap
   for (let y = 0; y < walk; y++)
      for (let x = Math.max(0, g0); x < Math.min(p.w, g1); x++)
         if (p.tag[y * p.w + x] === TAG.light) clearPx(p, x, y);
   if (kind === "viaduct") {
      for (const cx of [g0 + 4, g1 - 5])
         for (let y = walk - 18; y < walk; y++)
            for (let x = cx - 5; x <= cx + 5; x++)
               set(
                  p,
                  x,
                  y,
                  y === walk - 18
                     ? s.blockTop
                     : x === cx - 5
                       ? s.lit
                       : x === cx + 5
                         ? s.shade
                         : rustic(s, x, y, 6, 5),
               );
   } else if (kind === "bay") {
      // the balcony: the cornice's slab carried out a step, on corbels
      for (let x = g0 - 2; x < g1 + 2; x++) {
         set(p, x, walk, s.blockTop);
         set(p, x, walk + 1, s.block);
         set(p, x, walk + 2, s.block);
         set(p, x, walk + 3, s.blockUnder);
      }
      const n = Math.max(3, Math.round((g1 - g0) / 26));
      for (let k = 0; k <= n; k++) {
         const cx = Math.round(g0 + ((g1 - g0) * k) / n);
         for (let r = 0; r < 3; r++)
            for (let x = cx - 4 + r; x <= cx + 4 - r; x++) {
               set(p, x, walk + 4 + r * 3, r === 0 ? s.blockTop : s.block);
               set(p, x, walk + 5 + r * 3, s.block);
               set(p, x, walk + 6 + r * 3, s.blockUnder);
            }
      }
   } else {
      for (const cx of [g0 + 1, g1 - 2])
         for (let y = walk - 16; y < walk; y++) {
            set(p, cx - 1, y, IRON.edge, TAG.light);
            set(p, cx, y, IRON.mid, TAG.light);
            set(p, cx + 1, y, IRON.dark, TAG.light);
         }
   }
   blit(p, piece.art, left, walk - piece.art.h);
   // its shadow on the walkway
   for (let x = left + piece.shade[0]; x < left + piece.shade[1]; x++)
      for (const y of [walk, walk + 1]) {
         const c = get(p, x, y);
         if (c) set(p, x, y, sc(c, y === walk ? 0.62 : 0.8));
      }
   void phone;
   return cap;
};

/* ---------- how the structures hold together (Tristan, 2026-12-02) ----------
   Every support goes down until something carries it or covers it; nothing
   stops in the air. The page's story, top to bottom:
   - Bridges: About is the upper tier of a two-tier viaduct between the
     framing towers; its arcade's piers stand on Experience's deck.
     Experience, the lower tier, spans tower to tower on one great arch
     (its underside below it), so nothing under it needs a footing.
   - Shafts: Education to Achievements is one building between the towers,
     its roof cornice at Education; each storey is joined to the next by a
     loggia whose piers stand on the cornice below; the block rests on a
     great arch under Achievements.
   - Foundations: the iron girders each span tower to tower.
   - Street: Contact is the ground floor; its wall goes down into the
     footer's arcade, at the street. */

export const pierW = (phone: boolean) => (phone ? 14 : 22);

/** Clears what stands on a walkway (a rail, cresting: TAG.light) above
    `row` where piers come down onto it. */
const openAt = (p: Px, piers: readonly number[], pw: number, row: number) => {
   for (const cx of piers)
      for (let y = 0; y < row; y++)
         for (
            let x = Math.round(cx - pw / 2) - 3;
            x <= Math.round(cx + pw / 2) + 3;
            x++
         )
            if (x >= 0 && x < p.w && p.tag[y * p.w + x] === TAG.light)
               clearPx(p, x, y);
};

/** Where an arcade's piers stand, across the whole width (past the screen
    edges): at the content field's edges, evenly between, and on out into
    the margins; never across what stands on the walkway below (`avoid`, a span). */
export const piersFor = (
   w: number,
   content: number,
   phone: boolean,
   avoid: readonly [number, number] | null,
) => {
   const { x0, x1 } = fieldOf(w, content);
   const a = phone ? Math.max(6, x0 + 6) : x0 - PILASTER / 2;
   const b = phone ? Math.min(w - 6, x1 - 6) : x1 + PILASTER / 2;
   const n = Math.max(1, Math.round((b - a) / (phone ? 180 : 250)));
   const step = (b - a) / n;
   const xs: number[] = [];
   for (let x = a - step; x > -step; x -= step) xs.push(x);
   for (let i = 0; i <= n; i++) xs.push(a + step * i);
   for (let x = b + step; x < w + step; x += step) xs.push(x);
   return xs
      .map(Math.round)
      .filter(
         (x) =>
            avoid === null ||
            x < avoid[0] - pierW(phone) / 2 ||
            x > avoid[1] + pierW(phone) / 2,
      )
      .sort((m, k) => m - k);
};

/** The gap below a storey filled by an arcade, `h` tall: a stringcourse
    under the storey above, pointed arches open onto the city, and the piers
    going all the way down onto the walkway below (their plinths on it).
    Lanterns hang in some arches. */
export const paintArcade = (
   w: number,
   h: number,
   piers: readonly number[],
   content: number,
   phone: boolean,
): Cap => {
   const p = px(w, h);
   const s = NEAR;
   const pw = pierW(phone);
   for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) set(p, x, y, ashlar(s, x, y, 4));
   const { x0, x1 } = fieldOf(w, content);
   const lamps: Lamp[] = [];
   const ext = [
      piers[0] - (piers[1] - piers[0] || w),
      ...piers,
      piers[piers.length - 1] +
         (piers[piers.length - 1] - piers[piers.length - 2] || w),
   ];
   for (let i = 0; i < ext.length - 1; i++) {
      const a = (ext[i + 1] - ext[i] - pw) / 2;
      if (a < 6) continue;
      const cx = Math.round((ext[i] + ext[i + 1]) / 2);
      const R = a * 1.18;
      const rise = archRise(a, R);
      const spring = Math.min(h - 24, 12 + Math.round(rise));
      const inO = lancetIn(cx, spring, a, R, h + 10);
      for (let y = 0; y < h; y++)
         for (let x = Math.floor(cx - a - 1); x <= cx + a + 1; x++)
            if (inO(x, y)) clearPx(p, x, y);
      ringArch(p, s, cx, spring, Math.round(a), R, h + 10, null, phone ? 4 : 5);
      const crown = Math.round(spring - rise);
      if (cx > x0 && cx < x1 && i % 2 === 1 && crown + 40 < h - 20) {
         const g = hang(p, cx, crown + 6, 8);
         lamps.push({ x: g.x, y: g.y, r: 60 });
      }
   }
   // the piers: lit and shaded faces, impost blocks, plinths on the walkway
   for (const cx of piers) {
      const l = Math.round(cx - pw / 2);
      for (let y = 6; y < h; y++)
         for (let x = l; x < l + pw; x++) {
            let c = ashlar(s, x, y, 6, 11, 6);
            if (x === l) c = s.lit;
            else if (x === l + pw - 1) c = s.shade;
            set(p, x, y, c);
         }
      for (let x = l - 3; x < l + pw + 3; x++) {
         set(p, x, h - 7, s.blockTop);
         for (let y = h - 6; y < h; y++)
            set(
               p,
               x,
               y,
               x === l - 3 ? s.lit : x === l + pw + 2 ? s.shade : s.block,
            );
      }
   }
   stringcourse(p, s, 0, w, 0);
   light(p, lamps);
   return { art: p, lamps, reach: h };
};

/** The underside of a great arch spanning tower to tower beneath a
    structure: the spandrel wall, a pointed ring of voussoirs, the soffit;
    open below. Its springings are in the towers, past the screen's edges. */
export const paintGreatArch = (
   w: number,
   content: number,
   phone: boolean,
): Cap => {
   const H = phone ? 84 : 120;
   const p = px(w, H);
   const s = NEAR;
   const cx = w / 2;
   const apex = phone ? 14 : 18;
   const ring = phone ? 9 : 13;
   // two circular arcs meeting at a point: near flat by the crown, falling
   // ever faster toward the springings in the towers
   const curve = (x: number) => {
      const t = Math.min(1, Math.abs(x - cx) / (w * 0.56));
      return (
         apex +
         (H - ring - 8 - apex) * (0.18 * t + 0.82 * (1 - Math.sqrt(1 - t * t)))
      );
   };
   const lamps: Lamp[] = [];
   for (let x = 0; x < w; x++) {
      const yc = Math.round(curve(x));
      for (let y = 0; y < Math.min(H, yc); y++)
         set(p, x, y, ashlar(s, x, y, 4));
      for (let y = yc; y < Math.min(H, yc + ring); y++) {
         const j = Math.floor((x + (y - yc) * (x < cx ? 1 : -1) * 0.5) / 11);
         const joint = (x + (y - yc) * (x < cx ? 1 : -1) * 0.5) % 11 < 1;
         set(
            p,
            x,
            y,
            joint
               ? s.ringJoint
               : y === yc
                 ? s.blockTop
                 : j % 2
                   ? s.ring[0]
                   : s.ring[1],
         );
      }
      for (let y = yc + ring; y < Math.min(H, yc + ring + 3); y++)
         set(p, x, y, s.soffit);
   }
   stringcourse(p, s, 0, w, 0);
   const { x0, x1 } = fieldOf(w, content);
   if (!phone)
      for (const lx of [
         Math.round(x0 + (x1 - x0) * 0.25),
         Math.round(x0 + (x1 - x0) * 0.75),
      ]) {
         const top = Math.round(curve(lx)) + ring + 3;
         if (top + 30 < H + 30) {
            const g = hang(p, lx, top, 6);
            lamps.push({ x: g.x, y: g.y, r: 60 });
         }
      }
   light(p, lamps);
   return { art: p, lamps, reach: H };
};

/** The ground floor's wall going on down past its last storey to the
    street (the footer's arcade), `h` tall: dressed stone, a stringcourse,
    lit windows. */
export const paintWallDown = (
   w: number,
   h: number,
   content: number,
   phone: boolean,
): Cap => {
   const p = px(w, Math.max(1, h));
   const s = NEAR;
   for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
         set(p, x, y, y > h - 40 ? rustic(s, x, y) : ashlar(s, x, y, 1));
   stringcourse(p, s, 0, w, 0, false);
   if (h > 60) stringcourse(p, s, 0, w, h - 44);
   const { x0, x1 } = fieldOf(w, content);
   if (h > 120)
      for (const f of phone ? [0.5] : [0.15, 0.5, 0.85]) {
         const cx = Math.round(x0 + (x1 - x0) * f);
         lancet(p, s, cx - 6, 30, 3, 7, Math.min(h - 56, 30 + 46));
         lancet(p, s, cx + 6, 30, 3, 7, Math.min(h - 56, 30 + 46));
      }
   return { art: p, lamps: [], reach: h };
};
