/* The page's world, painted in code (Tristan, 2026-12-01): a rain-soaked
   city of stone at night, lit by lanterns, that the page descends through
   into the footer's cloister. Mood: City of Tears and Dead Cells, a touch
   of Shadow Keep's walls; every shape here is original. It is cut from the
   footer's own stone (stone.ts: palette, noise, dither, light) on its 1x
   grid, so the descent ends in the same courtyard.

   Four depths, slowest first:
   - far: the city's skyline: towers and spires, needle and dome tops, thin
     bridges, a few lit windows, sinking into fog under a soft glow;
   - halls (L2): the tower tops that frame the hero, a high bridge hung with
     lanterns; a great pointed arch into the hall; the hall's tall lancet
     windows between engaged columns, each column with a lantern; then the
     cloister arcade at the footer's own bay, which the footer continues;
   - flanks (L3): near pillars at the page's sides, banded, with a lantern
     on a bracket every half tile and chains slung between them.
   Openings stay transparent, so each depth shows the ones behind it (and
   the rain falls through them).

   Every painter is a generator that yields every few rows, so World.tsx
   can paint a layer across frames without a long task; the same size
   always paints the same picture (P-6). */

import { drawLanternBody, IRON } from "@components/lantern/lanternArt";
import { bayer, C, hex, LIGHT, noise, relight, type Tint } from "./stone";

export type RGB = readonly [number, number, number];

export interface Canvas {
   w: number;
   h: number;
   data: Uint8ClampedArray;
}

/** A lantern's light: the glass centre and the pool's radius. */
export interface Lamp {
   x: number;
   y: number;
   r: number;
}

export type Painting = Generator<void, Canvas, void>;

const ROWS_PER_SLICE = 24;

export const make = (w: number, h: number): Canvas => ({
   w,
   h,
   data: new Uint8ClampedArray(Math.max(0, w * h * 4)),
});

export const put = (c: Canvas, x: number, y: number, col: RGB) => {
   if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
   const i = (y * c.w + x) * 4;
   c.data[i] = col[0];
   c.data[i + 1] = col[1];
   c.data[i + 2] = col[2];
   c.data[i + 3] = 255;
};
export const putHex = (c: Canvas) => (x: number, y: number, h: string) =>
   put(c, x, y, hex(h));
export const clear = (c: Canvas, x: number, y: number) => {
   if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
   c.data[(y * c.w + x) * 4 + 3] = 0;
};

export const scale = (col: RGB, k: number): RGB => [
   Math.round(col[0] * k),
   Math.round(col[1] * k),
   Math.round(col[2] * k),
];
export const mod = (a: number, n: number) => ((a % n) + n) % n;

/* A small seeded generator, so each layout is the same on every load. */
const seeded = (seed: number) => {
   let s = seed;
   return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
   };
};

/* ---- palette ---- */
const P = {
   skyTop: hex("#070a12"),
   sky: [hex("#080c15"), hex("#0a0f1a"), hex("#0b111e"), hex("#0d1423")],
   fog: hex("#0c1220"),
   fogLow: hex("#090d17"),
   glow: [hex("#0f1729"), hex("#121b30")],
   star: hex("#2c3850"),
   starHi: hex("#4a5b80"),
   back: hex("#0e1422"),
   backRim: hex("#151d30"),
   front: hex("#121a2a"),
   frontRim: hex("#1d2740"),
   winOff: hex("#0b0f19"),
   winCyan: hex("#0f5f7a"),
   winViolet: hex("#3d3278"),
   winHi: hex("#2a9cc0"),
   glass: [hex("#12708f"), hex("#2a9cc0"), hex("#46378a"), hex("#6a58c0")],
} as const;

/* The stone at a depth: the cloister's own colours, darker further back. */
export const stoneAt = (k: number) => ({
   stone: C.stone.map((h) => scale(hex(h), k)),
   joint: scale(hex(C.joint), k),
   ring: C.ring.map((h) => scale(hex(h), k)),
   ringJoint: scale(hex(C.ringJoint), k),
   soffit: scale(hex(C.soffit), k),
   lit: scale(hex(C.pierLit), k),
   shade: scale(hex(C.pierShade), k),
   block: scale(hex(C.block), k),
   blockTop: scale(hex(C.blockTop), k),
   blockUnder: scale(hex(C.blockUnder), k),
   plinth: scale(hex(C.plinth), k),
});
export type Stone = ReturnType<typeof stoneAt>;

/** Ashlar 16 x 8, staggered, quiet tonal noise; joints. */
export const ashlar = (s: Stone, x: number, y: number, seed = 1): RGB => {
   const course = Math.floor(y / 8);
   const off = (course % 2) * 8;
   if (y % 8 === 7 || mod(x + off, 16) === 15) return s.joint;
   const n = noise(Math.floor((x + off) / 16) * 31 + course * 17, 0, seed);
   return s.stone[Math.floor(n * 3)];
};

/* ---- light ---- */

const LEVELS = [0.46, 0.3, 0.17, 0.07];
const LEVEL_LIGHT: readonly Tint[] = [
   LIGHT.cyan,
   LIGHT.violet,
   LIGHT.violet,
   LIGHT.peach,
];
const NIGHT = LEVELS.length;

/** Lights every opaque pixel in the lamps' pools (the brightest pool wins),
    as the footer's lanterns light the cloister: dithered steps, the pool
    hanging below the glass. */
export function* light(
   c: Canvas,
   lamps: readonly Lamp[],
   strength = 1,
): Generator<void> {
   if (!lamps.length) return;
   const level = new Uint8Array(c.w * c.h).fill(NIGHT);
   for (const l of lamps) {
      const y0 = Math.max(0, Math.floor(l.y - l.r * 0.7));
      const y1 = Math.min(c.h, Math.ceil(l.y + l.r * 1.6));
      const x0 = Math.max(0, Math.floor(l.x - l.r));
      const x1 = Math.min(c.w, Math.ceil(l.x + l.r));
      for (let y = y0; y < y1; y++) {
         const below = y - (l.y + l.r * 0.35);
         const dy = below < 0 ? below * 1.5 : below * 0.6;
         for (let x = x0; x < x1; x++) {
            const p = y * c.w + x;
            if (!c.data[p * 4 + 3]) continue;
            const dx = x - l.x;
            const v =
               Math.sqrt(dx * dx + dy * dy) / l.r + (bayer(x, y) - 0.5) * 0.18;
            const lv =
               v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : v < 1.05 ? 3 : 4;
            if (lv < level[p]) level[p] = lv;
         }
         if (y % ROWS_PER_SLICE === 0) yield;
      }
   }
   for (let p = 0; p < level.length; p++) {
      const lv = level[p];
      if (lv === NIGHT) continue;
      const i = p * 4;
      const [r, g, b] = relight(
         c.data[i],
         c.data[i + 1],
         c.data[i + 2],
         LEVELS[lv] * strength,
         LEVEL_LIGHT[lv],
      );
      c.data[i] = r;
      c.data[i + 1] = g;
      c.data[i + 2] = b;
      if (p % (c.w * ROWS_PER_SLICE * 4) === 0) yield;
   }
}

/** The footer's lantern (prism glass) hanging on a chain from (x, top). */
export const hangLantern = (
   c: Canvas,
   x: number,
   top: number,
   glassY: number,
) => {
   const ph = putHex(c);
   for (let y = top; y < glassY - 13; y++)
      ph(x, y, y % 2 ? IRON.mid : IRON.dark);
   drawLanternBody(ph, x, glassY, "lit", 0, "prism");
};

/** A lantern on an iron bracket out from a wall face at `face`, reaching
    `dir` (-1 left, 1 right); the glass hangs `reach` px out. */
const bracketLantern = (
   c: Canvas,
   face: number,
   y: number,
   dir: -1 | 1,
   reach = 14,
): Lamp => {
   const gx = face + dir * reach;
   const arm = y - 19;
   const ph = putHex(c);
   for (
      let x = Math.min(face, gx - dir * 2);
      x <= Math.max(face, gx - dir * 2);
      x++
   ) {
      ph(x, arm - 1, IRON.edge);
      ph(x, arm, IRON.mid);
      ph(x, arm + 1, IRON.dark);
   }
   for (let k = 0; k <= 5; k++) {
      ph(face + dir * (5 - k), arm + 2 + k, IRON.mid);
      ph(face + dir * (5 - k), arm + 3 + k, IRON.dark);
   }
   for (let yy = arm - 3; yy <= arm + 9; yy++) ph(face, yy, IRON.dark);
   hangLantern(c, gx, arm + 1, y);
   return { x: gx, y, r: 0 };
};

/* ---- far: the skyline ---- */

type Roof = "needle" | "dome" | "crown";

const tower = (
   c: Canvas,
   x0: number,
   top: number,
   tw: number,
   body: RGB,
   rim: RGB,
   roof: Roof,
   windows: boolean,
   horizon: number,
) => {
   const x1 = x0 + tw;
   for (let y = Math.max(0, top); y < c.h; y++)
      for (let x = x0; x < x1; x++) put(c, x, y, x >= x1 - 1 ? rim : body);
   const cx = x0 + Math.floor(tw / 2);
   if (roof === "needle") {
      const rh = Math.round(tw * 1.9 + 6);
      for (let k = 0; k < rh; k++) {
         const half = Math.round((tw / 2) * (1 - k / rh));
         for (let x = cx - half; x <= cx + half; x++)
            put(c, x, top - k, x === cx + half ? rim : body);
      }
      for (let k = 0; k < 5; k++) put(c, cx, top - rh - k, rim);
      // pinnacles at the corners
      for (const px of [x0, x1 - 2])
         for (let k = 0; k < 7; k++) {
            put(c, px, top - k, body);
            if (k < 4) put(c, px + 1, top - k, body);
         }
   } else if (roof === "dome") {
      const r = tw / 2;
      const dh = Math.round(tw * 0.7);
      for (let k = 0; k < dh; k++) {
         const half = Math.round(r * Math.sqrt(Math.max(0, 1 - (k / dh) ** 2)));
         for (let x = cx - half; x <= cx + half; x++)
            put(c, x, top - k, x === cx + half ? rim : body);
      }
      const nh = Math.round(tw * 1.1);
      for (let k = 0; k < nh; k++)
         put(c, cx, top - dh - k, k % 9 === 4 ? rim : body);
      for (let x = cx - 1; x <= cx + 1; x++)
         put(c, x, top - dh - Math.round(nh * 0.35), rim);
   } else {
      for (let x = x0; x < x1; x++)
         if (mod(x - x0, 4) < 2) put(c, x, top - 1, body);
      for (let x = x0; x < x1; x++)
         if (mod(x - x0, 4) < 2) put(c, x, top - 2, body);
      if (tw > 20)
         for (let k = 0; k < tw; k++) {
            const half = Math.round(3 * (1 - k / tw));
            for (let x = cx - half; x <= cx + half; x++)
               put(c, x, top - 2 - k, body);
         }
   }
   if (!windows) return;
   // Lancets (round 4: the City of Tears' lit windows): two pixels wide with
   // a pointed head, lit here and there, a few burning brighter; a lit one
   // throws a faint sill of light under it.
   for (let wy = top + 7; wy < horizon + 30; wy += 11)
      for (let wx = x0 + 3; wx < x1 - 4; wx += 6) {
         const n = noise(wx, wy, 21);
         const lit = n < 0.13;
         const col =
            n < 0.025
               ? P.winHi
               : n < 0.1
                 ? P.winCyan
                 : lit
                   ? P.winViolet
                   : P.winOff;
         put(c, wx, wy, col);
         for (let k = 1; k < 5; k++) {
            put(c, wx - 0, wy + k, col);
            put(c, wx + 1, wy + k, col);
         }
         if (lit) put(c, wx, wy + 6, rim);
      }
};

/** A great cathedral of the far city (round 4): a nave between two
    buttressed towers, a tall spire over the crossing, a rose window and a
    row of tall lit lancets, the glass in the lanterns' cyans and violets. */
const cathedral = (c: Canvas, cx: number, base: number, size: number) => {
   const body = P.front;
   const rim = P.frontRim;
   const nw = Math.round(size * 1.3); // the nave's width
   const nh = Math.round(size * 1.15);
   const x0 = cx - Math.round(nw / 2);
   const top = base - nh;
   // the nave, its gable
   for (let y = top; y < c.h; y++)
      for (let x = x0; x < x0 + nw; x++) put(c, x, y, body);
   const gable = Math.round(nw * 0.45);
   for (let k = 0; k < gable; k++) {
      const half = Math.round((nw / 2) * (1 - k / gable));
      for (let x = cx - half; x <= cx + half; x++)
         put(c, x, top - k, x === cx + half ? rim : body);
   }
   // the towers flanking it, each with a needle
   const tw = Math.round(size * 0.32);
   const th = Math.round(size * 1.35);
   for (const tx of [x0 - tw + 2, x0 + nw - 2]) {
      tower(c, tx, base - th, tw, body, rim, "needle", false, base);
      // flying buttresses down to the nave
      for (let k = 0; k < 10; k++) {
         const bx = tx < cx ? tx + tw + k : tx - k;
         put(c, bx, top + 8 + Math.round(k * 1.4), rim);
      }
   }
   // the crossing spire
   const sh = Math.round(size * 1.6);
   for (let k = 0; k < sh; k++) {
      const half = Math.max(0, Math.round(6 * (1 - k / sh)));
      for (let x = cx - half; x <= cx + half; x++)
         put(c, x, top - gable + 4 - k, x === cx + half ? rim : body);
   }
   // the rose window
   const ry = top + Math.round(nh * 0.22);
   const rr = Math.max(7, Math.round(size * 0.13));
   for (let y = -rr; y <= rr; y++)
      for (let x = -rr; x <= rr; x++) {
         const d = Math.hypot(x, y);
         if (d > rr) continue;
         const a = Math.atan2(y, x);
         const spoke = Math.abs(Math.sin(a * 4)) < 0.22 || d < 1.5;
         put(
            c,
            cx + x,
            ry + y,
            d > rr - 1
               ? rim
               : spoke
                 ? rim
                 : P.glass[
                      (Math.floor((a + Math.PI) / (Math.PI / 4)) +
                         (d > rr / 2 ? 1 : 0)) %
                         4
                   ],
         );
      }
   // tall lancets along the nave
   const ly = ry + rr + 6;
   const lh = Math.round(nh * 0.42);
   // tall lancets along the nave: two lights each, a mullion between, a
   // pointed head and a transom, most of them lit
   const lw = 7;
   const pitch = Math.max(lw + 5, Math.round(nw / 6));
   for (let lx = x0 + 6; lx + lw < x0 + nw - 5; lx += pitch) {
      if (Math.abs(lx + lw / 2 - cx) < lw) continue;
      const lit = noise(lx, ly, 31) < 0.8;
      for (let k = 0; k < lh; k++)
         for (let dx = 0; dx < lw; dx++) {
            const head = Math.round(
               pointedHalf(lw / 2 + 1, lh * 0.18 - k) + 0.5,
            );
            if (k < lh * 0.18 && Math.abs(dx - (lw - 1) / 2) > head) continue;
            const frame =
               dx === 0 ||
               dx === lw - 1 ||
               dx === (lw - 1) / 2 ||
               k === Math.round(lh * 0.6);
            const glassCol = frame
               ? rim
               : P.glass[(Math.floor(k / 9) + (dx < lw / 2 ? 0 : 1)) % 4];
            put(c, lx + dx, ly + k, lit || frame ? glassCol : P.winOff);
         }
   }
};

const bridge = (
   c: Canvas,
   xa: number,
   xb: number,
   y: number,
   body: RGB,
   rim: RGB,
) => {
   const span = xb - xa;
   const depth = Math.min(22, Math.round(span * 0.2));
   for (let x = xa; x < xb; x++) {
      const t = (x - xa) / span;
      const thick = 3 + Math.round((depth - 3) * (1 - Math.sin(Math.PI * t)));
      for (let k = 0; k < thick; k++) put(c, x, y + k, k === 0 ? rim : body);
      if (mod(x - xa, 4) === 0) {
         put(c, x, y - 1, body);
         put(c, x, y - 2, body);
      }
      put(c, x, y - 3, body);
   }
};

/** The skyline, `horizon` rows down. */
export function* paintFar(w: number, h: number, horizon: number): Painting {
   const c = make(w, h);
   const gx = w * 0.7;
   const gy = horizon * 0.5;
   const gr = Math.max(220, Math.min(w, 1100) * 0.42);
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const b = bayer(x, y) - 0.5;
         let col: RGB;
         if (y < horizon) {
            const t = y / horizon;
            const k = Math.min(3, Math.max(0, Math.floor(t * 4 + b)));
            col = t < 0.08 ? P.skyTop : P.sky[k];
            const d = Math.hypot(x - gx, (y - gy) * 1.4) / gr + b * 0.25;
            if (d < 1) col = d < 0.5 ? P.glow[1] : P.glow[0];
            if (t < 0.72) {
               const s = noise(x, y, 11);
               if (s < 0.0011) col = noise(x, y, 12) < 0.25 ? P.starHi : P.star;
            }
         } else {
            const t = (y - horizon) / Math.max(1, h - horizon);
            col = t + b * 0.3 < 0.5 ? P.fog : P.fogLow;
         }
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   const rnd = seeded(97);
   // The back row: lower, narrower, no windows.
   for (let x = -20; x < w + 40;) {
      const tw = 10 + Math.floor(rnd() * 22);
      const th = horizon * (0.18 + rnd() * 0.3);
      const roof: Roof =
         rnd() < 0.45 ? "needle" : rnd() < 0.5 ? "dome" : "crown";
      tower(
         c,
         x,
         Math.round(horizon - th),
         tw,
         P.back,
         P.backRim,
         roof,
         false,
         horizon,
      );
      x += tw + 6 + Math.floor(rnd() * 40);
   }
   yield;
   // The front row: taller, windows lit here and there, bridges between.
   let prev: { right: number; top: number } | null = null;
   for (let x = -10; x < w + 40;) {
      const tw = 16 + Math.floor(rnd() * 30);
      const tall = rnd() < 0.2;
      const th = horizon * (tall ? 0.55 + rnd() * 0.3 : 0.24 + rnd() * 0.3);
      const top = Math.round(horizon - th);
      const roof: Roof =
         rnd() < 0.5 ? "needle" : rnd() < 0.55 ? "dome" : "crown";
      tower(c, x, top, tw, P.front, P.frontRim, roof, true, horizon);
      if (prev && x - prev.right > 18 && x - prev.right < 150 && rnd() < 0.5) {
         const by = Math.max(prev.top, top) + 24 + Math.floor(rnd() * 60);
         if (by < horizon - 20) {
            bridge(c, prev.right, x, by, P.front, P.frontRim);
            // lanterns hung under it, a lit point on a short chain
            for (
               let lx = prev.right + 8;
               lx < x - 6;
               lx += 16 + Math.floor(rnd() * 10)
            ) {
               put(c, lx, by + 4, P.frontRim);
               put(c, lx, by + 5, P.winHi);
               put(c, lx, by + 6, P.winCyan);
            }
         }
      }
      prev = { right: x + tw, top };
      x += tw + 14 + Math.floor(rnd() * 70);
      yield;
   }
   // Two great cathedrals rise out of the front row, one each side of the
   // glow, their glass lit (round 4).
   cathedral(
      c,
      Math.round(w * 0.24),
      horizon,
      Math.round(Math.min(110, horizon * 0.32)),
   );
   if (w > 900)
      cathedral(
         c,
         Math.round(w * 0.8),
         horizon + 10,
         Math.round(Math.min(80, horizon * 0.24)),
      );
   yield;
   // The city sinks into the fog: dissolve toward it below the horizon, and
   // a faint band of mist across the towers' lower floors.
   for (let y = Math.max(0, horizon - 120); y < h; y++) {
      const k = (y - (horizon - 40)) / 200;
      const band = Math.abs(y - (horizon - 80)) < 14;
      for (let x = 0; x < w; x++) {
         const b = bayer(x, y);
         if (b < k) put(c, x, y, k > 0.8 ? P.fogLow : P.fog);
         else if (band && b < 0.22) put(c, x, y, P.glow[0]);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   return c;
}

/* ---- halls (L2) ---- */

const HALL_K = 0.66; // the halls' stone, a step back from the footer's
const ARCADE_K = 0.9;

/** The towers' width at each side of the page, by the page's width. */
export const sideTowerW = (w: number) =>
   w >= 1280
      ? Math.min(380, Math.round((w - 1040) / 2) + 60)
      : w >= 768
        ? 72
        : 28;

/** Two arcs of radius r centred r/2 apart: a pointed arch's half-width at
    `up` rows above its spring, or -1 above the apex. */
const pointedHalf = (r: number, up: number) => {
   const k = r * 0.5;
   if (up >= Math.sqrt(r * r - k * k)) return -1;
   return Math.sqrt(r * r - up * up) - k;
};

/** Darkens every opaque pixel by f(x, y) (1 keeps it): the stone sinking
    into the dark away from the light. */
function* shade(
   c: Canvas,
   f: (x: number, y: number) => number,
): Generator<void> {
   for (let y = 0; y < c.h; y++) {
      for (let x = 0; x < c.w; x++) {
         const i = (y * c.w + x) * 4;
         if (!c.data[i + 3]) continue;
         const k = f(x, y);
         c.data[i] *= k;
         c.data[i + 1] *= k;
         c.data[i + 2] *= k;
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
}

/** A lancet window cut into stone and open onto what lies behind: a
    splayed reveal, a mullion, a transom and a round of tracery in the
    point, a sill. */
export const LIT_GLASS = [
   hex("#0b2a3a"),
   hex("#0f3b50"),
   hex("#1a2453"),
   hex("#2a2a63"),
];
export const lancet = (
   c: Canvas,
   s: Stone,
   cx: number,
   top: number,
   bottom: number,
   half: number,
   lit = false,
) => {
   const r = half * 2;
   const spring = top + Math.round(Math.sqrt(r * r - (r / 2) ** 2));
   for (let y = top; y < bottom; y++) {
      const hw = y >= spring ? half : pointedHalf(r, spring - y);
      if (hw < 0) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
         const fromL = x - (cx - hw);
         const fromR = cx + hw - x;
         if (fromL < 2) put(c, x, y, s.shade);
         else if (fromR < 3) put(c, x, y, s.soffit);
         else if (lit) {
            // lamplight inside, thickening toward the sill, cyan into violet
            const t = (y - top) / (bottom - top);
            const b = bayer(x, y);
            if (b < 0.3 + 0.55 * t)
               put(
                  c,
                  x,
                  y,
                  LIT_GLASS[Math.min(3, Math.floor(t * 3.2 + b * 0.8))],
               );
            else clear(c, x, y);
         } else clear(c, x, y);
      }
   }
   if (half >= 8) {
      for (let y = spring; y < bottom; y++) {
         put(c, cx, y, s.block);
         put(c, cx + 1, y, s.shade);
      }
      const ty = spring + Math.round((bottom - spring) * 0.55);
      for (let x = cx - half + 2; x < cx + half - 1; x++) {
         put(c, x, ty, s.blockTop);
         put(c, x, ty + 1, s.block);
      }
      const tr = Math.max(3, Math.round(half * 0.42));
      const tcy = spring - Math.round(tr * 0.9);
      for (let a = 0; a < 360; a += 4) {
         const t = (a * Math.PI) / 180;
         put(
            c,
            Math.round(cx + tr * Math.cos(t)),
            Math.round(tcy + tr * Math.sin(t)),
            s.block,
         );
      }
   }
   for (let x = cx - half - 3; x <= cx + half + 3; x++) {
      put(c, x, bottom, s.blockTop);
      put(c, x, bottom + 1, s.block);
      put(c, x, bottom + 2, s.block);
      put(c, x, bottom + 3, s.blockUnder);
   }
};

/** A cornice: a top lit row, a moulded band, a shadowed underside. */
export const cornice = (
   c: Canvas,
   s: Stone,
   x0: number,
   x1: number,
   y: number,
   deep = 7,
) => {
   for (let x = x0; x < x1; x++)
      for (let k = 0; k < deep; k++)
         put(
            c,
            x,
            y + k,
            k === 0
               ? s.blockTop
               : k === deep - 1
                 ? s.blockUnder
                 : k === 2
                   ? s.ring[1]
                   : s.block,
         );
};

/** A gargoyle under a ledge, its head out toward `dir`: a crouched
    silhouette in shadowed stone, an eye socket, a spout. */
const GARGOYLE = [
   "..ssss......",
   ".ssssss.....",
   "sssssssss...",
   "ssssbbssss..",
   ".sssssssssss",
   "..ss..ss..e.",
];
export const gargoyle = (
   c: Canvas,
   s: Stone,
   x: number,
   y: number,
   dir: -1 | 1,
) => {
   GARGOYLE.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
         const ch = row[rx];
         if (ch === ".") continue;
         const col =
            ch === "b"
               ? s.joint
               : ch === "e"
                 ? s.soffit
                 : ry === 0
                   ? s.blockTop
                   : s.block;
         put(c, x + dir * rx, y + ry, col);
      }
   });
};

/** A short balustrade on a cornice: rail, balusters, plinth. */
export const balustrade = (
   c: Canvas,
   s: Stone,
   x0: number,
   x1: number,
   y: number,
) => {
   for (let x = x0; x < x1; x++) {
      put(c, x, y, s.blockTop);
      put(c, x, y + 1, s.block);
      const m = mod(x - x0, 7);
      for (let k = 2; k < 13; k++)
         if (m === 2 || m === 3 || (m === 1 && k > 4 && k < 10))
            put(c, x, y + k, m === 3 ? s.shade : s.block);
      put(c, x, y + 13, s.block);
   }
};

/* A hanging banner, Shadow Keep's: dark violet cloth with a lilac border,
   a diamond device, a swallowtail foot. */
const CLOTH = hex("#24183a");
const CLOTH_LIT = hex("#2f2150");
const TRIM = hex("#4b3a73");
const DEVICE = hex("#7e68b8");
export type BannerCut = "swallow" | "point" | "fringe";
export type BannerDevice = "diamond" | "ring" | "cross";

export const banner = (
   c: Canvas,
   cx: number,
   top: number,
   len: number,
   half: number,
   cut: BannerCut = "swallow",
   device: BannerDevice = "diamond",
) => {
   const rod = hex(IRON.mid);
   for (let x = cx - half - 3; x <= cx + half + 3; x++) put(c, x, top, rod);
   for (let y = top + 1; y < top + len; y++) {
      const fromFoot = y - (top + len - half);
      for (let x = cx - half; x <= cx + half; x++) {
         const d = Math.abs(x - cx);
         if (cut === "swallow" && fromFoot > 0 && d < fromFoot) continue;
         if (cut === "point" && fromFoot > 0 && d > half - fromFoot) continue;
         const edge = d >= half - 1 || y < top + 3;
         let col = edge ? TRIM : x < cx - 1 ? CLOTH_LIT : CLOTH;
         if (cut === "fringe" && y >= top + len - 4) {
            if (mod(x - cx, 2) === 1) continue;
            col = TRIM;
         }
         put(c, x, y, col);
      }
   }
   const dy = top + Math.round(len * 0.42);
   const r = Math.max(3, Math.round(half * 0.5));
   for (let k = -r; k <= r; k++)
      for (let x = cx - r; x <= cx + r; x++) {
         const dx = Math.abs(x - cx);
         const ad = Math.abs(k);
         const on =
            device === "diamond"
               ? dx + ad === r
               : device === "ring"
                 ? Math.abs(Math.round(Math.hypot(dx, ad)) - r) === 0
                 : dx === 0 || ad === 0;
         const fill = device === "diamond" && dx + ad < r;
         if (on) put(c, x, dy + k, DEVICE);
         else if (fill) put(c, x, dy + k, TRIM);
      }
};

/** A banner on its own, as a sprite (World.tsx sways it in a breeze). */
export const BANNER_VARIANTS: [BannerCut, BannerDevice][] = [
   ["swallow", "diamond"],
   ["point", "ring"],
   ["fringe", "cross"],
];
export const paintBanner = (variant: number, len: number, half: number) => {
   const [cut, device] = BANNER_VARIANTS[variant % BANNER_VARIANTS.length];
   const c = make(half * 2 + 7, len + 1);
   banner(c, half + 3, 0, len, half, cut, device);
   return c;
};

/** A niche with a hooded statue in it, `cx` its axis, `top` its crown. */
export const niche = (c: Canvas, s: Stone, cx: number, top: number) => {
   const hw = 7;
   const h = 34;
   for (let y = top; y < top + h; y++)
      for (let x = cx - hw; x <= cx + hw; x++) {
         const dx = x - cx;
         const up = top + hw - y;
         if (up > 0 && Math.hypot(dx, up) > hw) continue;
         put(
            c,
            x,
            y,
            Math.abs(dx) === hw || (up > 0 && Math.hypot(dx, up) > hw - 1.2)
               ? s.soffit
               : s.joint,
         );
      }
   // the statue: a hooded figure in pale stone, lit from the left
   const fig = [
      "..sss..",
      ".sssss.",
      ".sddds.",
      "..sss..",
      ".sssss.",
      "sssssss",
      "sssssss",
      ".sssss.",
      ".sssss.",
      ".sssss.",
      ".sssss.",
      ".sssss.",
      "sssssss",
   ];
   fig.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
         const ch = row[rx];
         if (ch === ".") continue;
         put(
            c,
            cx - 3 + rx,
            top + 6 + ry * 2,
            ch === "d" ? s.joint : rx < 3 ? s.ring[1] : s.block,
         );
         put(
            c,
            cx - 3 + rx,
            top + 7 + ry * 2,
            ch === "d" ? s.joint : rx < 3 ? s.ring[1] : s.block,
         );
      }
   });
   for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
      put(c, x, top + h, s.blockTop);
      put(c, x, top + h + 1, s.blockUnder);
   }
};

/** A round window, `lit` with lamplight or open onto the city, a
    quatrefoil of tracery. */
export const oculus = (
   c: Canvas,
   s: Stone,
   cx: number,
   cy: number,
   r: number,
   lit: boolean,
) => {
   for (let y = cy - r - 2; y <= cy + r + 2; y++)
      for (let x = cx - r - 2; x <= cx + r + 2; x++) {
         const d = Math.hypot(x - cx, y - cy);
         if (d > r + 2) continue;
         if (d > r) {
            put(c, x, y, s.ring[0]);
            continue;
         }
         const tracery =
            Math.abs(x - cx) < 1 ||
            Math.abs(y - cy) < 1 ||
            Math.abs(d - r * 0.5) < 0.8;
         if (tracery) put(c, x, y, s.block);
         else if (lit)
            put(
               c,
               x,
               y,
               LIT_GLASS[
                  Math.min(
                     3,
                     Math.floor(
                        ((y - cy + r) / (2 * r)) * 3.2 + bayer(x, y) * 0.8,
                     ),
                  )
               ],
            );
         else clear(c, x, y);
      }
};

/** A prism crystal in an iron sconce, its foot at (x, y): another light. */
const CRYSTAL = [
   hex("#f1f8fb"),
   hex("#04c6f3"),
   hex("#ac67f4"),
   hex("#fcb28e"),
];
export const sconce = (c: Canvas, x: number, y: number) => {
   const iron = [hex(IRON.mid), hex(IRON.dark)];
   for (let k = 0; k < 7; k++) {
      put(c, x - 4 + k, y + 8, iron[0]);
      put(c, x - 3 + k, y + 9, iron[1]);
   }
   ["..w..", ".cwv.", "ccwvv", "ccwvp", ".cvp.", "..p.."].forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
         const ch = row[rx];
         if (ch === ".") continue;
         put(c, x - 2 + rx, y + 2 + ry, CRYSTAL["wcvp".indexOf(ch)]);
      }
   });
};

/** The left tower's inner face at `y` (the top piece's own coordinates,
    which at scroll 0 are the hero's): where its buttress steps out. */
export const towerFace = (w: number, y: number) =>
   sideTowerW(w) - 18 + Math.min(3, Math.floor(Math.max(0, y) / 170)) * 8;

/** The lanterns hung from the top piece's bridge, clear of the hero's own
    at the centre: their glass, in the piece's px (also where the intro's
    chain of light finds them). */
export const topLanterns = (w: number, h: number) => {
   const tw = sideTowerW(w);
   const deck = Math.round(Math.min(110, h * 0.1));
   const xa = tw - 18;
   const xb = w - tw + 18;
   const span = xb - xa;
   const rise = Math.min(70, Math.round(span * 0.09));
   const xs =
      w >= 1280
         ? [xa + 46, w * 0.27, w * 0.73, xb - 46]
         : w >= 768
           ? [xa + 40, xb - 40]
           : [w * 0.12, w * 0.88];
   return xs.map((lx, i) => {
      const x = Math.round(lx);
      const t = (x - xa) / span;
      const under = deck + 12 + Math.round(rise * (1 - Math.sin(Math.PI * t)));
      return { x, y: under + 40 + (i % 2) * 36 };
   });
};

/** The top of the descent, behind the hero and About: a great buttressed
    tower at each side, its windows open onto the skyline, ledges on
    gargoyles; a high bridge between them, a balustrade along it and
    lanterns hung from it. Everything between stays open onto the city. */
export function* paintTop(w: number, h: number): Painting {
   const c = make(w, h);
   const s = stoneAt(HALL_K);
   const tw = sideTowerW(w);
   const deck = Math.round(Math.min(110, h * 0.1));
   const windowLamps: Lamp[] = [];
   const STEP = 170;
   const edgeAt = (y: number) =>
      tw - 18 + Math.min(3, Math.floor(y / STEP)) * 8;
   for (let y = 0; y < h; y++) {
      const edge = edgeAt(y);
      for (let x = 0; x < w; x++) {
         const d = Math.min(x, w - 1 - x);
         if (d >= edge) continue;
         let col = ashlar(s, x, y, 4);
         // quoins: long and short blocks up the inner corner, a shade lighter
         if (
            d >= edge - 12 &&
            d < edge - 2 &&
            Math.floor(y / 8) % 2 === 0 &&
            d >= edge - (Math.floor(y / 16) % 2 ? 12 : 7)
         )
            col = y % 8 === 7 ? s.joint : s.ring[0];
         if (d >= edge - 2) col = s.lit;
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   // ledges where the buttress steps out, each on a gargoyle
   for (let k = 1; k * STEP < h; k++) {
      const y = k * STEP - 7;
      const edge = edgeAt(k * STEP);
      cornice(c, s, 0, edge + 4, y);
      cornice(c, s, w - edge - 4, w, y);
      if (tw >= 60) {
         gargoyle(c, s, edge + 3, y + 7, 1);
         gargoyle(c, s, w - edge - 4, y + 7, -1);
      }
   }
   yield;
   // windows open onto the city, stacked up each tower
   if (tw >= 60) {
      const half = tw >= 200 ? 20 : tw >= 120 ? 14 : 8;
      const xs = tw >= 200 ? [0.3, 0.68] : [0.5];
      for (let y = 150; y + 220 < h; y += 340)
         for (const f of xs) {
            const lx = Math.round(tw * f) - 10;
            for (const x of [lx, w - lx]) {
               const lit = noise(x, y, 31) < 0.45;
               lancet(c, s, x, y, y + 200, half, lit);
               if (lit) windowLamps.push({ x, y: y + 150, r: 70 });
            }
         }
   }
   yield;
   // The bridge: a balustrade, a deck, a ring of voussoirs under its arch.
   const xa = tw - 18;
   const xb = w - tw + 18;
   const span = xb - xa;
   const rise = Math.min(70, Math.round(span * 0.09));
   const underAt = (x: number) => {
      const t = (x - xa) / span;
      return deck + 12 + Math.round(rise * (1 - Math.sin(Math.PI * t)));
   };
   for (let x = xa; x < xb; x++) {
      const under = underAt(x);
      for (let y = deck; y <= under; y++) {
         let col = ashlar(s, x, y, 5);
         if (y === deck) col = s.blockTop;
         else if (under - y < 7) {
            const t = (x - xa) / span;
            col =
               (x + Math.round(t * 40)) % 11 === 0
                  ? s.ringJoint
                  : s.ring[Math.floor(x / 11) % 2];
         } else if (under - y < 9) col = s.soffit;
         put(c, x, y, col);
      }
   }
   balustrade(c, s, xa, xb, deck - 14);
   yield;
   // Lanterns hung from the bridge, clear of the hero's own at the centre.
   const lamps: Lamp[] = [];
   for (const l of topLanterns(w, h)) {
      hangLantern(c, l.x, underAt(l.x) + 1, l.y);
      lamps.push({ ...l, r: 110 });
   }
   // the stone darkens upward, away from the bridge's lanterns and the city's glow
   yield* shade(c, (_, y) => 0.62 + 0.38 * Math.min(1, y / (h * 0.8)));
   yield* light(c, [...lamps, ...windowLamps]);
   return c;
}

/** The way into the hall: a great shallow vault across the page (a span
    this wide can only be a four-centred arch), a ring of voussoirs, the
    wall above it, a lantern on a long chain at its crown. */
export function* paintStripA(w: number, h: number): Painting {
   const c = make(w, h);
   const s = stoneAt(HALL_K);
   const tw = sideTowerW(w) - 18;
   const half = w / 2 - tw;
   const spring = Math.round(h * 0.7);
   const rise = spring - 36; // the crown 36 rows from the top
   const cx = w / 2;
   for (let y = 0; y < h; y++) {
      const up = spring - y;
      const hw =
         y >= spring
            ? half
            : up < rise
              ? half * Math.sqrt(1 - (up / rise) ** 2)
              : -1;
      for (let x = 0; x < w; x++) {
         const d = Math.abs(x - cx);
         if (hw > 0 && d < hw) continue;
         let col = ashlar(s, x, y, 6);
         // the ring: 18 rows deep, measured on the ellipse
         const e = Math.hypot((x - cx) / half, Math.max(0, up) / rise);
         if (y < spring && e < 1 + 18 / rise) {
            const seg =
               (Math.atan2(Math.max(0, up) / rise, (x - cx) / half) / Math.PI) *
               41;
            col =
               seg - Math.floor(seg) < 0.1
                  ? s.ringJoint
                  : s.ring[Math.floor(seg) % 2];
            if (e < 1 + 3 / rise) col = s.soffit;
         }
         if (y >= spring && y < spring + 8 && d < half + 10)
            col = y === spring ? s.blockTop : s.block;
         if (d >= half && d < half + 2 && y >= spring) col = s.lit;
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   // the keystone, and the crown's lantern
   const crown = spring - rise;
   for (let y = crown - 20; y < crown + 4; y++)
      for (let x = Math.round(cx) - 9; x <= Math.round(cx) + 9; x++)
         put(
            c,
            x,
            y,
            y === crown - 20
               ? s.blockTop
               : Math.abs(x - cx) > 8
                 ? s.joint
                 : s.block,
         );
   const gy = Math.min(h - 20, crown + 90);
   hangLantern(c, Math.round(cx), crown + 4, gy);
   yield* shade(c, (_, y) => 0.7 + 0.3 * (y / h));
   yield* light(c, [{ x: Math.round(cx), y: gy, r: 140 }]);
   return c;
}

/** Where the hall's banners hang in a storey (sprites, so they can sway):
    under the cornice on every other column. */
export const hallBanners = (w: number) => {
   const pitch = hallPitch(w);
   const cw = Math.round(pitch * 0.12);
   const origin = Math.round(w / 2);
   const out: { x: number; y: number; len: number; half: number }[] = [];
   const n = Math.ceil(w / pitch) + 1;
   for (let k = -n; k <= n; k++) {
      if (mod(k, 2) !== 0) continue;
      const x = Math.round(origin + k * pitch + pitch / 2);
      if (x < -40 || x > w + 40) continue;
      out.push({ x, y: 80, len: 150, half: Math.max(7, Math.round(cw * 0.7)) });
   }
   return out;
};

/** The hall's window pitch, by the page's width. */
const hallPitch = (w: number) => (w >= 1280 ? 240 : w >= 768 ? 200 : 150);
export const HALL_TILE = 600;

/** One storey of the hall, to repeat down the page: a cornice on
    gargoyles, tall lancet windows open onto the city, engaged columns
    between them hung with banners, each with a lantern on its face, and a
    gallery with a balustrade along the windows' feet. */
export function* paintHallTile(w: number): Painting {
   const h = HALL_TILE;
   const c = make(w, h);
   const s = stoneAt(HALL_K);
   const pitch = hallPitch(w);
   const half = Math.round(pitch * 0.17);
   const cw = Math.round(pitch * 0.12);
   const origin = Math.round(w / 2);
   const gallery = 512;
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         let col = ashlar(s, x, y, 7);
         // engaged columns midway between windows
         const m = mod(x - origin - pitch / 2, pitch);
         const fromCol = Math.min(m, pitch - m);
         if (fromCol <= cw && y >= 12) {
            const left = m > pitch / 2;
            col = ashlar(s, x, y + 3, 8);
            if (fromCol > cw - 2) col = left ? s.lit : s.shade;
            else if (fromCol < 2) col = s.ring[0];
            if (y >= 58 && y < 70) col = y === 58 ? s.blockTop : s.block;
         }
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   cornice(c, s, 0, w, 0, 12);
   cornice(c, s, 0, w, gallery, 10);
   balustrade(c, s, 0, w, gallery - 14);
   const lamps: Lamp[] = [];
   const n = Math.ceil(w / pitch) + 1;
   for (let k = -n; k <= n; k++) {
      const wx = origin + k * pitch;
      if (wx + half > -pitch && wx - half < w + pitch) {
         // every third window lamplit, the rest open onto the city; a
         // round window over each, lit over the open ones
         const lit = mod(k, 3) === 1;
         lancet(c, s, wx, 84, gallery - 18, half, lit);
         oculus(c, s, wx, 44, Math.min(12, Math.round(half * 0.55)), !lit);
         if (lit) lamps.push({ x: wx, y: 300, r: 70 });
         else lamps.push({ x: wx, y: 44, r: 34 });
      }
      const col = Math.round(wx + pitch / 2);
      if (col < -40 || col > w + 40) continue;
      if (pitch >= 200)
         gargoyle(c, s, col - 6 * (k % 2 ? 1 : -1), 12, k % 2 ? 1 : -1);
      // banners (sprites, hallBanners) on the even columns; a statue in a
      // niche on the odd ones; a lantern on every other column
      if (mod(k, 2) === 1) niche(c, s, col, 150);
      if (mod(k, 2) === 0)
         lamps.push({ ...bracketLantern(c, col - cw, 330, -1, 12), r: 100 });
      yield;
   }
   // darker toward the storey's top, away from the lanterns
   yield* shade(c, (_, y) => 0.68 + 0.32 * Math.min(1, y / 420));
   yield* light(c, lamps);
   return c;
}

/* The footer's arcade (Footer/scenes/lantern/paint.ts): its arch radius,
   pier and bay, aligned as the footer aligns them, so the cloister the page
   descends into is the one the footer opens on. */
const OPEN_R = 60;
const PIER_W = 56;
const BAY = OPEN_R * 2 + PIER_W;

/** The ground floor: the cloister's arcade at the footer's bay, lanterns on
    every pier, the openings onto the night, sinking to black at its foot,
    where the footer's own arcade takes over. */
export function* paintStripB(w: number, h: number): Painting {
   const c = make(w, h);
   const s = stoneAt(ARCADE_K);
   const fx = Math.round(w / 2) - 50;
   const floor = h - 60;
   const sill = floor - 8;
   const spring = Math.round(floor * 0.48);
   const openingOf = (x: number) => fx + Math.round((x - fx) / BAY) * BAY;
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const oc = openingOf(x);
         const dx = x - oc;
         const pierX = Math.abs(Math.abs(dx) - BAY / 2);
         const ad = Math.hypot(dx, spring - y);
         const open =
            y < sill && Math.abs(dx) < OPEN_R && (y >= spring || ad < OPEN_R);
         if (open) {
            if (y < spring && ad > OPEN_R - 5) put(c, x, y, s.soffit);
            continue;
         }
         let col = ashlar(s, x, y, 1);
         if (y < spring && ad < OPEN_R + 9 && Math.abs(dx) < OPEN_R + 9) {
            const seg = (Math.atan2(spring - y, dx) / Math.PI) * 11;
            col =
               seg - Math.floor(seg) < 0.12 || ad > OPEN_R + 8
                  ? s.ringJoint
                  : s.ring[Math.floor(seg) % 2];
         }
         if (pierX <= PIER_W / 2 && y >= spring) {
            const fromLeft = dx > 0 ? dx - OPEN_R : dx + BAY - OPEN_R;
            if (fromLeft >= 0 && fromLeft < 2) col = s.lit;
            if (fromLeft >= PIER_W - 3) col = s.shade;
         }
         if (pierX <= PIER_W / 2 + 4 && y >= spring - 6 && y < spring)
            col =
               y === spring - 6
                  ? s.blockTop
                  : y === spring - 1
                    ? s.blockUnder
                    : s.block;
         if (y >= sill) col = y === sill ? s.blockTop : s.plinth;
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   const lamps: Lamp[] = [];
   const ly = spring + 40;
   for (
      let k = Math.floor(-fx / BAY) - 1;
      fx + BAY / 2 + k * BAY < w + BAY;
      k++
   ) {
      const pier = fx + BAY / 2 + k * BAY;
      // every other pier carries a pair of lanterns; the bare ones a
      // statue in a niche above the impost (and a banner, a sprite)
      if (mod(k, 2) !== 0) {
         niche(c, s, pier, spring - 46);
         continue;
      }
      for (const side of [-1, 1] as const) {
         const face = pier + (side * PIER_W) / 2;
         const lamp = bracketLantern(c, face, ly, side, 11);
         lamps.push({ ...lamp, r: 84 });
      }
   }
   yield;
   yield* light(c, lamps);
   // its foot sinks into the night the footer rises from
   for (let y = floor - 40; y < h; y++) {
      const k = (y - (floor - 40)) / 100;
      for (let x = 0; x < w; x++) if (bayer(x, y) < k) put(c, x, y, P.fogLow);
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   return c;
}

/** Where the arcade's banners hang (sprites): on each bare pier's face,
    from just under its impost. */
export const arcadeBanners = (w: number, h: number) => {
   const fx = Math.round(w / 2) - 50;
   const floor = h - 60;
   const spring = Math.round(floor * 0.48);
   const out: { x: number; y: number; len: number; half: number }[] = [];
   for (
      let k = Math.floor(-fx / BAY) - 1;
      fx + BAY / 2 + k * BAY < w + BAY;
      k++
   ) {
      if (mod(k, 2) === 0) continue;
      out.push({
         x: Math.round(fx + BAY / 2 + k * BAY),
         y: spring + 4,
         len: 110,
         half: 9,
      });
   }
   return out;
};

/* ---- flanks (L3) ---- */

export const FLANK_TILE = 960;
/** Where each flank's lanterns hang in a tile: rows, from its top. */
export const FLANK_LAMPS = [220, 700];
/** The tile reaches this far past the flank, over the page's edge, so a
    lantern on the pillar's face hangs out toward the page (behind it). */
export const FLANK_OVERHANG = 24;
/** A flank lantern's glass, from the flank's inner edge. */
export const FLANK_LAMP_OUT = 14;

/** A near pillar at the inner edge of the left flank (`fw` wide), banded,
    a lantern reaching from its face toward the page every half tile; on
    wide flanks a second pillar at the outer edge and chains slung between
    the two. The right flank is this one mirrored. */
export function* paintFlankTile(fw: number): Painting {
   const h = FLANK_TILE;
   const c = make(fw ? fw + FLANK_OVERHANG : 0, h);
   if (!fw) return c;
   const s = stoneAt(0.85);
   const pw = Math.min(fw, fw >= 200 ? 84 : 56);
   const x0 = fw - pw;
   const outer = fw >= 260 ? 46 : 0;
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < fw; x++) {
         const inPillar = x >= x0;
         const inOuter = outer > 0 && x < outer;
         if (!inPillar && !inOuter) continue;
         let col = ashlar(s, x, y, 9);
         const band = mod(y, 480);
         if (band < 14)
            col =
               band === 0 ? s.blockTop : band === 13 ? s.blockUnder : s.block;
         if (inPillar) {
            if (x >= fw - 3)
               col = s.lit; // the face toward the page
            else if (x < x0 + 4 && x0 > 0) col = s.shade;
         } else if (x >= outer - 3) col = s.lit;
         put(c, x, y, col);
      }
      if (y % ROWS_PER_SLICE === 0) yield;
   }
   // a gargoyle under each band, out toward the page
   if (fw >= 100) for (const by of [14, 494]) gargoyle(c, s, fw - 2, by, 1);
   // a lantern at the first, a prism crystal in a sconce at the second
   const lamps: Lamp[] = FLANK_LAMPS.map((ly, i) => {
      if (i === 1) {
         sconce(c, fw + FLANK_LAMP_OUT - 6, ly - 8);
         return { x: fw + FLANK_LAMP_OUT - 6, y: ly - 3, r: 100 };
      }
      return { ...bracketLantern(c, fw - 1, ly, 1, FLANK_LAMP_OUT), r: 120 };
   });
   if (outer) {
      // chains slung from pillar to pillar
      for (const cy of [440, 920]) {
         const xa = outer;
         const xb = x0;
         for (let x = xa; x < xb; x++) {
            const t = (x - xa) / (xb - xa);
            const y = Math.round(
               cy + Math.sin(Math.PI * t) * Math.min(60, (xb - xa) * 0.25),
            );
            put(c, x, y, x % 3 ? hex(IRON.mid) : hex(IRON.dark));
         }
      }
   }
   yield* light(c, lamps);
   return c;
}
