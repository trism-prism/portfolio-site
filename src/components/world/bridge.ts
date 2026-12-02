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
   const h = bridgeHeight(frieze);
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
      const m = (x - bx0) % 8;
      if (m >= 3 && m <= 5)
         for (let y = railTop + 3; y < deck; y++)
            put(c, x, y, m === 3 ? s.lit : m === 5 ? s.shade : s.block);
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

   // corbels under the slab: stepped brackets every 96 px (64 on phones)
   const pitch = phone ? 64 : 96;
   const corbelX = (fx: number) =>
      12 + Math.round(((w - 20) * fx) / pitch) * pitch;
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

   // a lantern hung from a corbel
   if (spec.lantern !== undefined) {
      const x = corbelX(phone ? 0.5 : spec.lantern);
      const gy = sole + 34;
      hangLantern(c, x, sole + 18, gy);
      lamps.push({ x, y: gy, r: 70 });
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

/** The hero's ledge (round 4): a stone slab jutting from the left tower
    that Facet stands on to cast the intro's bolt, in the balconies' stone:
    a lit deck, a carved band, a moulding, corbels stepping back into the
    wall, and a lantern hung from the outer end whose light falls on it.
    `w` wide; the deck is row 0. */
export const LEDGE_H = 72;
export const paintHeroLedge = (w: number): Canvas => {
   const c = make(w, LEDGE_H);
   const s = stoneAt(1.25);
   const slab = 26;
   for (let y = 0; y < slab; y++)
      for (let x = 0; x < w; x++) {
         let col: RGB =
            y === 0
               ? s.blockTop
               : y < 4
                 ? s.block
                 : y === 5 || y === 16
                   ? BAND_EDGE
                   : y > 5 && y < 16
                     ? BAND
                     : y === 17
                       ? s.ring[1]
                       : y === slab - 1
                         ? s.blockUnder
                         : ashlar(s, x, y, 7);
         if (x >= w - 2) col = s.shade;
         if (y > 0 && y < 4 && noise(x, y, 41) < 0.06) col = GLINT_DIM;
         put(c, x, y, col);
      }
   // the band's carving: a row of small lozenges
   for (let x = 8; x < w - 8; x += 12)
      for (const [dx, dy] of [
         [0, 7],
         [1, 6],
         [1, 8],
         [2, 7],
      ])
         put(c, x + dx, dy, s.ring[0]);
   // corbels stepping back into the wall
   const corbelAt = (cx: number) => {
      for (let k = 0; k < 22; k++) {
         const half = Math.max(1, 9 - Math.floor((k * k) / 54));
         for (let dx = -half; dx <= half; dx++)
            put(
               c,
               cx + dx,
               slab + k,
               k === 21 || half === 1
                  ? s.blockUnder
                  : dx === -half
                    ? s.lit
                    : dx === half
                      ? s.shade
                      : s.block,
            );
      }
   };
   for (let cx = 22; cx < w - 34; cx += 56) corbelAt(cx);
   // the lantern, hung from an iron bracket at the outer end
   const lx = w - 14;
   for (let x = lx - 6; x <= w - 2; x++) {
      put(c, x, slab, IRON_EDGE);
      put(c, x, slab + 1, IRON_MID);
   }
   hangLantern(c, lx, slab + 2, slab + 30);
   drain(light(c, [{ x: lx, y: slab + 30, r: 80 }], 1.6));
   // its light glinting on the wet deck above
   for (let y = 1; y < 5; y++)
      for (let x = Math.max(0, lx - 50); x < w; x++) {
         const near = 1 - Math.abs(x - lx) / 50;
         if (y % 2 === 1 && noise(x, y, 5) < 0.12 + 0.4 * near)
            put(c, x, y, near > 0.5 ? GLINT : GLINT_DIM);
      }
   return c;
};
