import { decodeArt } from "@utils/swapArt";
/* The architecture's paintings as images (sections.ts paints them): PNG
   data URLs (the CSP allows data: images), cached by what they depend on,
   so the four bays of the same width share one picture. The frames and
   the wall band go on the root as custom properties (lantern.css reads
   them); the caps and the bays go on each section (SectionArch.tsx). */

import type { Px } from "./kit";
import {
   paintBays,
   paintIronFrame,
   paintStoneFrame,
   paintTabletFrame,
   paintWallBand,
} from "./sections";

export const toUrl = (p: Px) => {
   if (!p.w || !p.h) return "";
   const el = document.createElement("canvas");
   el.width = p.w;
   el.height = p.h;
   const g = el.getContext("2d");
   if (!g) return "";
   g.putImageData(
      new ImageData(
         new Uint8ClampedArray(p.data.buffer as ArrayBuffer),
         p.w,
         p.h,
      ),
      0,
      0,
   );
   return el.toDataURL("image/png");
};

const cache = new Map<string, unknown>();
/** Paints once per key; later calls return the same result. */
export const once = <T>(key: string, paint: () => T): T => {
   if (cache.has(key)) return cache.get(key) as T;
   const v = paint();
   cache.set(key, v);
   if (cache.size > 64) cache.delete(cache.keys().next().value as string);
   return v;
};

let framesDone = false;
let bandKey = "";
/** The frames (once) and the wall band (per width) on the root. */
export const installRootArt = (w: number, content: number) => {
   const root = document.documentElement.style;
   if (!framesDone) {
      framesDone = true;
      const stone = paintStoneFrame();
      const iron = paintIronFrame();
      const tablet = paintTabletFrame();
      root.setProperty("--arch-frame", `url(${toUrl(stone.art)})`);
      root.setProperty("--arch-frame-iron", `url(${toUrl(iron.art)})`);
      root.setProperty("--arch-tablet", `url(${toUrl(tablet.art)})`);
   }
   const key = `${w}:${content}`;
   if (key === bandKey) return;
   bandKey = key;
   // decoded before it goes up, so every wall doesn't blink at once on a
   // new width (swapArt.ts); a newer width overtakes an older one
   const url = toUrl(paintWallBand(w, content));
   void decodeArt(url).then(() => {
      if (bandKey === key) root.setProperty("--arch-wall", `url(${url})`);
   });
};

export const baysUrl = (
   bw: number,
   side: -1 | 1,
   xOff: number,
   h: number,
   seed: number,
) =>
   once(`bays:${bw}:${side}:${xOff}:${h}:${seed}`, () => {
      const { art, lamps } = paintBays(bw, side, xOff, h, seed);
      return { url: toUrl(art), lamps, h: art.h };
   });
