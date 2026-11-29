/* The travelling mascot's places and when it moves (rounds 82 to 88). Pure, so
   it can be tested; utils/mascotState.ts feeds it the page.

   One mascot follows the scroll: the hero's T, the Projects heading, the
   Contact heading and the footer's bench. It moves to a place when scrolling
   stops with that place's section at least 40 % on screen, so scrolling past
   one does nothing, and it stays at the last place it reached. The footer's
   figure is part of its scene, so the moment that figure is on screen the
   mascot is there, never two on screen. */

export type Place = "hero" | "projects" | "contact" | "footer";
/** The places whose sections are measured; the footer is its figure. */
export const SECTION_PLACES = ["hero", "projects", "contact"] as const;
export type SectionPlace = (typeof SECTION_PLACES)[number];

/** Scrolling has stopped once this long passes without a scroll. */
export const SETTLE_MS = 250;
/** The share of the screen a section takes for its place to be reached. */
export const SHARE = 0.4;

export interface Box {
   top: number;
   bottom: number;
}

/** The share of a `vh`-tall screen that a box (viewport coordinates) covers. */
export const screenShare = (box: Box, vh: number) =>
   vh > 0
      ? Math.max(0, Math.min(box.bottom, vh) - Math.max(box.top, 0)) / vh
      : 0;

/**
 * Where the mascot belongs once scrolling has stopped: the footer while its
 * figure is on screen, else the section covering the most of the screen if it
 * covers enough, else where it already was.
 */
export const placeAt = (
   last: Place,
   sections: Partial<Record<SectionPlace, Box | null>>,
   figureSeen: boolean,
   vh: number,
): Place => {
   if (figureSeen) return "footer";
   let best: Place = last;
   let most = 0;
   for (const id of SECTION_PLACES) {
      const box = sections[id];
      if (!box) continue;
      const share = screenShare(box, vh);
      if (share >= SHARE && share > most) {
         best = id;
         most = share;
      }
   }
   return best;
};
