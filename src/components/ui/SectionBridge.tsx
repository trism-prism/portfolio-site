import { useEffect, useRef, useState, type ReactNode } from "react";
import { backingScale } from "@components/mascot/spritePlayer";
import {
   BRIDGE_ABOVE,
   BRIDGES,
   bridgeHeight,
   friezeTop,
   paintBridge,
} from "@components/world/bridge";
import type { Lamp } from "@components/world/paintWorld";
import { MEDIA_QUERIES } from "@/constants/theme";
import { watchVisibility } from "@hooks/usePauseOffscreen";

/** The companion's ledge at the deck's right end, kept clear of the post. */
const FACET_ROOM = 150;
const MIN_FRIEZE = 24;

/* A heading's bridge (world/bridge.ts): pixel stone at 1 art px per CSS px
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
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const [frieze, setFrieze] = useState(MIN_FRIEZE);
   const [lamps, setLamps] = useState<Lamp[]>([]);

   useEffect(() => {
      const box = boxRef.current;
      const band = bandRef.current;
      const canvas = canvasRef.current;
      if (!box || !band || !canvas) return;
      const spec = BRIDGES[sectionId] ?? { kind: "arch" as const };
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
         const { canvas: art, lamps: lights } = paintBridge(
            spec,
            w,
            f,
            post,
            phone,
         );
         const b = backingScale(1, globalThis.devicePixelRatio || 1);
         canvas.width = art.w * b;
         canvas.height = art.h * b;
         canvas.style.width = `${art.w}px`;
         canvas.style.height = `${art.h}px`;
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
         const ctx = canvas.getContext("2d");
         if (!ctx) return;
         ctx.imageSmoothingEnabled = false;
         ctx.drawImage(stage, 0, 0, canvas.width, canvas.height);
         setLamps(lights);
      };
      paint();
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(() => paint())
            : null;
      ro?.observe(box);
      ro?.observe(band);
      document.fonts?.ready.then(paint).catch(() => {});
      return () => ro?.disconnect();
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
         <canvas
            ref={canvasRef}
            className="section-bridge-art"
            aria-hidden="true"
            style={{ top: -BRIDGE_ABOVE }}
         />
         {lamps.map((l, i) => (
            <span
               key={`${l.x}-${l.y}`}
               aria-hidden="true"
               className="section-bridge-glow"
               style={{
                  left: l.x,
                  top: l.y - BRIDGE_ABOVE,
                  animationDelay: `${-1.3 * i}s`,
               }}
            />
         ))}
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
