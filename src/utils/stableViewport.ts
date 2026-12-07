/* The screen's height for layouts that must not move as the page scrolls
   (the world's layers, World.tsx; the hero's height, Hero.tsx; the
   placeholders of sections still to mount, as --stable-h).

   On a touch screen it is read once per width. A phone's browser changes
   the page's height as its toolbars show and hide with the scroll, and an
   in-app browser (LinkedIn's, 2026-12-06) resizes the whole page when its
   bars do, so innerHeight and every viewport unit (vh, svh, lvh) change
   with it; laid out again each time, the clock tower and the hero jumped.
   A new width (a rotation) reads it again, and so does a height a quarter
   taller than the one read: an in-app browser's sheet still opening when
   the page first read it (2026-12-07), where toolbars are a tenth or so.
   With a mouse, a height-only resize is the window being resized, so it is
   read every time. */

let cached: { w: number; h: number } | null = null;

// Past this, a taller screen is a sheet that finished opening, not toolbars.
const SHEET_GROWTH = 1.25;

const touch = () =>
   !!globalThis.matchMedia?.("(hover: none) and (pointer: coarse)").matches;

export const stableViewHeight = () => {
   const w = document.documentElement.clientWidth;
   const h = window.innerHeight;
   if (!touch()) return h;
   if (!cached || cached.w !== w || h > cached.h * SHEET_GROWTH)
      cached = { w, h };
   return cached.h;
};

/** Keeps --stable-h on the root at the stable height, for CSS that would
    otherwise use vh (and move with the toolbars). */
export const trackStableHeight = () => {
   const root = document.documentElement;
   let last = 0;
   const set = () => {
      const h = stableViewHeight();
      if (h === last) return;
      last = h;
      root.style.setProperty("--stable-h", `${h}px`);
   };
   set();
   window.addEventListener("resize", set, { passive: true });
   return () => window.removeEventListener("resize", set);
};
