/* A section heading's balcony (Tristan, 2026-12-01, round 3): a slab of the
   world's stone whose top is the title's line, the eyebrow carved into its
   face (the eyebrow's text is the page's own, laid over the band), a
   moulded lip, corbels under it with lanterns hung from them, and a short
   balustrade at the right end that the companion stands in front of (the
   companion's layer sits above this one, so nothing ever covers it). Each
   section varies by its decoration, not its form: urns on the balustrade's
   end posts, a banner hung from the slab, a prism crystal in a sconce, a
   cage lamp. Where the title leaves room a lantern stands on the deck and
   its light glints on the wet stone. Pure and deterministic (P-6); painted
   once per width. */

import { IRON } from "@components/lantern/lanternArt";
import {
   ashlar,
   banner,
   hangLantern,
   light,
   make,
   put,
   sconce,
   stoneAt,
   type Canvas,
   type Lamp,
   type RGB,
} from "./paintWorld";
import { bayer, hex, noise } from "./stone";

export interface BridgeSpec {
   urns?: boolean;
   banner?: boolean;
   crystal?: boolean;
   cage?: boolean;
   /** where the corbel lantern hangs, as a share of the width */
   lantern?: number;
}

/** Each section's decoration. */
export const BRIDGES: Record<string, BridgeSpec> = {
   about: { urns: true, lantern: 0.3 },
   experience: { banner: true, lantern: 0.55 },
   education: { cage: true, lantern: 0.25 },
   skills: { crystal: true, urns: true },
   projects: { banner: true, urns: true, lantern: 0.4 },
   services: { crystal: true, lantern: 0.22 },
   stats: { cage: true, urns: true },
   contact: { banner: true, lantern: 0.35 },
};

/** Room above the deck: the balustrade and the post lantern. */
export const BRIDGE_ABOVE = 40;
const LIP = 5;
const BELOW = 46;
/** The balustrade's run, from the right end; the companion stands in front. */
export const BALUSTRADE_W = 150;

export const bridgeHeight = (frieze: number) =>
   BRIDGE_ABOVE + LIP + frieze + 2 + 6 + BELOW;
export const friezeTop = () => BRIDGE_ABOVE + LIP;
/* The blind arcade under the eaves (Tristan, 2026-12-02: the band under
   each heading was empty): its height, and how far past the balcony's box
   it reaches (into the content's top margin, never moving the layout). */
const ARCADE = 46;
const ARCADE_PHONE = 34;
const ARCADE_PAST = 15;

/** A blind arcade from `top`, `ah` tall: a string course, pointed bays
    recessed between piers, a sill; returns the bays' centres and the
    crown's row. */
const blindArcade = (
   c: Canvas,
   s: Stone,
   w: number,
   top: number,
   ah: number,
   bay: number,
) => {
   const pier = 6;
   const sill = top + ah - 4;
   const spring = top + Math.round(ah * 0.66);
   const crown = top + 4;
   const centres: number[] = [];
   const x0 = Math.round(((w - 12) % bay) / 2) + 6;
   for (let y = top; y < top + ah; y++)
      for (let x = 2; x < w - 2; x++) {
         // the string course and the sill
         let col: RGB;
         if (y < top + 3)
            col =
               y === top ? s.blockTop : y === top + 1 ? s.block : s.blockUnder;
         else if (y >= sill)
            col =
               y === sill
                  ? s.blockTop
                  : y === sill + 3
                    ? s.blockUnder
                    : s.block;
         else {
            const m = (((x - x0) % bay) + bay) % bay;
            const fromPier = Math.min(m, bay - m);
            const inner = bay / 2 - pier / 2; // the bay's half-width
            const u = Math.abs(m - bay / 2);
            // the pointed head: two arcs meeting at the crown
            const r = inner * 1.2;
            const k = r - inner;
            const above = Math.sqrt(Math.max(0, r * r - (u + k) ** 2));
            const headTop =
               spring - Math.round(Math.min(spring - crown, above));
            const inBay = fromPier >= pier / 2 && y >= headTop;
            if (!inBay) {
               col = ashlar(s, x, y, 9);
               if (fromPier < pier / 2) {
                  // the pier: lit on its left face, shaded on its right
                  col =
                     m < pier / 2
                        ? s.shade
                        : m > bay - pier / 2 - 1
                          ? s.lit
                          : s.block;
               }
            } else {
               // the recess: dark, the ring's lit edge round its head
               const edge = y === headTop || fromPier === pier / 2;
               col = edge ? s.ring[1] : bayer(x, y) < 0.5 ? s.soffit : s.joint;
            }
         }
         put(c, x, y, col);
      }
   for (let x = x0 + bay / 2; x < w - 8; x += bay) centres.push(Math.round(x));
   return { centres, crown };
};

const BAND = hex("#0d121c");
const BAND_EDGE = hex("#1b2335");
const GLINT: RGB = [22, 132, 164];
const GLINT_DIM: RGB = [14, 74, 96];
const IRON_MID = hex(IRON.mid);
const IRON_DARK = hex(IRON.dark);
const IRON_EDGE = hex(IRON.edge);
const CAGE_GLASS = hex("#04c6f3");
const CAGE_CORE = hex("#f1f8fb");

const drain = (g: Generator<void>) => {
   for (const _ of g) void _;
};

/** A lantern on a short iron post standing on the deck. */
const postLantern = (c: Canvas, x: number, deck: number) => {
   for (let y = deck - 14; y < deck; y++) {
      put(c, x, y, IRON_MID);
      put(c, x + 1, y, IRON_DARK);
   }
   for (let k = -3; k <= 4; k++) put(c, x + k, deck - 1, IRON_DARK);
   hangLantern(c, x, deck - 14, deck - 14 - 11);
};

type Stone = ReturnType<typeof stoneAt>;

/** An urn on a post top: a squat stone vase with a lip. */
const urn = (c: Canvas, s: Stone, cx: number, base: number) => {
   const rows = [3, 5, 6, 6, 5, 4, 3, 4, 5];
   rows.forEach((hw, k) => {
      const y = base - rows.length + k;
      for (let dx = -hw; dx <= hw; dx++)
         put(
            c,
            cx + dx,
            y,
            dx === -hw
               ? s.lit
               : dx === hw
                 ? s.shade
                 : k === 0
                   ? s.blockTop
                   : s.block,
         );
   });
};

/** A small iron cage lamp hung on a chain, its glass the lantern's cyan. */
const cage = (c: Canvas, x: number, top: number, glass: number) => {
   for (let y = top; y < glass - 5; y++)
      put(c, x, y, y % 2 ? IRON_MID : IRON_DARK);
   for (let y = glass - 5; y <= glass + 5; y++)
      for (let dx = -4; dx <= 4; dx++) {
         const edge = Math.abs(dx) === 4 || y === glass - 5 || y === glass + 5;
         const bar = dx % 2 === 0;
         if (edge) put(c, x + dx, y, IRON_DARK);
         else if (bar) put(c, x + dx, y, IRON_EDGE);
         else
            put(
               c,
               x + dx,
               y,
               Math.abs(dx) + Math.abs(y - glass) < 4 ? CAGE_CORE : CAGE_GLASS,
            );
      }
};

/**
 * Paints a heading's balcony `w` wide, its band `frieze` px tall. `post` is
 * where a lantern may stand on the deck (null: no room beside the title).
 * Returns the picture and its lights (canvas coordinates), for the glows.
 */
export const paintBridge = (
   spec: BridgeSpec,
   w: number,
   frieze: number,
   post: number | null,
   phone: boolean,
): { canvas: Canvas; lamps: Lamp[] } => {
   // the arcade hangs past the box, into the space above the content
   const arcade = phone ? ARCADE_PHONE : ARCADE;
   const h = bridgeHeight(frieze) + ARCADE_PAST + (phone ? -12 : 0);
   const c = make(w, h);
   const s = stoneAt(1.18);
   const deck = BRIDGE_ABOVE;
   const bandTop = deck + LIP;
   const bandBottom = bandTop + frieze + 1;
   const sole = bandBottom + 7; // the slab's underside
   const lamps: Lamp[] = [];

   // the balustrade at the right end, behind the companion
   const bw = Math.min(BALUSTRADE_W, Math.round(w * 0.4));
   const bx0 = w - bw;
   const railTop = deck - 22;
   for (let x = bx0; x < w; x++) {
      put(c, x, railTop, s.blockTop);
      put(c, x, railTop + 1, s.block);
      put(c, x, railTop + 2, s.blockUnder);
   }
   // turned balusters: a vase profile, swelling low, necked under the rail
   const bh = deck - railTop - 3;
   for (let bx = bx0 + 5; bx < w - 7; bx += 8)
      for (let k = 0; k < bh; k++) {
         const t = k / bh;
         const half =
            t < 0.18
               ? 1
               : t < 0.3
                 ? 0.5
                 : t < 0.8
                   ? 1 + Math.sin(((t - 0.3) / 0.5) * Math.PI) * 1.5
                   : 1.5;
         const hw = Math.round(half);
         for (let dx = -hw; dx <= hw; dx++)
            put(
               c,
               bx + dx,
               railTop + 3 + k,
               dx === -hw ? s.lit : dx === hw ? s.shade : s.block,
            );
      }
   // its end posts
   for (const px0 of [bx0 - 2, w - 6])
      for (let y = railTop - 3; y < deck; y++)
         for (let dx = 0; dx < 6; dx++)
            put(
               c,
               px0 + dx,
               y,
               y === railTop - 3
                  ? s.blockTop
                  : dx === 0
                    ? s.lit
                    : dx === 5
                      ? s.shade
                      : s.block,
            );
   if (spec.urns) {
      urn(c, s, bx0 + 1, railTop - 3);
      urn(c, s, w - 3, railTop - 3);
   } else
      // Gothic finials: a short crocketed spire on each newel
      for (const fx of [bx0 + 1, w - 3])
         for (let k = 0; k < 12; k++) {
            const half = Math.max(0, Math.round(3 * (1 - k / 12)));
            for (let dx = -half; dx <= half; dx++)
               put(
                  c,
                  fx + dx,
                  railTop - 4 - k,
                  dx === -half ? s.lit : dx === half ? s.shade : s.block,
               );
            if (k % 4 === 1 && half > 0) {
               put(c, fx - half - 1, railTop - 4 - k, s.lit);
               put(c, fx + half + 1, railTop - 4 - k, s.shade);
            }
         }

   // the slab: a lit deck, the band, a moulded lip, and its face
   for (let y = deck; y < sole; y++)
      for (let x = 0; x < w; x++) {
         let col: RGB;
         if (y < bandTop) {
            col =
               y === deck
                  ? s.blockTop
                  : y === bandTop - 1
                    ? s.blockUnder
                    : s.block;
            if (y > deck && y < bandTop - 1 && noise(x, y, 41) < 0.05)
               col = GLINT_DIM;
         } else if (y <= bandBottom) {
            col =
               y === bandTop || y === bandBottom || x < 2 || x >= w - 2
                  ? BAND_EDGE
                  : BAND;
         } else {
            // the moulding under the band: a bead, a cove, the sole
            const k = y - bandBottom;
            col =
               k === 1
                  ? s.ring[1]
                  : k === 2
                    ? s.block
                    : k < 6
                      ? ashlar(s, x, y, 3)
                      : s.blockUnder;
         }
         if (x === 0) col = s.lit;
         put(c, x, y, col);
      }

   // the blind arcade under the eaves, behind the corbels
   const bay = phone ? 40 : 48;
   const { centres, crown } = blindArcade(c, s, w, sole + 13, arcade, bay);

   // the corbel table under the slab (round 4, the Gothic eaves): small
   // corbels every 24 px with a pointed arch hung between each pair, and a
   // great bracket every 96 px (64 on phones) carrying the lamps
   const pitch = phone ? 64 : 96;
   const corbelX = (fx: number) =>
      12 + Math.round(((w - 20) * fx) / pitch) * pitch;
   const small = 32;
   for (let x = 12; x < w - 8; x += small) {
      // the little corbel: a three-step bracket
      for (let k = 0; k < 12; k++) {
         const half = 4 - Math.floor(k / 3);
         for (let dx = -half; dx <= half; dx++)
            put(
               c,
               x + dx,
               sole + k,
               dx === -half ? s.lit : dx === half ? s.shade : s.block,
            );
      }
      // the arch to the next one: a pointed soffit, its ring catching light
      const nx = x + small;
      if (nx >= w - 8) break;
      const span = nx - x - 6;
      const r = span * 0.75;
      for (let dx = 0; dx <= span; dx++) {
         const u = dx - span / 2;
         // a pointed arch's height above its springing at this x
         const k = r * 0.5;
         const yy = Math.sqrt(Math.max(0, r * r - (Math.abs(u) + k) ** 2));
         const rise = Math.round(Math.min(10, yy));
         const ax = x + 3 + dx;
         // the spandrel's stone, the arch's lit ring, its shadowed soffit
         for (let y = sole; y < sole + 12 - rise; y++)
            put(c, ax, y, y === sole ? s.blockUnder : ashlar(s, ax, y, 5));
         put(c, ax, sole + 12 - rise, s.ring[1]);
         put(c, ax, sole + 13 - rise, s.ring[0]);
         put(c, ax, sole + 14 - rise, s.blockUnder);
      }
   }
   for (let x = 12; x < w - 8; x += pitch)
      for (let k = 0; k < 18; k++) {
         // a scroll-like bracket: a broad head, stepping in to a point
         const half = Math.max(1, 9 - Math.floor((k * k) / 36));
         for (let dx = -half; dx <= half; dx++)
            put(
               c,
               x + dx,
               sole + k,
               k === 17 || half === 1
                  ? s.blockUnder
                  : dx === -half
                    ? s.lit
                    : dx === half
                      ? s.shade
                      : s.block,
            );
      }
   // rain gathering on the eaves: drips under some of the little arches
   for (let x = 12; x < w - 8; x += small)
      if (noise(x, sole, 7) < 0.5) {
         put(c, x, sole + 14, GLINT_DIM);
         if (noise(x, sole, 8) < 0.5) put(c, x, sole + 19, GLINT_DIM);
      }

   // lanterns hung in the arcade's bays from their crowns, each a light
   // the stone round it takes: two on desks (the section's own place and a
   // second clear of it and of Facet), one on phones
   if (spec.lantern !== undefined && centres.length) {
      const near = (f: number) =>
         centres.reduce((a, b) =>
            Math.abs(b - w * f) < Math.abs(a - w * f) ? b : a,
         );
      const first = near(phone ? 0.5 : spec.lantern);
      const xs = phone
         ? [first]
         : [
              first,
              near(
                 spec.lantern < 0.4 ? spec.lantern + 0.38 : spec.lantern - 0.3,
              ),
           ];
      for (const x of new Set(xs)) {
         const gy = crown + (phone ? 18 : 24);
         hangLantern(c, x, sole + 13, gy);
         lamps.push({ x, y: gy, r: 76 });
      }
   }
   // banners hung from the slab's sole, between corbels
   if (spec.banner)
      for (const fx of phone ? [0.75] : [0.12, 0.66]) {
         const x = Math.round(corbelX(fx) + pitch / 2);
         if (x > w - 10 || lamps.some((l) => Math.abs(l.x - x) < 24)) continue;
         banner(c, x, sole, Math.min(38, h - sole - 3), 6, "point", "diamond");
      }
   if (spec.crystal) {
      const x = corbelX(phone ? 0.4 : 0.45);
      sconce(c, x, sole + 10);
      lamps.push({ x, y: sole + 15, r: 62 });
   }
   if (spec.cage) {
      const x = Math.round(corbelX(phone ? 0.5 : 0.6) + pitch / 2);
      cage(c, x, sole + 1, sole + 26);
      lamps.push({ x, y: sole + 26, r: 64 });
   }

   // the lantern on its post, and its light glinting on the wet deck
   if (post !== null && !phone && post < bx0 - 30) {
      postLantern(c, post, deck);
      lamps.push({ x: post, y: deck - 25, r: 80 });
      for (let y = deck + 1; y < bandTop - 1; y++)
         for (let x = Math.max(0, post - 60); x < Math.min(w, post + 60); x++) {
            const near = 1 - Math.abs(x - post) / 60;
            if ((y - deck) % 2 === 1 && noise(x, y, 5) < 0.1 + 0.45 * near)
               put(
                  c,
                  x,
                  y,
                  near > 0.5 && bayer(x, y) < 0.6 ? GLINT : GLINT_DIM,
               );
         }
   }

   drain(light(c, lamps, 1.4));
   return { canvas: c, lamps };
};
