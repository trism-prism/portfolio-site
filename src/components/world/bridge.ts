/* A section heading's bridge (Tristan, 2026-12-01): a span of the world's
   stone in front of the page, the heading's base. Its deck is the line the
   title stands on and Facet perches on (right end); its face carries a
   carved band for the eyebrow (the eyebrow's text is the page's own, laid
   over the band); below it hang lanterns. Each section has its own kind,
   so the descent varies:
   - arch: one long shallow arch under the span, a voussoir ring;
   - corbels: a corbel table under a flat span, gargoyles at its ends;
   - arcade: a row of small round arches;
   - swags: chains slung in swags under a slim span;
   - turret: the arch, ending in a small turret under Facet, its window lit.
   Extras: banners hung under the span, a prism crystal in a sconce, and a
   lantern on a post on the deck where the title leaves room, whose light
   glints on the wet deck as the footer's lanterns do on its floor.
   Pure and deterministic (P-6); painted once per width. */

import { IRON } from "@components/lantern/lanternArt";
import {
   ashlar,
   banner,
   gargoyle,
   hangLantern,
   lancet,
   light,
   make,
   mod,
   put,
   sconce,
   stoneAt,
   type Canvas,
   type Lamp,
   type RGB,
} from "./paintWorld";
import { bayer, hex, noise } from "./stone";

export type BridgeKind = "arch" | "corbels" | "arcade" | "swags" | "turret";

export interface BridgeSpec {
   kind: BridgeKind;
   banners?: boolean;
   sconce?: boolean;
}

/** Each section's bridge. */
export const BRIDGES: Record<string, BridgeSpec> = {
   about: { kind: "arch" },
   experience: { kind: "corbels", banners: true },
   education: { kind: "arcade" },
   skills: { kind: "swags", sconce: true },
   projects: { kind: "turret" },
   services: { kind: "arch", banners: true },
   stats: { kind: "corbels", sconce: true },
   contact: { kind: "arcade", banners: true },
};

/** Room above the deck, for the post lantern: the canvas starts this far
    above the deck, behind the title's foot. */
export const BRIDGE_ABOVE = 40;
const DECK = 7;
const BODY = 26;
const HANG = 44;

/** The canvas height for a band of `frieze` px. */
export const bridgeHeight = (frieze: number) =>
   BRIDGE_ABOVE + DECK + frieze + 2 + BODY + HANG;
/** Where the band starts, from the canvas top. */
export const friezeTop = () => BRIDGE_ABOVE + DECK;

const BAND = hex("#0d121c");
const BAND_EDGE = hex("#1b2335");
const GLINT: RGB = [22, 132, 164];
const GLINT_DIM: RGB = [14, 74, 96];
const IRON_MID = hex(IRON.mid);
const IRON_DARK = hex(IRON.dark);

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

/**
 * Paints a heading's bridge `w` wide, its band `frieze` px tall. `post` is
 * where a lantern may stand on the deck (null: no room beside the title);
 * `facet` is the deck's right end, where the companion perches. Returns the
 * picture and its lights (canvas coordinates), for the glows over it.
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
   const s = stoneAt(1.22);
   const deck = BRIDGE_ABOVE;
   const bandTop = deck + DECK;
   const bandBottom = bandTop + frieze + 1;
   const body = bandBottom + 1;
   const bottom = body + BODY; // the underside of a flat span
   const lamps: Lamp[] = [];
   const seed = spec.kind.length;

   // the underside's depth below `bottom` at x, by kind
   const under = (x: number) => {
      const t = x / Math.max(1, w - 1);
      if (spec.kind === "arch" || spec.kind === "turret") {
         // springs at the ends, rising to the flat at the crown
         return Math.round(20 * Math.pow(Math.abs(2 * t - 1), 3));
      }
      return 0;
   };
   const bodyRows = spec.kind === "swags" ? 12 : BODY;

   for (let y = deck; y < h; y++) {
      for (let x = 0; x < w; x++) {
         let col: RGB | null = null;
         if (y < bandTop) {
            // the deck: a lit top, wet stone, a shadowed lip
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
         } else if (y < body + bodyRows + under(x)) {
            col = ashlar(s, x, y, seed + 3);
            if (y === body + bodyRows + under(x) - 1) col = s.blockUnder;
            if (x < 2) col = s.lit;
            else if (x >= w - 2) col = s.shade;
            // the voussoir ring along an arched underside
            if (
               (spec.kind === "arch" || spec.kind === "turret") &&
               body + bodyRows + under(x) - y <= 6
            ) {
               col =
                  mod(x, 9) === 0 ? s.ringJoint : s.ring[Math.floor(x / 9) % 2];
            }
         }
         if (col) put(c, x, y, col);
      }
   }

   // the kinds' undersides
   const span = bottom;
   if (spec.kind === "corbels") {
      for (let x = 6; x < w - 6; x += 24) {
         for (let k = 0; k < 4; k++)
            for (let dx = -5 + k; dx <= 5 - k; dx++)
               put(c, x + dx, span + k, k === 3 ? s.blockUnder : s.block);
      }
      if (w > 200) {
         gargoyle(c, s, 2, span, -1);
         gargoyle(c, s, w - 3, span, 1);
      }
   } else if (spec.kind === "arcade") {
      const n = Math.max(3, Math.round(w / 170));
      const pitch = w / n;
      for (let i = 0; i <= n; i++) {
         const px = Math.round(i * pitch);
         for (let y = span; y < span + 30; y++)
            for (let dx = -5; dx <= 5; dx++) {
               const x = px + dx;
               if (x < 0 || x >= w) continue;
               put(c, x, y, Math.abs(dx) === 5 ? s.shade : ashlar(s, x, y, 9));
            }
      }
      // round arches between the piers
      for (let i = 0; i < n; i++) {
         const cx = (i + 0.5) * pitch;
         const r = pitch / 2 - 5;
         for (let x = Math.ceil(cx - r - 5); x <= cx + r + 5; x++) {
            const dx = x - cx;
            const archY =
               Math.abs(dx) < r
                  ? Math.round(
                       span +
                          30 -
                          Math.min(28, Math.sqrt(r * r - dx * dx) * 0.75),
                    )
                  : span + 30;
            for (let y = span; y < Math.min(span + 30, archY); y++)
               put(
                  c,
                  x,
                  y,
                  archY - y <= 3 ? s.ring[(x >> 3) % 2] : ashlar(s, x, y, 11),
               );
         }
         if (i % 2 === (n > 3 ? 1 : 0) || n === 3) {
            if (!(n === 3 && i !== 1)) {
               hangLantern(c, Math.round(cx), span + 3, span + 38);
               lamps.push({ x: Math.round(cx), y: span + 38, r: 64 });
            }
         }
      }
   } else if (spec.kind === "swags") {
      const n = Math.max(2, Math.round(w / 160));
      for (let i = 0; i < n; i++) {
         const xa = Math.round((i * w) / n) + 4;
         const xb = Math.round(((i + 1) * w) / n) - 4;
         for (let x = xa; x <= xb; x++) {
            const t = (x - xa) / Math.max(1, xb - xa);
            const y = Math.round(
               body + bodyRows + 2 + Math.sin(Math.PI * t) * 14,
            );
            put(c, x, y, x % 3 ? IRON_MID : IRON_DARK);
         }
         for (const rx of [xa, xb]) {
            put(c, rx, body + bodyRows, IRON_DARK);
            put(c, rx, body + bodyRows + 1, IRON_MID);
         }
      }
   } else if (spec.kind === "turret" && w > 160) {
      // a small turret under the right end, its window lit
      const tw = phone ? 30 : 40;
      const x0 = w - tw;
      for (let y = body; y < h - 4; y++)
         for (let x = x0; x < w; x++) {
            let col = ashlar(s, x, y, 13);
            if (x < x0 + 2) col = s.lit;
            if (y === h - 5) col = s.blockUnder;
            put(c, x, y, col);
         }
      const wx = x0 + Math.round(tw / 2);
      lancet(c, s, wx, body + 6, h - 14, phone ? 5 : 7, true);
      lamps.push({ x: wx, y: h - 24, r: 54 });
   }

   // the lanterns hung under the span
   const hangAt = (fx: number) => {
      const x = Math.round(w * fx);
      let top = deck;
      while (top < h - 1 && c.data[((top + 1) * w + x) * 4 + 3]) top++;
      const gy = Math.min(h - 12, top + 22);
      hangLantern(c, x, top + 1, gy);
      lamps.push({ x, y: gy, r: 72 });
   };
   if (spec.kind === "arch") (phone ? [0.5] : [0.3, 0.7]).forEach(hangAt);
   if (spec.kind === "corbels" && !spec.sconce) hangAt(0.5);
   if (spec.kind === "turret") hangAt(phone ? 0.35 : 0.22);
   if (spec.kind === "swags" && !phone) hangAt(0.2);

   // banners hung from the span's foot, away from the lanterns
   if (spec.banners) {
      const xs = phone ? [0.16, 0.84] : [0.12, 0.5, 0.88];
      for (const fx of xs) {
         const x = Math.round(w * fx);
         if (lamps.some((l) => Math.abs(l.x - x) < 30)) continue;
         let top = deck;
         while (top < h - 1 && c.data[((top + 1) * w + x) * 4 + 3]) top++;
         banner(c, x, top + 1, Math.min(40, h - top - 4), 6);
      }
   }
   if (spec.sconce) {
      const x = Math.round(w / 2);
      sconce(c, x, body + bodyRows);
      lamps.push({ x, y: body + bodyRows + 5, r: 66 });
   }

   // the lantern on its post, and its light glinting on the wet deck
   if (post !== null && !phone) {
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

   drain(light(c, lamps, 1.5));
   return { canvas: c, lamps };
};

/** The hero's hung slab (Tristan, 2026-12-01): a short slab of the bridges'
    stone hung on two chains from above, `w` wide; the chains run up the
    canvas, `h` tall, the slab at its foot. The companion stands on it to
    light the intro's lantern. */
export const paintPerch = (w: number, h: number): Canvas => {
   const c = make(w, h);
   const s = stoneAt(1.1);
   const slab = 9;
   const top = h - slab - 6;
   for (const x of [5, w - 6])
      for (let y = 0; y < top; y++) {
         put(c, x, y, y % 3 === 0 ? IRON_DARK : IRON_MID);
         if (y % 3 === 1) put(c, x + 1, y, IRON_DARK);
      }
   for (let y = top; y < h; y++)
      for (let x = 0; x < w; x++) {
         const under = y - (top + slab);
         // the slab, then a corbelled underside narrowing to a point
         if (under >= 0 && (x < under * 3 + 4 || x >= w - under * 3 - 4))
            continue;
         let col = ashlar(s, x, y, 21);
         if (y === top) col = s.blockTop;
         else if (y === top + slab - 1) col = s.blockUnder;
         else if (under >= 0) col = under === 5 ? s.blockUnder : s.block;
         if (x < 2 && under < 0) col = s.lit;
         put(c, x, y, col);
      }
   // rings where the chains meet the slab
   for (const x of [5, w - 6]) {
      put(c, x - 1, top - 1, IRON_MID);
      put(c, x + 1, top - 1, IRON_MID);
   }
   return c;
};
