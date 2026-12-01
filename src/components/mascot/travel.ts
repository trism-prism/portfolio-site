/* The companion's hosts and when it moves (spec 3.2; answers 2, 3 and 11).
   Pure, so it can be tested; utils/mascotState.ts feeds it the page.

   One companion follows the reader across ten hosts: the hero's T (00), the
   ledge on each section's heading (01 to 08) and the footer's bench (09). It
   teleports when scrolling stops with a host's section at least 40 % in view,
   so scrolling past one does nothing, and it stays at the last host reached
   (mid-section it scrolls away with its ledge, answer 2). The footer's figure
   is part of its scene, so the moment that figure is on screen the companion
   is there: never two on screen. */

export const SECTION_HOSTS = [
   "about",
   "experience",
   "education",
   "skills",
   "projects",
   "services",
   "stats",
   "contact",
] as const;
export type SectionHost = (typeof SECTION_HOSTS)[number];
export type Place = "hero" | SectionHost | "footer";
/** The places whose sections are measured; the footer is its figure. */
export const SECTION_PLACES = ["hero", ...SECTION_HOSTS] as const;
export type MeasuredPlace = (typeof SECTION_PLACES)[number];

/** Scrolling has stopped once this long passes without a scroll. */
export const SETTLE_MS = 250;
/** How much of a section must be in view for its host to be reached. */
export const SHARE = 0.4;
/** The least time between two teleports (answer 11). */
export const COOLDOWN_MS = 500;
/** The teleport (answer 11): out 0-180 ms, the handoff, in 220-400 ms. */
export const TELEPORT = { outMs: 180, handoffMs: 40, inMs: 180 } as const;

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
 * How much of a section is in view (answer 11): the larger of the share of
 * the section that shows and the share of the screen it fills, so a section
 * taller than the screen (Projects on phones) still reaches 40 %.
 */
export const visibility = (box: Box, vh: number) => {
   const height = box.bottom - box.top;
   const shown = screenShare(box, vh) * vh;
   return Math.max(height > 0 ? shown / height : 0, vh > 0 ? shown / vh : 0);
};

/**
 * Where the companion belongs once scrolling has stopped: the footer while
 * its figure is on screen, else the most visible section if it is visible
 * enough (a tie goes to the one filling more of the screen), else where it
 * already was.
 */
export const placeAt = (
   last: Place,
   sections: Partial<Record<MeasuredPlace, Box | null>>,
   figureSeen: boolean,
   vh: number,
): Place => {
   if (figureSeen) return "footer";
   let best: Place = last;
   let most = 0;
   let fill = 0;
   for (const id of SECTION_PLACES) {
      const box = sections[id];
      if (!box) continue;
      const v = visibility(box, vh);
      const f = screenShare(box, vh);
      if (v >= SHARE && (v > most || (v === most && f > fill))) {
         best = id;
         most = v;
         fill = f;
      }
   }
   return best;
};
