import { useEffect, useRef } from "react";
import { LEDGE_H, LEDGE_W, paintLedge } from "@components/world/ledge";
import { backingScale } from "@components/mascot/spritePlayer";
import { MEDIA_QUERIES } from "@/constants/theme";

/* The ledge at the right end of a section heading (spec 3.2): pixel stone
   at 1 art px per CSS px, drawn in whole device pixels with smoothing off
   (P-1). Decorative. Its width follows the breakpoint (answer 7). */
const Ledge = () => {
   const ref = useRef<HTMLCanvasElement>(null);

   useEffect(() => {
      const canvas = ref.current;
      if (!canvas) return;
      const draw = () => {
         const phone = globalThis.matchMedia?.(MEDIA_QUERIES.mobile).matches;
         const w = phone ? LEDGE_W.phone : LEDGE_W.desk;
         const b = backingScale(1, globalThis.devicePixelRatio || 1);
         canvas.style.width = `${w}px`;
         canvas.style.height = `${LEDGE_H}px`;
         if (canvas.width === w * b && canvas.height === LEDGE_H * b) return;
         canvas.width = w * b;
         canvas.height = LEDGE_H * b;
         const ctx = canvas.getContext("2d");
         if (!ctx) return;
         const stage = document.createElement("canvas");
         stage.width = w;
         stage.height = LEDGE_H;
         const sg = stage.getContext("2d");
         if (!sg) return;
         const img = sg.createImageData(w, LEDGE_H);
         img.data.set(paintLedge(w));
         sg.putImageData(img, 0, 0);
         ctx.imageSmoothingEnabled = false;
         ctx.drawImage(stage, 0, 0, canvas.width, canvas.height);
      };
      draw();
      globalThis.addEventListener("resize", draw);
      return () => globalThis.removeEventListener("resize", draw);
   }, []);

   return <canvas ref={ref} className="section-ledge" aria-hidden="true" />;
};

export default Ledge;
