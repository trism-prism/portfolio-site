import { useEffect, useRef, type ReactNode } from "react";
import { MAX_WIDTH, MEDIA_QUERIES } from "@/constants/theme";
import { whenIntroSettled } from "@utils/introState";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import { litRainPool } from "../litRain";
import type { Lamp } from "./kit";
import { baysUrl, installRootArt, once, toUrl } from "./archArt";
import {
   ARCH_KIND,
   BAY_PERIOD,
   IRON_HANG,
   PILASTER,
   fieldOf,
   paintBayBottom,
   paintBayTop,
   paintIronBottom,
   paintIronTop,
   paintViaductBottom,
   paintViaductTop,
   type ArchKind,
   type Cap,
} from "./sections";

/** The radius of the rain a structure's lights catch (litRain.ts). */
const LIT_RAIN_R = 46;
/** The bays start this far below the section's top (a whole ashlar course). */
const BAYS_TOP = 32;

const caps = (kind: ArchKind, w: number, content: number, phone: boolean) =>
   once(`caps:${kind}:${w}:${content}:${phone}`, () => {
      const pair: [Cap, Cap] =
         kind === "viaduct"
            ? [
                 paintViaductTop(w, content, phone),
                 paintViaductBottom(w, content, phone),
              ]
            : kind === "iron"
              ? [paintIronTop(w, content, phone), paintIronBottom(w, phone)]
              : [paintBayTop(w), paintBayBottom(w)];
      return pair.map((c) => ({
         url: toUrl(c.art),
         w: c.art.w,
         h: c.art.h,
         reach: c.reach,
         lamps: c.lamps,
      }));
   });

const showArt = (el: HTMLElement, url: string, w: number, h: number) => {
   el.style.backgroundImage = url ? `url(${url})` : "";
   el.style.width = `${w}px`;
   el.style.height = `${h}px`;
};

/* A section built into the city (architecture spec, round 5;
   world/arch/sections.ts): the structure that carries it, full width past
   the gutters, its heading in a tablet and its cards in frames
   (lantern.css). The wall is a band tile on the root; the caps above and
   below and the margins' bays are painted here, once per width, after the
   intro. Decorative but for its children. */
const SectionArch = ({ id, children }: { id: string; children: ReactNode }) => {
   const kind = ARCH_KIND[id] ?? "bay";
   const rootRef = useRef<HTMLDivElement>(null);
   const topRef = useRef<HTMLDivElement>(null);
   const bottomRef = useRef<HTMLDivElement>(null);
   const baysLRef = useRef<HTMLDivElement>(null);
   const baysRRef = useRef<HTMLDivElement>(null);
   const lightsRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      const root = rootRef.current;
      const top = topRef.current;
      const bottom = bottomRef.current;
      const baysL = baysLRef.current;
      const baysR = baysRRef.current;
      const lights = lightsRef.current;
      if (!root || !top || !bottom || !baysL || !baysR || !lights) return;
      let painted = "";
      let stopped = false;
      const paint = () => {
         const w = Math.round(root.clientWidth);
         const h = Math.round(root.clientHeight);
         if (!w) return;
         const phone = !!globalThis.matchMedia?.(MEDIA_QUERIES.mobile).matches;
         const gutter = parseFloat(getComputedStyle(root).paddingLeft) || 16;
         const content = Math.min(w - gutter * 2, MAX_WIDTH);
         const baysRows = Math.max(
            0,
            Math.floor((h - BAYS_TOP * 2) / BAY_PERIOD),
         );
         const key = `${w}:${content}:${phone}:${baysRows}`;
         if (key === painted) return;
         painted = key;
         installRootArt(w, content);
         const [t, b] = caps(kind, w, content, phone);
         showArt(top, t.url, t.w, t.h);
         top.style.top = `${-t.reach}px`;
         showArt(bottom, b.url, b.w, b.h);
         bottom.style.top = "100%";
         const lamps: Lamp[] = [
            ...t.lamps.map((l) => ({ ...l, y: l.y - t.reach })),
            ...b.lamps.map((l) => ({ ...l, y: l.y + h })),
         ];
         // the margins' bays, whole storeys only, where the wall has margins
         const { x0, x1, margin } = fieldOf(w, content);
         const bw = margin - PILASTER;
         if (kind !== "iron" && bw >= 44 && baysRows > 0) {
            const height = baysRows * BAY_PERIOD;
            const l = baysUrl(bw, -1, 0);
            const r = baysUrl(bw, 1, x1 + PILASTER);
            for (const [el, art, left] of [
               [baysL, l, 0],
               [baysR, r, x1 + PILASTER],
            ] as const) {
               el.style.backgroundImage = `url(${art.url})`;
               el.style.left = `${left}px`;
               el.style.top = `${BAYS_TOP}px`;
               el.style.width = `${bw}px`;
               el.style.height = `${height}px`;
            }
            for (let y = 0; y < height; y += l.h)
               for (const [art, left] of [
                  [l, 0],
                  [r, x1 + PILASTER],
               ] as const)
                  for (const lamp of art.lamps)
                     if (y + lamp.y < height)
                        lamps.push({
                           x: left + lamp.x,
                           y: BAYS_TOP + y + lamp.y,
                           r: lamp.r,
                        });
         } else {
            baysL.style.backgroundImage = "";
            baysR.style.backgroundImage = "";
         }
         void x0;
         lights.replaceChildren(
            ...lamps.map((l) => litRainPool(l.x, l.y, LIT_RAIN_R)),
            ...lamps.map((l) => {
               const g = document.createElement("div");
               g.className = "bridge-glow";
               g.style.left = `${l.x}px`;
               g.style.top = `${l.y}px`;
               return g;
            }),
         );
      };
      let handle = 0;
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
      let ro: ResizeObserver | null = null;
      void whenIntroSettled().then(() => {
         if (stopped) return;
         later();
         ro =
            typeof ResizeObserver === "function"
               ? new ResizeObserver(later)
               : null;
         ro?.observe(root);
      });
      return () => {
         stopped = true;
         ro?.disconnect();
         if (handle && typeof cancelIdleCallback === "function")
            cancelIdleCallback(handle);
         else window.clearTimeout(handle);
      };
   }, [kind]);

   // the glows' flicker pauses off screen, as every loop does (M-2)
   useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      return watchVisibility(root, "0px", (visible) => {
         if (visible) delete root.dataset.offscreen;
         else root.dataset.offscreen = "";
      });
   }, []);

   return (
      <div ref={rootRef} className="arch" data-kind={kind}>
         <div ref={topRef} className="arch-cap arch-top" aria-hidden="true" />
         <div ref={baysLRef} className="arch-bays" aria-hidden="true" />
         <div ref={baysRRef} className="arch-bays" aria-hidden="true" />
         <div
            ref={bottomRef}
            className="arch-cap arch-bottom"
            aria-hidden="true"
         />
         <div ref={lightsRef} className="arch-lights" aria-hidden="true" />
         <div className="arch-body">{children}</div>
      </div>
   );
};

export default SectionArch;
export { IRON_HANG };
