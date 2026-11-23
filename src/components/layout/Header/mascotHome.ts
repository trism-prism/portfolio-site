/* Where the mascot lives on the hero, and how it looks in the night (intro
   round 3). Pure, so it can be tested.

   Wide screens: on the ground at the bottom of the first screen, left of the
   name, so its raised hand points up at the lantern. Phones have no room
   there, so it stands under the name, beside the role, tagline and intro,
   which make room for it (the gutter). Always on the 2x grid (P-1). */

import sheets from "@assets/mascot/sheets.json";

export const MASCOT_ART = 2;
export const IDLE = {
   w: sheets.frameWidth,
   h: sheets.frameHeight,
   frames: sheets.loops.idle.frames,
   fps: sheets.loops.idle.fps,
   feet: 114, // the last opaque row of the idle frames
};
export const CAST = sheets.loops.cast;
/** The gap between the mascot and the text beside it on phones, CSS px. */
export const MASCOT_GAP = 12;

export interface MascotHome {
   mode: "beside" | "under";
   /** The idle frame's top left, in CSS px from the hero section's top left. */
   x: number;
   y: number;
}

const snap = (v: number, dpr: number) => Math.round(v * dpr) / dpr;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * `box`: the name's two lines; `gutter`: the phone text block's top left;
 * both in CSS px from the section's top left. `vh` is the viewport height:
 * on wide screens the mascot stands on the first screen's ground.
 */
export const mascotHome = (
   vw: number,
   vh: number,
   box: { left: number; top: number; bottom: number; width: number },
   fs: number,
   gutter: { left: number; top: number } | null,
   dpr = 1,
): MascotHome => {
   const w = IDLE.w * MASCOT_ART;
   const feet = IDLE.feet * MASCOT_ART;
   const room = box.left - 0.22 * fs - 16;
   if (room >= w || !gutter) {
      const left = clamp(room >= w ? box.left - 0.22 * fs - w : box.left + box.width * 0.08, 16, Math.max(16, vw - w - 16));
      // Feet near the bottom of the first screen, but never up into the name.
      const feetY = Math.max(vh - Math.max(24, vh * 0.05), box.bottom + 0.2 * fs + feet);
      return { mode: "beside", x: snap(left, dpr), y: snap(feetY - feet, dpr) };
   }
   return { mode: "under", x: snap(gutter.left, dpr), y: snap(gutter.top, dpr) };
};

/* The night on the mascot before the light reaches it: its colours dimmed,
   except the sword's, which glows (canon). */
export const DIM = [0.36, 0.4, 0.5];
/** The blade, in idle frame coordinates. */
export const BLADE_BOX = { x0: 23, x1: 31, y0: 72, y1: 108 };
export const BLADE_COLOURS = new Set(
   ["04c6f3", "008ac4", "ac67f4", "726bf6", "d1befb", "ea86e0", "f1f8fb", "fcb28e", "fdc9c2"].map((h) => parseInt(h, 16)),
);

/** A dimmed copy of a sheet's pixels; `ox, oy` is the idle frame's top left
    inside each of the sheet's frames. */
export const nightCopy = (lit: Uint8ClampedArray, sheetW: number, fw: number, ox: number, oy: number) => {
   const dim = new Uint8ClampedArray(lit);
   for (let i = 0; i < lit.length; i += 4) {
      const p = i / 4;
      const fx = (p % sheetW) % fw - ox;
      const fy = Math.floor(p / sheetW) - oy;
      const rgb = (lit[i] << 16) | (lit[i + 1] << 8) | lit[i + 2];
      const blade = fx >= BLADE_BOX.x0 && fx <= BLADE_BOX.x1 && fy >= BLADE_BOX.y0 && fy <= BLADE_BOX.y1 && BLADE_COLOURS.has(rgb);
      if (blade) continue;
      for (let k = 0; k < 3; k++) dim[i + k] = Math.round(lit[i + k] * DIM[k]);
   }
   return dim;
};
