/* The two places the travelling mascot has of its own (rounds 82 to 88), from
   the sheets tools/facet/place_build.py builds and export_site.py exports:

   - projects: standing guard, the sword planted, still at rest; the gesture is
     a salute.
   - contact: seated cross-legged with a sealed letter, its crossed foot
     tapping at rest; the gesture holds the letter out.

   Both stand on the right end of their heading's rule, at 1 art px per CSS px.
   Pure. */

import sheets from "@assets/mascot/sheets.json";

export interface PlaceClip {
   /** The clip's first frame in the sheet. */
   start: number;
   /** How long each step holds, in ms. */
   hold: number[];
   /** The frame each step shows, from `start`; without it, one step a frame. */
   sequence?: number[];
}

export interface PlaceSheet {
   frames: number;
   frameWidth: number;
   frameHeight: number;
   clips: { rest: PlaceClip; gesture: PlaceClip };
   kind: string;
   /** The point that goes on the rule: under the boots, or the seat. */
   anchor: { x: number; y: number };
}

export const PLACE_SHEETS = {
   projects: sheets.loops["place-projects"] as PlaceSheet,
   contact: sheets.loops["place-contact"] as PlaceSheet,
};
export type PerchId = keyof typeof PLACE_SHEETS;
export const isPerch = (id: string): id is PerchId => id in PLACE_SHEETS;

/** How far the anchor sits from the rule's right end, in CSS px, as placed in
    the approved mocks (round 83). */
export const FROM_END: Record<PerchId, number> = { projects: 37, contact: 59 };

/** Where the frame's top left goes, from the rule's right end and top. A
    standing anchor is the boots' bottom row, so the boots rest on the rule; a
    seated one is the seat's row, which lies on it. */
export const perchOffset = (id: PerchId) => {
   const { anchor, kind } = PLACE_SHEETS[id];
   return {
      left: -(FROM_END[id] + anchor.x),
      top: -(anchor.y + (kind === "stand" ? 1 : 0)),
   };
};

export const clipLength = (clip: PlaceClip) =>
   clip.hold.reduce((a, b) => a + b, 0);

/** The sheet frame `ms` into a clip: a looping clip wraps, a one-shot holds
    its last frame. */
export const placeFrame = (clip: PlaceClip, ms: number, loop: boolean) => {
   const len = clipLength(clip);
   let t = loop ? Math.max(0, ms) % len : Math.min(Math.max(0, ms), len - 1);
   let step = 0;
   while (step < clip.hold.length - 1 && t >= clip.hold[step]) {
      t -= clip.hold[step];
      step++;
   }
   return clip.start + (clip.sequence ? clip.sequence[step] : step);
};
