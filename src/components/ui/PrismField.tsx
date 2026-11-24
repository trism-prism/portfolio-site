import { useEffect, useRef } from "react";
import useMotionPreference from "@/hooks/useMotionPreference";
import { watchVisibility } from "@/hooks/usePauseOffscreen";
import { paintPrismField } from "./prismPaint";

/** One cell is 2 CSS px: the lockup's pixel grid (P-1, LOCKUP_ART). */
const CELL = 2;
const FPS = 20;
/** Where the field's clock starts, and the still shown in Reduced (M-3). */
const REST_T = 41.3;

/**
 * The prismatic field behind the main action (D-28). It fills its parent
 * (the `.lh-prism` plate), drifts while it's on screen and the tab is
 * visible, and holds one still frame in the site's Reduced mode. It never
 * takes the pointer.
 */
const PrismField = () => {
   const ref = useRef<HTMLCanvasElement>(null);
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const canvas = ref.current;
      const host = canvas?.parentElement;
      if (!canvas || !host) return;
      let ctx: CanvasRenderingContext2D | null;
      try {
         ctx = canvas.getContext("2d");
      } catch {
         ctx = null;
      }
      if (!ctx || typeof ctx.createImageData !== "function") return;
      const g = ctx;

      let image: ImageData | null = null;
      let frame = 0;
      let visible = true;
      let last = -Infinity;
      const start = performance.now();

      const paint = (t: number) => {
         if (!image) return;
         paintPrismField(image.data, image.width, image.height, t, {
            cell: CELL,
         });
         g.putImageData(image, 0, 0);
      };
      const size = () => {
         const cols = Math.max(1, Math.ceil(host.clientWidth / CELL));
         const rows = Math.max(1, Math.ceil(host.clientHeight / CELL));
         // A remount finds the canvas already sized, but this run has no buffer yet.
         if (!image || canvas.width !== cols || canvas.height !== rows) {
            canvas.width = cols;
            canvas.height = rows;
            canvas.style.width = `${cols * CELL}px`;
            canvas.style.height = `${rows * CELL}px`;
            image = g.createImageData(cols, rows);
         }
         paint(
            reducedMotion
               ? REST_T
               : REST_T + (performance.now() - start) / 1000,
         );
      };
      const tick = (now: number) => {
         frame = 0;
         if (!visible || document.hidden) return;
         if (now - last >= 1000 / FPS) {
            last = now;
            paint(REST_T + (now - start) / 1000);
         }
         frame = requestAnimationFrame(tick);
      };
      const run = () => {
         if (reducedMotion || frame || !visible || document.hidden) return;
         frame = requestAnimationFrame(tick);
      };

      size();
      const resize = new ResizeObserver(size);
      resize.observe(host);
      const stopWatching = watchVisibility(host, "0px", (on) => {
         visible = on;
         run();
      });
      document.addEventListener("visibilitychange", run);
      run();

      return () => {
         cancelAnimationFrame(frame);
         resize.disconnect();
         stopWatching();
         document.removeEventListener("visibilitychange", run);
      };
   }, [reducedMotion]);

   return <canvas ref={ref} className="lh-prism-field" aria-hidden="true" />;
};

export default PrismField;
