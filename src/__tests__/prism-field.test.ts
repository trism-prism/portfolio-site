import { describe, expect, it } from "vitest";
import { paintPrismField, PRISM_RAMP, rampAt } from "@components/ui/prismPaint";
import { LANTERN } from "@/constants/lantern";

/* The prismatic field behind the main action (D-28). */

const lum = ([r, g, b]: number[]) => {
   const c = [r, g, b].map((v) => {
      const x = v / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
   });
   return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const hexRgb = (h: string) =>
   [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const INK = lum(hexRgb(LANTERN.bg));
const contrast = (rgb: number[]) => (lum(rgb) + 0.05) / (INK + 0.05);

const paint = (cols: number, rows: number, t: number) => {
   const data = new Uint8ClampedArray(cols * rows * 4);
   paintPrismField(data, cols, rows, t, { cell: 2 });
   return data;
};

describe("the prism field (D-28)", () => {
   it("uses the spark's glass colours, which are Lantern tokens", () => {
      const tokens = new Set<string>(Object.values(LANTERN));
      for (const c of PRISM_RAMP) expect(tokens.has(c), c).toBe(true);
   });

   it("is deterministic: the same size and time give the same picture (P-6)", () => {
      expect(paint(40, 12, 3.7)).toEqual(paint(40, 12, 3.7));
      expect(paint(40, 12, 3.7)).not.toEqual(paint(40, 12, 9.1));
   });

   it("keeps the night's ink label at 5:1 or better everywhere, over time (C-3)", () => {
      let worst = Infinity;
      for (let h = 0; h < 1; h += 0.002)
         worst = Math.min(worst, contrast(rampAt(h)));
      for (const t of [0, 2.5, 7.3, 19, 41.3, 120]) {
         const d = paint(176, 23, t);
         for (let o = 0; o < d.length; o += 4)
            worst = Math.min(worst, contrast([d[o], d[o + 1], d[o + 2]]));
      }
      expect(worst).toBeGreaterThanOrEqual(5);
   });

   it("is opaque and moves: the picture changes between frames", () => {
      const a = paint(60, 23, 10);
      const b = paint(60, 23, 10.05);
      for (let o = 3; o < a.length; o += 4) expect(a[o]).toBe(255);
      let changed = 0;
      for (let o = 0; o < a.length; o += 4)
         if (a[o] !== b[o] || a[o + 1] !== b[o + 1] || a[o + 2] !== b[o + 2])
            changed++;
      expect(changed).toBeGreaterThan(0);
   });
});
