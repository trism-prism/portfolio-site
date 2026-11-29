/* Which place the travelling mascot is drawn at (rounds 82 to 88), shared by
   the hero's mascot and the two heading perches, so there is never more than
   one. `shown` is that place, or null while it is between two: it vanishes
   from the old one before it appears at the new. "footer" has nothing of ours
   to draw: the scene's own figure is the mascot there.

   The rules are pure (components/mascot/travel.ts); this watches the page. */

import {
   placeAt,
   SECTION_PLACES,
   SETTLE_MS,
   type Box,
   type Place,
   type SectionPlace,
} from "@components/mascot/travel";
import { ROUTINE } from "@components/layout/Header/mascotHome";
import { createStore } from "./createStore";

const shown = createStore<Place | null>("hero");
export const useShownPlace = shown.useValue;
export const getShownPlace = shown.get;

// Each drawn place says whether it can be seen, so a move from a place that
// is off screen doesn't wait for a vanish nobody watches.
const seenBy = new Map<Place, () => boolean>();
export const registerPlace = (place: Place, seen: () => boolean) => {
   seenBy.set(place, seen);
   return () => {
      if (seenBy.get(place) === seen) seenBy.delete(place);
   };
};

let target: Place = "hero";
let leaving = 0; // the timer while it vanishes from the old place

// The bench's figure is part of its scene and always drawn: where both fit on
// a tall window, it is held back until ours has finished vanishing.
const holdBench = () =>
   document.documentElement.toggleAttribute(
      "data-mascot-leaving",
      leaving !== 0 && target === "footer",
   );

/** Sends the mascot to `next`; `instant` skips the vanish (Reduced). */
export const travelTo = (next: Place, instant = false) => {
   target = next;
   const from = shown.get();
   if (instant) {
      window.clearTimeout(leaving);
      leaving = 0;
      holdBench();
      shown.set(next);
      return;
   }
   if (leaving) {
      holdBench();
      return; // the vanish under way lands on the newest target
   }
   if (from === next) return;
   if (from && seenBy.get(from)?.()) {
      shown.set(null);
      leaving = window.setTimeout(() => {
         leaving = 0;
         holdBench();
         shown.set(target);
      }, ROUTINE.vanishMs);
      holdBench();
      return;
   }
   shown.set(next);
};

/** The marker the footer scene puts on its figure (scenes/lantern). */
export const FIGURE_SELECTOR = "[data-mascot-seat] canvas";

const boxOf = (id: SectionPlace): Box | null =>
   document.getElementById(id)?.getBoundingClientRect() ?? null;

const figureSeen = () => {
   const r = document.querySelector(FIGURE_SELECTOR)?.getBoundingClientRect();
   return !!r && r.height > 0 && r.top < window.innerHeight && r.bottom > 0;
};

/**
 * Follows the scroll; returns the cleanup. In Reduced it doesn't travel: the
 * mascot stays on the hero's T, and the footer keeps its own figure.
 */
export const watchMascotTravel = (reduced: boolean) => {
   if (reduced) {
      travelTo("hero", true);
      return () => {};
   }
   let settle = 0;
   let frame = 0;
   const decide = () => {
      settle = 0;
      const sections = Object.fromEntries(
         SECTION_PLACES.map((id) => [id, boxOf(id)]),
      );
      travelTo(placeAt(target, sections, figureSeen(), window.innerHeight));
   };
   // The footer's figure can't wait for the scroll to stop: it is already
   // there, so ours must leave as it comes into view.
   const watchFigure = () => {
      frame = 0;
      if (target !== "footer" && figureSeen()) travelTo("footer");
   };
   // Each scroll starts the wait again: the decision is for where it stops.
   const onScroll = () => {
      frame ||= requestAnimationFrame(watchFigure);
      window.clearTimeout(settle);
      settle = window.setTimeout(decide, SETTLE_MS);
   };
   // Sections and the footer scene load late and move what is on screen
   // without a scroll. This only asks for a decision; it never puts one off.
   const onLayout = () => {
      frame ||= requestAnimationFrame(watchFigure);
      settle ||= window.setTimeout(decide, SETTLE_MS);
   };
   window.addEventListener("scroll", onScroll, { passive: true });
   window.addEventListener("resize", onLayout, { passive: true });
   const grown =
      typeof ResizeObserver === "function"
         ? new ResizeObserver(onLayout)
         : null;
   grown?.observe(document.body);
   onLayout();
   return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayout);
      grown?.disconnect();
      window.clearTimeout(settle);
      cancelAnimationFrame(frame);
   };
};
