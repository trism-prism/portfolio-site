/* The screen's height for layouts that must not move as the page scrolls
   (the world's layers, World.tsx; the hero's height, Hero.tsx).

   On a touch screen it is read once per width. A phone's browser changes
   the page's height as its toolbars show and hide with the scroll, and an
   in-app browser (LinkedIn's, 2026-12-06) resizes the whole page when its
   bars do, so innerHeight and every viewport unit (vh, svh, lvh) change
   with it; laid out again each time, the clock tower and the hero jumped.
   A new width (a rotation) reads it again. With a mouse, a height-only
   resize is the window being resized, so it is read every time. */

let cached: { w: number; h: number } | null = null;

const touch = () =>
   !!globalThis.matchMedia?.("(hover: none) and (pointer: coarse)").matches;

export const stableViewHeight = () => {
   const w = document.documentElement.clientWidth;
   if (!touch()) return window.innerHeight;
   if (!cached || cached.w !== w) cached = { w, h: window.innerHeight };
   return cached.h;
};
