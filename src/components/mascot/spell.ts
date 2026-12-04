/* The mascot's vanish and appear (intro round 4), shared by the hero and the
   travelling mascot's places (round 82): it dissolves from the feet up into
   rising prismatic motes, and settles back from the hood down, with a dithered
   prismatic outline at both ends. Pure: it paints RGBA into a stage buffer. */

import { dissolveAt } from "@components/layout/Header/mascotHome";
import { hash2 } from "@utils/noise";

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** Room around a frame for the spell's particles, in art px. */
export const PAD = { l: 16, r: 16, t: 44, b: 8 };
/** The teleport's motes (answer 11): the prism's cyan, lavender and rose,
    with the glass's white. */
const PRISM = [
   [0x04, 0xc6, 0xf3],
   [0xc4, 0xa1, 0xff],
   [0xf4, 0xb6, 0xc2],
   [0xf1, 0xf8, 0xfb],
];
/** How long one particle lives, as a share of the dissolve. */
const MOTE_LIFE = 0.5;

export interface SpellFx {
   kind: "none" | "vanish" | "appear";
   /** 0 to 1 through the dissolve. */
   t: number;
}

interface SpellStage {
   /** RGBA, `w` x `h`. */
   data: Uint8ClampedArray;
   w: number;
   h: number;
}

export const putPixel = (
   stage: SpellStage,
   X: number,
   Y: number,
   c: ArrayLike<number>,
) => {
   if (X < 0 || Y < 0 || X >= stage.w || Y >= stage.h) return;
   const di = (Y * stage.w + X) * 4;
   stage.data[di] = c[0];
   stage.data[di + 1] = c[1];
   stage.data[di + 2] = c[2];
   stage.data[di + 3] = 255;
};

interface SpellSprite {
   /** The frame's size, and where its top left sits in the stage. */
   w: number;
   h: number;
   x: number;
   y: number;
   /** The height the dissolve sweeps, and the frame's offset within it. */
   sweep: number;
   sweepAt: number;
   /** The sheet's RGBA and the index of the frame's pixel (x, y) in it. */
   index: (x: number, y: number) => number;
   alpha: Uint8ClampedArray;
   /** The colours drawn at stage pixel (X, Y): the night copy or the lit. */
   pick: (X: number, Y: number) => Uint8ClampedArray;
}

/**
 * Draws one frame with the spell over it onto the stage. `seen` (one byte a
 * stage pixel, zeroed by the caller) marks the sprite's own pixels, which the
 * outline surrounds.
 */
export const drawSpelled = (
   stage: SpellStage,
   seen: Uint8Array,
   sprite: SpellSprite,
   fx: SpellFx,
) => {
   const motes: [number, number, number, number][] = []; // x, y, colour, age
   const d = stage.data;
   for (let y = 0; y < sprite.h; y++) {
      for (let x = 0; x < sprite.w; x++) {
         const si = sprite.index(x, y);
         if (!sprite.alpha[si + 3]) continue;
         const X = x + sprite.x;
         const Y = y + sprite.y;
         if (fx.kind !== "none") {
            const th = dissolveAt(
               X,
               Y,
               (y + sprite.sweepAt) / sprite.sweep,
               fx.kind,
            );
            const gone = fx.kind === "vanish" ? th <= fx.t : th > fx.t;
            // one pixel in five leaves (or arrives) as a particle
            if (hash2(X * 3 + 1, Y * 5 + 2) < 0.2) {
               const age =
                  fx.kind === "vanish"
                     ? (fx.t - th) / MOTE_LIFE
                     : (th - fx.t) / MOTE_LIFE;
               if (age > 0 && age < 1) {
                  const drift =
                     (hash2(X, Y + 9) - 0.5) * (fx.kind === "vanish" ? 12 : 18);
                  const rise =
                     fx.kind === "vanish"
                        ? 16 + hash2(X + 4, Y) * 26
                        : 10 + hash2(X + 4, Y) * 20;
                  motes.push([
                     X + drift * age,
                     Y - rise * age,
                     (X + Y) & 3,
                     age,
                  ]);
               }
            }
            if (gone) continue;
         }
         if (X < 0 || Y < 0 || X >= stage.w || Y >= stage.h) continue;
         const src = sprite.pick(X, Y);
         const di = (Y * stage.w + X) * 4;
         d[di] = src[si];
         d[di + 1] = src[si + 1];
         d[di + 2] = src[si + 2];
         d[di + 3] = src[si + 3];
         seen[Y * stage.w + X] = 1;
      }
   }
   // The aura: a dithered prismatic outline as the spell takes it, and
   // as it settles.
   const aura =
      fx.kind === "vanish"
         ? Math.max(0, 1 - fx.t / 0.4) * 0.75
         : fx.kind === "appear"
           ? Math.max(0, Math.sin(Math.PI * fx.t)) * 0.6
           : 0;
   if (aura > 0) {
      for (let Y = 1; Y < stage.h - 1; Y++)
         for (let X = 1; X < stage.w - 1; X++) {
            const i = Y * stage.w + X;
            if (
               seen[i] ||
               !(
                  seen[i - 1] ||
                  seen[i + 1] ||
                  seen[i - stage.w] ||
                  seen[i + stage.w]
               )
            )
               continue;
            if (bayer(X, Y) < aura)
               putPixel(stage, X, Y, PRISM[((X >> 1) + (Y >> 1)) & 3]);
         }
   }
   for (const [mx, my, c, age] of motes) {
      const X = Math.round(mx);
      const Y = Math.round(my);
      if (bayer(X, Y) < 1 - age * 0.85) putPixel(stage, X, Y, PRISM[c]);
   }
};
