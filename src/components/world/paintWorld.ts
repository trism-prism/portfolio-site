/* The page's world behind the reading column (spec 3.1; answers 4, 5, 6),
   drawn in code from the footer cloister's stone (stone.ts) on its 1x grid,
   so it is cut from the same stone as the courtyard it descends into.

   L1, the distant architecture, is three zones and two strips (answer 5):
   - Zone 1, the upper tower: open sky with sparse stars, far spires and a
     battlement line (Hero and About);
   - Strip A, the vault cap: a wide arch lintel with ribs closes the sky;
   - Zone 2, the cloister hall: a repeating 640 px tile of tall pointed
     windows on the night between broad piers (Experience to Stats);
   - Strip B, the ground-floor arches: the windows widen and drop to the
     footer's own arch size and bay, with a faint floor bounce (Contact).
   L2, the midground, is a 1000 px tile of fluted pilaster for each flank
   with one dim sconce, lit only on its own stone (answer 6).

   Luminance (answer 4): broad fills stay in the abyss range (#080b12 to
   #121826); only rims and edges reach the 18-22 % highlight cap. The only
   light is the sconces' own, local to their pilaster. Pure and
   deterministic (P-6): every painter returns RGBA for a given size. */

import { bayer, noise } from "./stone";

type RGB = [number, number, number];
const rgb = (h: string): RGB => [
   parseInt(h.slice(1, 3), 16),
   parseInt(h.slice(3, 5), 16),
   parseInt(h.slice(5, 7), 16),
];

/* The world's palette: the cloister's night, pushed down to sit behind copy. */
const W = {
   void: rgb("#080b12"),
   far: rgb("#101623"), // far silhouettes
   mid: rgb("#121826"), // nearer silhouettes, piers: the fill cap (answer 4)
   wall: rgb("#111723"), // the hall's wall
   sky: rgb("#0a0f1a"), // the night through a window
   skyDeep: rgb("#080b12"),
   joint: rgb("#0c111b"),
   rim: rgb("#26324a"), // highlight cap, low end (answer 4)
   rimHi: rgb("#314261"), // highlight cap, high end
   star: rgb("#2c3850"),
   iron: rgb("#2b2433"),
   glass: rgb("#04c6f3"),
   glow: rgb("#0b627e"),
   bounce: rgb("#0e3b50"),
} as const;

export interface Canvas {
   w: number;
   h: number;
   data: Uint8ClampedArray;
}

const make = (w: number, h: number): Canvas => ({
   w,
   h,
   data: new Uint8ClampedArray(Math.max(0, w * h * 4)),
});

const put = (c: Canvas, x: number, y: number, col: RGB, a = 255) => {
   if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
   const i = (y * c.w + x) * 4;
   c.data[i] = col[0];
   c.data[i + 1] = col[1];
   c.data[i + 2] = col[2];
   c.data[i + 3] = a;
};

const span = (c: Canvas, x0: number, x1: number, y: number, col: RGB) => {
   for (let x = Math.max(0, x0); x < Math.min(c.w, x1); x++) put(c, x, y, col);
};

/** A pointed (two-centred) arch's half-width at height `up` above spring. */
const pointedHalf = (r: number, up: number) => {
   // Two arcs of radius r, centred r * 0.5 to either side of the axis.
   const k = r * 0.5;
   const dy = up;
   if (dy >= Math.sqrt(r * r - k * k)) return -1;
   return Math.sqrt(r * r - dy * dy) - k;
};

/* ---- Zone 1: the upper tower ---- */
export const paintZone1 = (w: number, h: number): Canvas => {
   const c = make(w, h);
   // Sparse stars in the upper half, deterministic.
   for (let y = 0; y < h * 0.55; y += 3)
      for (let x = 0; x < w; x += 3)
         if (noise(x, y, 11) < 0.012) put(c, x, y, W.star);
   // Far spires: a few towers, centred on narrow screens.
   const towers =
      w < 768
         ? [{ x: Math.round(w / 2), tw: 36, top: Math.round(h * 0.18) }]
         : [0.08, 0.2, 0.5, 0.8, 0.92].map((f, i) => ({
              x: Math.round(w * f),
              tw: 28 + (i % 2) * 14,
              top: Math.round(h * (0.14 + ((i * 7) % 5) * 0.05)),
           }));
   for (const t of towers) {
      const spire = Math.round(t.tw * 1.6);
      for (let y = t.top - spire; y < h; y++) {
         const half =
            y < t.top
               ? Math.round(((y - (t.top - spire)) / spire) * (t.tw / 2))
               : Math.round(t.tw / 2);
         span(c, t.x - half, t.x + half, y, W.far);
         // the moon side catches a rim
         if (y >= t.top - spire + 2 && noise(t.x, y, 3) < 0.7)
            put(c, t.x - half, y, W.rim);
         // a lit slit window or two
         if (y > t.top + 20 && y < t.top + 32 && Math.abs(0) === 0)
            span(c, t.x - 1, t.x + 1, y, W.joint);
      }
   }
   // The battlements across the zone's foot.
   const wall = h - 90;
   for (let y = wall; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const merlon = Math.floor(x / 14) % 2 === 0;
         if (y < wall + 10 && !merlon) continue;
         put(
            c,
            x,
            y,
            y === wall || (y === wall + 10 && !merlon) ? W.rim : W.mid,
         );
      }
   }
   return c;
};

/* ---- Strip A: the vault cap (about 320 px) ---- */
export const paintStripA = (w: number, h: number): Canvas => {
   const c = make(w, h);
   const cx = w / 2;
   const r = Math.max(w * 0.6, 320);
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         // a shallow arch whose soffit rises from the strip's foot
         const d = Math.hypot(x - cx, (h + r * 0.55 - y) * 1.2);
         if (d > r) put(c, x, y, W.mid);
         else if (d > r - 6) put(c, x, y, d > r - 1 ? W.rim : W.wall);
      }
   }
   // Ribs: radial joints across the band.
   for (let k = -6; k <= 6; k++) {
      const a = Math.PI / 2 + k * 0.14;
      for (let t = r - 40; t < r + 80; t++) {
         const x = Math.round(cx + Math.cos(a) * t);
         const y = Math.round(h + r * 0.55 - (Math.sin(a) * t) / 1.2);
         put(c, x, y, W.joint);
      }
   }
   // Corbel capitals at the flanks as the hall begins.
   for (const x0 of [0, w - 40])
      for (let y = h - 30; y < h; y++) span(c, x0, x0 + 40, y, W.wall);
   return c;
};

/* ---- Zone 2: the cloister hall, a 640 px repeating tile ---- */
export const HALL_TILE = 640;
export const paintHallTile = (w: number): Canvas => {
   const h = HALL_TILE;
   const c = make(w, h);
   const bay = w < 768 ? w : 200;
   const r = w < 768 ? Math.min(90, w * 0.22) : 70;
   const spring = 180; // where the window's arch springs, from the tile top
   const sill = 560;
   const offset = Math.round((w % bay) / 2);
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const bx = ((((x - offset) % bay) + bay) % bay) - bay / 2; // from the bay's axis
         let col: RGB = W.wall;
         // ashlar joints on the wall, very quiet
         if (y % 16 === 15 || (x + (Math.floor(y / 16) % 2) * 16) % 32 === 31)
            col = W.joint;
         // the window: a tall pointed opening onto the night
         let half = -1;
         if (y >= spring && y < sill) half = r * 0.5;
         else if (y < spring) half = pointedHalf(r, spring - y);
         if (half >= 0) {
            const ax = Math.abs(bx);
            if (ax < half) {
               col = (y + x) % 2 === 0 || bayer(x, y) > 0.3 ? W.sky : W.skyDeep;
               if (noise(x, y, 5) < 0.004) col = W.star;
            } else if (ax < half + 3) {
               col = ax < half + 1 && bx < 0 ? W.rim : W.mid;
            }
         }
         // the sill
         if (y >= sill && y < sill + 4 && Math.abs(bx) < r * 0.5 + 6)
            col = y === sill ? W.rim : W.mid;
         put(c, x, y, col);
      }
   }
   return c;
};

/* ---- Strip B: the ground-floor arches (about 480 px), the footer's own
   opening (radius 60) and bay (176), springing lower down the strip. ---- */
export const paintStripB = (w: number, h: number): Canvas => {
   const c = make(w, h);
   const OPEN_R = 60;
   const BAY = 176;
   const offset = Math.round(w / 2 - 50);
   for (let y = 0; y < h; y++) {
      const t = y / h; // 0 at the top, 1 where the footer begins
      const r = Math.round(36 + t * (OPEN_R - 36));
      const spring = Math.round(h * 0.25 + t * h * 0.35);
      for (let x = 0; x < w; x++) {
         const bx = (((x - offset) % BAY) + BAY) % BAY;
         const dx = bx < BAY / 2 ? bx : bx - BAY;
         let col: RGB = W.wall;
         if (y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 15)
            col = W.joint;
         const inside =
            Math.abs(dx) < r && (y >= spring || Math.hypot(dx, spring - y) < r);
         if (inside) col = bayer(x, y) < 0.5 ? W.sky : W.skyDeep;
         else if (Math.abs(dx) < r + 3 && y > spring - r - 3) col = W.mid;
         // the floor's cool bounce rising from below, dithered
         if (t > 0.7 && !inside && bayer(x, y) < (t - 0.7) * 0.9)
            col = W.bounce;
         put(c, x, y, col);
      }
   }
   return c;
};

/* ---- L2: a flank's pilaster, a 1000 px tile with one dim sconce ---- */
export const FLANK_TILE = 1000;
export const paintFlank = (
   w: number,
   side: -1 | 1,
   sconce: boolean,
): Canvas => {
   const h = FLANK_TILE;
   const c = make(w, h);
   if (w <= 0) return c;
   const pw = Math.min(w, w < 80 ? w : 72); // the pilaster's width
   // the pilaster hugs the outer edge; a wider flank shows a recessed bay
   const px0 = side < 0 ? 0 : w - pw;
   const sy = 420; // the sconce's glass, from the tile top
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const inP = x >= px0 && x < px0 + pw;
         if (!inP) {
            if (w >= 300) {
               // a recessed side arch bay beyond the pilaster
               const bx = side < 0 ? x - pw : w - pw - x;
               const bayW = w - pw;
               const axis = bayW / 2;
               const half = pointedHalf(axis * 0.8, 260 - (y % 1000));
               const open =
                  (y % 1000 >= 260 &&
                     y % 1000 < 900 &&
                     Math.abs(bx - axis) < axis * 0.4) ||
                  (y % 1000 < 260 && half >= 0 && Math.abs(bx - axis) < half);
               if (open) put(c, x, y, bayer(x, y) < 0.5 ? W.sky : W.skyDeep);
               else put(c, x, y, W.mid);
            }
            continue;
         }
         const lx = x - px0;
         let col: RGB = W.mid;
         // flutes: shallow vertical grooves
         if (pw >= 40 && lx > 6 && lx < pw - 6 && (lx - 6) % 8 === 0)
            col = W.joint;
         // the lit and shadowed edges, as the cloister's piers
         if (lx < 2) col = side < 0 ? W.void : W.rim;
         if (lx >= pw - 2) col = side < 0 ? W.rim : W.void;
         // capital and plinth bands every tile
         if (y % 500 < 6) col = y % 500 === 0 ? W.rim : W.wall;
         put(c, x, y, col);
      }
   }
   if (sconce && w >= 60) {
      // a dim sconce on the pilaster's face: bracket, cage, a cyan glass, and
      // a dithered bounce no wider than 64 px, on its own stone only
      const gx = px0 + Math.round(pw / 2);
      for (let dy = -32; dy <= 32; dy++)
         for (let dx = -32; dx <= 32; dx++) {
            const d = Math.hypot(dx, dy) / 32;
            const x = gx + dx;
            const y = sy + dy;
            if (d >= 1 || x < px0 || x >= px0 + pw) continue;
            if (bayer(x, y) < (1 - d) * 0.35) put(c, x, y, W.glow);
         }
      for (let y = sy - 8; y < sy + 7; y++)
         for (let x = gx - 3; x <= gx + 3; x++) {
            const edge = Math.abs(x - gx) === 3 || y === sy - 8 || y === sy + 6;
            put(
               c,
               x,
               y,
               edge
                  ? W.iron
                  : Math.abs(x - gx) < 2 && y > sy - 6
                    ? W.glass
                    : W.glow,
            );
         }
   }
   return c;
};
