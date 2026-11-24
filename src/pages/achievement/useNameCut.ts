import { useEffect, useRef, useState } from "react";

/**
 * Whether a clamped badge name is cut off. The name tip repeats the name, so
 * it only shows when the name doesn't fit its lines (round 8 verdict).
 * Measured again on resize and once the web fonts load, since both change
 * where the lines break.
 */
const useNameCut = <T extends HTMLElement>() => {
   const ref = useRef<T>(null);
   const [cut, setCut] = useState(false);

   useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const measure = () => setCut(el.scrollHeight > el.clientHeight + 1);
      measure();
      let live = true;
      document.fonts?.ready.then(() => {
         if (live) measure();
      });
      if (typeof ResizeObserver === "undefined") {
         return () => {
            live = false;
         };
      }
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => {
         live = false;
         observer.disconnect();
      };
   }, []);

   return [ref, cut] as const;
};

export default useNameCut;
