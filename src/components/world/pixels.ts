/* The world's pixel canvas: an RGBA buffer the painters draw into on the
   1x grid (arch/world.ts paints the layers, crystalPlatform.ts the
   platform), and the generator type a painter is, so World.tsx and the
   worker can paint a layer across frames. */

export type RGB = readonly [number, number, number];

export interface Canvas {
   w: number;
   h: number;
   data: Uint8ClampedArray;
}

/** A painter: yields every few rows, returns its canvas. */
export type Painting = Generator<void, Canvas, void>;

/** One storey of the hall, repeated down the page (arch/world.ts paints
    it; World.tsx tiles it). */
export const HALL_TILE = 600;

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

export const mod = (a: number, n: number) => ((a % n) + n) % n;
