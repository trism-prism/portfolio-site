import { useEffect, useRef, useState, type ReactNode } from "react";
import {
   BRIDGE_ABOVE,
   BRIDGES,
   bridgeHeight,
   friezeTop,
   paintBridge,
} from "@components/world/bridge";
import { MEDIA_QUERIES } from "@/constants/theme";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import { litRainPool } from "@components/world/litRain";

/** The companion's ledge at the deck's right end, kept clear of the post. */
const FACET_ROOM = 150;
const MIN_FRIEZE = 24;
/** The radius of the rain a balcony's lantern lights (litRain.ts). */
const LIT_RAIN_R = 46;

/* A heading's balcony (world/bridge.ts): pixel stone at 1 art px per CSS px
   under the title, its band holding the eyebrow (real text, `children`).
   Painted once per width (and band height), in whole device pixels. The
   lanterns' glows flicker over it (CSS, still in Reduced). Decorative but
   for the eyebrow. */
const SectionBridge = ({
   sectionId,
   titleRef,
   children,
}: {
   sectionId: string;
   titleRef: React.RefObject<HTMLElement | null>;
   children: ReactNode;
}) => {
   const boxRef = useRef<HTMLDivElement>(null);
   const bandRef = useRef<HTMLDivElement>(null);
   const canvasRef = useRef<HTMLDivElement>(null);
   const lightsRef = useRef<HTMLDivElement>(null);
   const [frieze, setFrieze] = useState(MIN_FRIEZE);

   useEffect(() => {
      const box = boxRef.current;
      const band = bandRef.current;
      const canvas = canvasRef.current;
      if (!box || !band || !canvas) return;
      const spec = BRIDGES[sectionId] ?? { lantern: 0.3 };
      let painted = "";
      const paint = () => {
         const w = Math.round(box.clientWidth);
         const f = Math.max(MIN_FRIEZE, Math.ceil(band.scrollHeight));
         setFrieze(f);
         const phone = !!globalThis.matchMedia?.(MEDIA_QUERIES.mobile).matches;
         // the post stands between the title's last line and the companion
         let post: number | null = null;
         const title = titleRef.current;
         const range = title ? document.createRange() : null;
         // jsdom (the tests) has no layout for a text range
         if (title && range && !phone && "getBoundingClientRect" in range) {
            range.selectNodeContents(title);
            const right =
               range.getBoundingClientRect().right -
               box.getBoundingClientRect().left;
            const x = Math.round(right + 56);
            if (x < w - FACET_ROOM) post = x;
         }
         const key = `${w}:${f}:${post}:${phone}`;
         if (!w || key === painted) return;
         painted = key;
         const { canvas: art, lamps } = paintBridge(spec, w, f, post, phone);
         // Shown as a plain image (round 3): eight large live canvases cost
         // the compositor more than the same pixels as a background.
         const stage = document.createElement("canvas");
         stage.width = art.w;
         stage.height = art.h;
         stage
            .getContext("2d")
            ?.putImageData(
               new ImageData(
                  new Uint8ClampedArray(art.data.buffer as ArrayBuffer),
                  art.w,
                  art.h,
               ),
               0,
               0,
            );
         canvas.style.width = `${art.w}px`;
         canvas.style.height = `${art.h}px`;
         canvas.style.backgroundImage = `url(${stage.toDataURL("image/png")})`;
         // Its lanterns as lights (Tristan, 2026-12-02): the rain round each
         // catches it, and the ones hung under the eaves wash the top of the
         // content below with their glow.
         const lights = lightsRef.current;
         if (lights) {
            const sole = Math.max(...lamps.map((l) => l.y), 0);
            lights.replaceChildren(
               ...lamps.map((l) => litRainPool(l.x, l.y, LIT_RAIN_R)),
               ...lamps
                  .filter((l) => l.y >= sole - 4)
                  .map((l) => {
                     const g = document.createElement("div");
                     g.className = "bridge-glow";
                     g.style.left = `${l.x}px`;
                     g.style.top = `${l.y}px`;
                     return g;
                  }),
            );
         }
      };
      // Painted in idle time (round 3: eight balconies measuring and
      // painting as their sections mounted held React for ~800 ms mid-
      // scroll); a resize or the fonts arriving ask again.
      let handle = 0;
      let stopped = false;
      const later = () => {
         if (handle || stopped) return;
         const run = () => {
            handle = 0;
            if (!stopped) paint();
         };
         handle =
            typeof requestIdleCallback === "function"
               ? requestIdleCallback(run, { timeout: 1500 })
               : window.setTimeout(run, 120);
      };
      later();
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(later)
            : null;
      ro?.observe(box);
      ro?.observe(band);
      document.fonts?.ready.then(later).catch(() => {});
      return () => {
         stopped = true;
         ro?.disconnect();
         if (handle && typeof cancelIdleCallback === "function")
            cancelIdleCallback(handle);
         else window.clearTimeout(handle);
      };
   }, [sectionId, titleRef]);

   // The glows' flicker pauses off screen, as every loop does (M-2).
   useEffect(() => {
      const box = boxRef.current;
      if (!box) return;
      return watchVisibility(box, "0px", (visible) => {
         if (visible) delete box.dataset.offscreen;
         else box.dataset.offscreen = "";
      });
   }, []);

   return (
      <div
         ref={boxRef}
         className="section-bridge"
         style={{ height: bridgeHeight(frieze) - BRIDGE_ABOVE }}
      >
         <div
            ref={canvasRef}
            className="section-bridge-art"
            aria-hidden="true"
            style={{ top: -BRIDGE_ABOVE }}
         />
         <div
            ref={lightsRef}
            className="section-bridge-lights"
            aria-hidden="true"
            style={{ top: -BRIDGE_ABOVE }}
         />
         <div
            ref={bandRef}
            className="section-bridge-band"
            style={{ top: friezeTop() - BRIDGE_ABOVE, minHeight: frieze }}
         >
            {children}
         </div>
      </div>
   );
};

export default SectionBridge;
