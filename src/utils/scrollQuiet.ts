/* Whether the page is being scrolled right now (Tristan, 2026-12-01: smooth
   scrolling first). The scene loops (covers, the Experience and Focus Areas
   art) redraw SVG on the main thread every frame, which competes with the
   scroll; while it moves they hold still, and SCROLL_IDLE_MS after the last
   scroll event they carry on from where their loops would be by now. */

const SCROLL_IDLE_MS = 150;

let scrolling = false;
let timer = 0;
const listeners = new Set<(scrolling: boolean) => void>();

const set = (next: boolean) => {
   if (next === scrolling) return;
   scrolling = next;
   for (const listener of listeners) listener(next);
};

if (typeof window !== "undefined") {
   window.addEventListener(
      "scroll",
      () => {
         set(true);
         window.clearTimeout(timer);
         timer = window.setTimeout(() => set(false), SCROLL_IDLE_MS);
      },
      { passive: true },
   );
}

export const isScrolling = () => scrolling;

/** Calls `listener` whenever scrolling starts or stops; returns the undo. */
export const onScrollingChange = (listener: (scrolling: boolean) => void) => {
   listeners.add(listener);
   return () => {
      listeners.delete(listener);
   };
};
