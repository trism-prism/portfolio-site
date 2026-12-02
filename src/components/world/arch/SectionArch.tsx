import { useEffect, useRef, type ReactNode } from "react";
import { MAX_WIDTH, MEDIA_QUERIES } from "@/constants/theme";
import { whenIntroSettled } from "@utils/introState";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import { litRainPool } from "../litRain";
import type { Lamp, Px } from "./kit";
import { baysUrl, installRootArt, once, toUrl } from "./archArt";
import { paintBench, paintPinnacle, seatFor, type BenchKind } from "./benches";
import Mascot from "@components/ui/Mascot";
import { PLACE_SHEETS, isPerch } from "@components/mascot/places";
import type { ContentSectionId } from "@/constants/sections";
import {
   ARCH_KIND,
   BAYS_MIN,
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
/** Each section starts its margins' storeys at its own place in the order. */
const SEEDS: Record<string, number> = {
   about: 0,
   experience: 4,
   education: 7,
   skills: 2,
   projects: 9,
   achievements: 5,
   contact: 1,
};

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

/** The bench each zone builds (benches.ts); Contact is the street's. */
const BENCH: Record<ArchKind, BenchKind> = {
   viaduct: "bridge",
   bay: "shaft",
   iron: "iron",
};
/** Hosts that lean on something rather than sit or stand free. */
const LEANS = new Set<string>(["skills"]);
/** The iron top's girder: its top row, from the art's top (sections.ts). */
const GIRDER_TOP = 12;

const seatArt = (key: string, paint: () => { art: Px; x: number }) =>
   once(`seat:${key}`, () => {
      const { art, x } = paint();
      return { url: toUrl(art), w: art.w, h: art.h, x };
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
const SectionArch = ({
   id,
   children,
}: {
   id: ContentSectionId;
   children: ReactNode;
}) => {
   const kind = ARCH_KIND[id] ?? "bay";
   const rootRef = useRef<HTMLDivElement>(null);
   const topRef = useRef<HTMLDivElement>(null);
   const bottomRef = useRef<HTMLDivElement>(null);
   const baysLRef = useRef<HTMLDivElement>(null);
   const baysRRef = useRef<HTMLDivElement>(null);
   const lightsRef = useRef<HTMLDivElement>(null);
   const perchRef = useRef<HTMLDivElement>(null);
   const seatRef = useRef<HTMLDivElement>(null);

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
         const key = `${w}:${content}:${phone}:${h}`;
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
         // the companion on the walkway above the heading, near its right
         // end: on its zone's bench, against a pinnacle, or standing free
         const perch = perchRef.current;
         const seatEl = seatRef.current;
         if (perch && seatEl && isPerch(id)) {
            const { x1: fx1 } = fieldOf(w, content);
            const walk = kind === "iron" ? GIRDER_TOP - t.reach : 0;
            const sheet = PLACE_SHEETS[id];
            // near the field's right end; on phones, the whole figure (and a
            // pinnacle behind a lean) kept on screen
            const room =
               sheet.frameWidth -
               sheet.anchor.x +
               (LEANS.has(id) ? 24 : 0) +
               10;
            const at = phone ? w - room - 12 : fx1 - 150;
            let piece: { url: string; w: number; h: number; x: number } | null =
               null;
            let pieceLeft = 0;
            if (sheet.kind !== "stand") {
               const bench: BenchKind =
                  id === "contact" ? "street" : BENCH[kind];
               const seat = seatFor(id);
               piece = seatArt(`${bench}:${seat}`, () =>
                  paintBench(bench, seat),
               );
               pieceLeft = at - piece.x;
            } else if (LEANS.has(id)) {
               piece = seatArt("pinnacle", paintPinnacle);
               // its left face against the lean sprite's back (x 61 of 64)
               pieceLeft = at + sheet.frameWidth - sheet.anchor.x - 7;
            }
            if (piece) {
               showArt(seatEl, piece.url, piece.w, piece.h);
               seatEl.style.left = `${pieceLeft}px`;
               seatEl.style.top = `${walk - piece.h + 1}px`;
               seatEl.hidden = false;
            } else seatEl.hidden = true;
            perch.style.left = `${at}px`;
            perch.style.top = `${sheet.kind === "stand" ? walk : walk - seatFor(id)}px`;
         }
         // the margins' bays, storeys fitted to the section's height
         const { x1, margin } = fieldOf(w, content);
         const bw = margin - PILASTER;
         if (kind !== "iron" && bw >= BAYS_MIN && h > 0) {
            const seed = SEEDS[id] ?? 0;
            const l = baysUrl(bw, -1, 0, h, seed);
            const r = baysUrl(bw, 1, x1 + PILASTER, h, seed);
            for (const [el, art, left] of [
               [baysL, l, 0],
               [baysR, r, x1 + PILASTER],
            ] as const) {
               el.style.backgroundImage = `url(${art.url})`;
               el.style.left = `${left}px`;
               el.style.top = "0";
               el.style.width = `${bw}px`;
               el.style.height = `${h}px`;
               for (const lamp of art.lamps)
                  lamps.push({ x: left + lamp.x, y: lamp.y, r: lamp.r });
            }
         } else {
            baysL.style.backgroundImage = "";
            baysR.style.backgroundImage = "";
         }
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
   }, [kind, id]);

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
         <div ref={seatRef} className="arch-seat" aria-hidden="true" hidden />
         {isPerch(id) && (
            <div ref={perchRef} className="arch-perch">
               <Mascot sectionId={id} />
            </div>
         )}
         <div className="arch-body">{children}</div>
      </div>
   );
};

export default SectionArch;
export { IRON_HANG };
