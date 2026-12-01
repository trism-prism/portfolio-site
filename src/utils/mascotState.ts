/* Which host the companion is drawn at (spec 3.2; answers 3 and 11), shared
   by the hero's figure, the section ledges and the footer's bench, so there
   is never more than one. `shown` is that host, or null while it is between
   two: it dissolves out of the old one (180 ms), the anchor hands over
   (40 ms), and it gathers at the new one (180 ms). "footer" has nothing of
   ours to draw: the scene's own figure is the companion there.

   The rules are pure (components/mascot/travel.ts); this watches the page. */

import {
   COOLDOWN_MS,
   placeAt,
   SECTION_PLACES,
   SETTLE_MS,
   TELEPORT,
   type Box,
   type MeasuredPlace,
   type Place,
} from "@components/mascot/travel";
import { createStore } from "./createStore";

// Nowhere at first: the hero's ambient entrance (spec 6, Hero) is the
// companion gathering onto the T once the page has settled.
const shown = createStore<Place | null>(null);
export const useShownPlace = shown.useValue;
export const getShownPlace = shown.get;

// Each drawn host says whether it can be seen, so a move from a host that is
// off screen doesn't wait for a dissolve nobody watches.
const seenBy = new Map<Place, () => boolean>();
export const registerPlace = (place: Place, seen: () => boolean) => {
   seenBy.set(place, seen);
   return () => {
      if (seenBy.get(place) === seen) seenBy.delete(place);
   };
};

let target: Place | null = null;
let leaving = 0; // the timer while it dissolves out of the old host
let lastMove = -Infinity; // when the last teleport began

// The bench's figure is part of its scene and always drawn: where both fit on
// a tall window, it is held back until ours has finished dissolving.
const holdBench = () =>
   document.documentElement.toggleAttribute(
      "data-mascot-leaving",
      leaving !== 0 && target === "footer",
   );

/** Sends the companion to `next`; `instant` skips the teleport (Reduced). */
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
      return; // the dissolve under way lands on the newest target
   }
   if (from === next) return;
   lastMove = performance.now();
   if (from && seenBy.get(from)?.()) {
      shown.set(null);
      leaving = window.setTimeout(() => {
         leaving = 0;
         holdBench();
         shown.set(target);
      }, TELEPORT.outMs + TELEPORT.handoffMs);
      holdBench();
      return;
   }
   shown.set(next);
};

/** Scrolling resumed mid-dissolve (answer 11): drop the hand-over; the
    companion stays gone until the scroll settles and it lands once. */
const cancelLeaving = () => {
   if (!leaving) return;
   window.clearTimeout(leaving);
   leaving = 0;
   holdBench();
};

/** The marker the footer scene puts on its figure (scenes/lantern). */
export const FIGURE_SELECTOR = "[data-mascot-seat] canvas";

const boxOf = (id: MeasuredPlace): Box | null =>
   document.getElementById(id)?.getBoundingClientRect() ?? null;

const figureSeen = () => {
   const r = document.querySelector(FIGURE_SELECTOR)?.getBoundingClientRect();
   return !!r && r.height > 0 && r.top < window.innerHeight && r.bottom > 0;
};

/**
 * Follows the scroll; returns the cleanup. Full and Reduced use the same
 * rules (answer 3); Reduced lands at once, with no dissolve.
 */
export const watchMascotTravel = (reduced: boolean) => {
   let settle = 0;
   let frame = 0;
   const decide = () => {
      settle = 0;
      // A teleport began less than 500 ms ago: decide once the cooldown ends.
      const wait = lastMove + COOLDOWN_MS - performance.now();
      if (!reduced && wait > 0) {
         settle = window.setTimeout(decide, wait);
         return;
      }
      const sections = Object.fromEntries(
         SECTION_PLACES.map((id) => [id, boxOf(id)]),
      );
      const next = placeAt(
         target ?? "hero",
         sections,
         figureSeen(),
         window.innerHeight,
      );
      // After a cancelled dissolve nothing shows: land even on the old host.
      if (shown.get() === null && !leaving) {
         target = next;
         lastMove = performance.now();
         shown.set(next);
         return;
      }
      travelTo(next, reduced);
   };
   // The footer's figure can't wait for the scroll to stop: it is already
   // there, so ours must leave as it comes into view.
   const watchFigure = () => {
      frame = 0;
      if (target !== "footer" && figureSeen()) travelTo("footer", reduced);
   };
   // Each scroll starts the wait again: the decision is for where it stops.
   const onScroll = () => {
      frame ||= requestAnimationFrame(watchFigure);
      if (!reduced && leaving && target !== "footer") cancelLeaving();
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
