/* A section's stone ledge (spec 3.2, answer 7): a short cornice of the
   cloister's ashlar, 12 art px tall at 1x, that a heading's companion stands
   or sits on. Its top row catches the night sky's cool light (the same
   source as the footer's wet floor), its underside falls into shadow, and two
   corbels carry it. Pure and deterministic: the same width paints the same
   picture (P-6). RGBA, w x LEDGE_H. */

import { C, hex, noise } from "./stone";

export const LEDGE_H = 12;
/** The ledge's width: phones and desks (answer 7). */
export const LEDGE_W = { phone: 88, desk: 112 } as const;

export const paintLedge = (w: number): Uint8ClampedArray => {
   const h = LEDGE_H;
   const out = new Uint8ClampedArray(w * h * 4);
   const put = (x: number, y: number, c: string) => {
      const [r, g, b] = hex(c);
      const i = (y * w + x) * 4;
      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = 255;
   };
   const corbel = 10; // a corbel's width at its top
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         // The cornice: rows 0 to 7, the full width, its ends cut back one
         // pixel per row below the lit rim, as a moulding.
         if (y <= 7) {
            const inset = y >= 6 ? y - 5 : 0;
            if (x < inset || x >= w - inset) continue;
            let c: string;
            if (y === 0) c = noise(x, 0, 9) < 0.12 ? C.wetSky : C.blockTop;
            else if (y === 1) c = C.pierLit;
            else if (y === 7) c = C.blockUnder;
            else {
               // one course of ashlar, 16 wide, a joint between blocks
               const block = Math.floor((x + 5) / 16);
               c = C.stone[Math.floor(noise(block * 31, 4, 1) * 3)];
               if ((x + 5) % 16 === 15) c = C.joint;
               if (y === 2) c = C.plinth;
               if (x === inset || x === w - 1 - inset) c = C.pierShade;
            }
            put(x, y, c);
            continue;
         }
         // Two corbels under the ends, tapering to their foot.
         const t = y - 8; // 0..3
         const width = corbel - t * 2;
         const left = 8 + t;
         const right = w - 8 - t - width;
         const inL = x >= left && x < left + width;
         const inR = x >= right && x < right + width;
         if (!inL && !inR) continue;
         const edge = inL ? x === left : x === right + width - 1;
         put(x, y, edge ? C.pierLit : t === 3 ? C.blockUnder : C.plinth);
      }
   }
   return out;
};
