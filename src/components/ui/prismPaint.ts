/* The prismatic field behind the main action (style spec D-28): an opal
   light in the spark's colours that drifts, warps and dissolves, with thin
   bright threads that form and fade and brief glints at changing spots.
   Pure and deterministic (P-6): the same size, time and seed give the same
   picture. Every colour it can produce keeps the night's ink label at 5:1
   or better (C-3), so the label never needs its own plate. */

/** The spark's glass colours (lanternArt.ts), in the order the field cycles them. */
export const PRISM_RAMP = [
   "#d1befb",
   "#04c6f3",
   "#f1f8fb",
   "#ac67f4",
   "#fcb28e",
] as const;
const WHITE: Rgb = [241, 248, 251];

type Rgb = [number, number, number];
const toRgb = (h: string): Rgb =>
   [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const RAMP = PRISM_RAMP.map(toRgb);

const fract = (x: number) => x - Math.floor(x);
const smooth = (x: number) => x * x * (3 - 2 * x);
const smoothstep = (a: number, b: number, x: number) => {
   const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
   return t * t * (3 - 2 * t);
};

/** Integer hash to [0, 1). */
const hash = (x: number, y: number, seed: number) => {
   let h =
      (Math.imul(x, 374761393) +
         Math.imul(y, 668265263) +
         Math.imul(seed, 2147483647)) |
      0;
   h = Math.imul(h ^ (h >>> 13), 1274126177);
   h ^= h >>> 16;
   return (h >>> 0) / 4294967296;
};

const noise = (x: number, y: number, seed: number) => {
   const xi = Math.floor(x);
   const yi = Math.floor(y);
   const u = smooth(x - xi);
   const v = smooth(y - yi);
   const a = hash(xi, yi, seed);
   const b = hash(xi + 1, yi, seed);
   const c = hash(xi, yi + 1, seed);
   const d = hash(xi + 1, yi + 1, seed);
   return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, seed: number) =>
   noise(x, y, seed) * 0.57 +
   noise(x * 2.03 + 17.1, y * 2.03 - 9.4, seed) * 0.29 +
   noise(x * 4.1 - 3.3, y * 4.1 + 5.8, seed) * 0.14;

/** The cyclic ramp at position h (any real number). */
export const rampAt = (h: number): Rgb => {
   const p = fract(h) * RAMP.length;
   const i = Math.floor(p);
   const t = smooth(p - i);
   const a = RAMP[i];
   const b = RAMP[(i + 1) % RAMP.length];
   return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
   ];
};

/** Glints: one may start in each slot; each lives GLINT_LIFE seconds. */
const GLINT_SLOT = 0.45;
const GLINT_LIFE = 1.4;
const GLINT_CHANCE = 0.55;

export interface PrismFieldOptions {
   /** One cell in CSS px: the pattern keeps its size whatever the cell. */
   cell: number;
   seed?: number;
}

/**
 * Paints the field into `data` (RGBA, `cols` × `rows` cells) at `t` seconds.
 */
export const paintPrismField = (
   data: Uint8ClampedArray,
   cols: number,
   rows: number,
   t: number,
   { cell, seed = 7 }: PrismFieldOptions,
) => {
   const s = 0.011; // field scale, per CSS px
   for (let y = 0; y < rows; y++) {
      const py = (y + 0.5) * cell;
      for (let x = 0; x < cols; x++) {
         const px = (x + 0.5) * cell;
         // Domain warp: the light folds through itself as it drifts.
         const qx = fbm(px * s + 0.05 * t, py * s * 1.7 - 0.03 * t, seed);
         const qy = fbm(
            px * s + 5.2 - 0.04 * t,
            py * s * 1.7 + 1.3 + 0.045 * t,
            seed + 1,
         );
         const v = fbm(
            px * s * 1.25 + 2.4 * qx + 0.02 * t,
            py * s * 2 + 2.4 * qy - 0.015 * t,
            seed + 2,
         );
         const c = rampAt(v * 1.5 + t * 0.012);
         // Threads: thin bright seams that form and fade as the field moves.
         const seam = 1 - Math.abs(2 * fract(v * 4.5 - t * 0.07) - 1);
         const w = smoothstep(0.88, 1, seam) * 0.6;
         const o = (y * cols + x) * 4;
         data[o] = c[0] + (WHITE[0] - c[0]) * w;
         data[o + 1] = c[1] + (WHITE[1] - c[1]) * w;
         data[o + 2] = c[2] + (WHITE[2] - c[2]) * w;
         data[o + 3] = 255;
      }
   }
   // Glints: four-point stars of white that swell and vanish.
   const first = Math.floor((t - GLINT_LIFE) / GLINT_SLOT);
   for (let k = first; k <= Math.floor(t / GLINT_SLOT); k++) {
      if (hash(k, 0, seed + 3) > GLINT_CHANCE) continue;
      const age = t - k * GLINT_SLOT;
      if (age < 0 || age > GLINT_LIFE) continue;
      const amp = Math.sin((Math.PI * age) / GLINT_LIFE);
      const gx = Math.floor(hash(k, 1, seed + 3) * cols);
      const gy = Math.floor(hash(k, 2, seed + 3) * rows);
      const arm = Math.max(1, Math.round((amp * 4) / cell));
      const put = (x: number, y: number, a: number) => {
         if (x < 0 || y < 0 || x >= cols || y >= rows) return;
         const o = (y * cols + x) * 4;
         for (let i = 0; i < 3; i++)
            data[o + i] += (WHITE[i] - data[o + i]) * a;
      };
      put(gx, gy, amp);
      for (let d = 1; d <= arm; d++) {
         const a = amp * (1 - d / (arm + 1));
         put(gx + d, gy, a);
         put(gx - d, gy, a);
         put(gx, gy + d, a);
         put(gx, gy - d, a);
      }
   }
};
