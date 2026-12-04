import { useEffect } from "react";

/* Page scroll lock shared by every overlay, ref-counted so a second overlay
   closing never unlocks the page under the first. The root element owns the
   viewport scroller (body overflow never reaches it while html sets
   overflow-x), so the lock is on the root. */

let lockCount = 0;
let previousOverflow = "";

/**
 * True while any overlay (modal, mobile menu) holds the page. The closing
 * render's effect cleanup releases it, before any exit animation ends.
 */
export const isScrollLocked = () => lockCount > 0;

const useScrollLock = (active: boolean) => {
   useEffect(() => {
      if (!active) return;
      const root = document.documentElement;
      if (lockCount === 0) {
         previousOverflow = root.style.overflow;
         root.style.overflow = "hidden";
      }
      lockCount += 1;
      return () => {
         lockCount -= 1;
         if (lockCount > 0) return;
         root.style.overflow = previousOverflow;
      };
   }, [active]);
};

export default useScrollLock;
