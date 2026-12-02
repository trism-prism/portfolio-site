/* The companion's section hosts (spec 3.2): each a rest loop and one hover
   gesture, drawn on its heading's ledge at 1 art px per CSS px (answer 7).

   - contact: seated with a sealed letter, the crossed foot tapping; the
     gesture holds the letter out.
   - about, experience, education, skills, projects, services (Focus
     Areas), stats: built by tools/facet/gs_build.py from PixelLab runs,
     with their breath and props drawn there. About sketches in a book and
     shows the page (a glowing doodle on it); Projects kneels at an anvil
     hammering an iridescent shard, prism sparks at each strike, and on
     hover looks up and waves; Focus Areas weaves constellations from a raised
     fingertip (facing left, 2026-12-02), drawn live by constellation.ts
     (Tristan, 2026-12-01). Skills leans against a pinnacle, a rune tile
     over the open palm cycling through code marks (2026-12-02).
   Since the architecture (round 5) every host is on its section's
   structure (SectionArch.tsx): standing, leaning, or on its zone's bench.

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

/* Every section's host (spec 3.2): Contact's approved place, and the seven
   built by tools/facet/gs_build.py (Focus Areas is the services section). */
export const PLACE_SHEETS = {
   about: sheets.loops["host-about"] as PlaceSheet,
   experience: sheets.loops["host-experience"] as PlaceSheet,
   education: sheets.loops["host-education"] as PlaceSheet,
   skills: sheets.loops["host-skills"] as PlaceSheet,
   projects: sheets.loops["host-projects"] as PlaceSheet,
   services: sheets.loops["host-focus"] as PlaceSheet,
   stats: sheets.loops["host-stats"] as PlaceSheet,
   contact: sheets.loops["place-contact"] as PlaceSheet,
};
export type PerchId = keyof typeof PLACE_SHEETS;
export const isPerch = (id: string): id is PerchId => id in PLACE_SHEETS;

/** Where the frame's top left goes, from the perch's point: the ledge's top
    at its centre (index.css). A standing anchor is the boots' bottom row, so
    the boots rest on the ledge; a seated one is the seat's row, which lies
    on it, the legs hanging over its front. */
/** How far in from the ledge's end a host sits, in px: Focus areas sits in
    a little, so its constellation (drawn up and to the left of the raised
    hand) clears the railing's end (Tristan, 2026-12-02). */
const PERCH_INSET: Partial<Record<PerchId, number>> = { services: 24 };

export const perchOffset = (id: PerchId) => {
   const { anchor, kind } = PLACE_SHEETS[id];
   return {
      left: -anchor.x - (PERCH_INSET[id] ?? 0),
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
