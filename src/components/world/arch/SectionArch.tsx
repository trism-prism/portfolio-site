import { useEffect, useRef, type ReactNode } from "react";
import { MAX_WIDTH, MEDIA_QUERIES } from "@/constants/theme";
import { whenIntroDone, whenIntroSettled } from "@utils/introState";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import { setForgeProximity } from "@utils/cityAmbience";
import { litRainPool } from "../litRain";
import { px, set, type Lamp } from "./kit";
import { baysUrl, installRootArt, once, toUrl } from "./archArt";
import { pxBox, swapArt } from "@utils/swapArt";
import {
   BENCH_HOSTS,
   paintBench,
   paintForge,
   paintPinnacle,
   seatFor,
} from "./benches";
import Mascot from "@components/ui/Mascot";
import { PLACE_SHEETS, isPerch } from "@components/mascot/places";
import { CONTENT_SECTIONS, type ContentSectionId } from "@/constants/sections";
import {
   ARCH_KIND,
   BAYS_MIN,
   PILASTER,
   fieldOf,
   paintBayTop,
   paintIronBottom,
   paintIronTop,
   paintViaductTop,
   paintArcade,
   paintGreatArch,
   paintWallDown,
   piersFor,
   withPerch,
   type ArchKind,
   type Cap,
   type PerchSpec,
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

/** The bench each zone builds (benches.ts); Contact is the street's. */
const BENCH: Record<ArchKind, "bridge" | "shaft" | "iron"> = {
   viaduct: "bridge",
   bay: "shaft",
   iron: "iron",
};
/** Hosts that lean on something rather than sit or stand free. */
const LEANS = new Set<string>(["skills"]);
/** The iron top's girder: its top row, from the art's top (sections.ts). */
const GIRDER_TOP = 12;

/** Where the companion goes on its section's walkway, and what stands
    there with it: its zone's bench where it sits, a pinnacle where it
    leans, nothing where it stands free. Near the field's right end; on
    phones the whole figure (and a pinnacle behind a lean) on screen. */
const perchOf = (
   id: string,
   kind: ArchKind,
   w: number,
   content: number,
   phone: boolean,
) => {
   if (!isPerch(id)) return null;
   const sheet = PLACE_SHEETS[id];
   const lean = LEANS.has(id);
   // The pieces are painted once each; perchOf runs for every cap and
   // every neighbour's piers.
   const benchKind = BENCH[kind] ?? "bridge";
   const bench = BENCH_HOSTS.has(id)
      ? once(`bench:${benchKind}`, () => paintBench(benchKind))
      : null;
   const forge = id === "projects" ? once("forge", paintForge) : null;
   const pinnacle = lean ? once("pinnacle", paintPinnacle) : null;
   const rightPiece = bench ?? forge;
   const spriteRight = sheet.frameWidth - sheet.anchor.x + (lean ? 24 : 0);
   const pieceRight = rightPiece ? rightPiece.art.w - rightPiece.x : 0;
   const room = Math.max(spriteRight, pieceRight) + 10;
   const at = phone ? w - room - 12 : fieldOf(w, content).x1 - 150;
   const span = (piece: { art: { w: number }; x: number } | null, x: number) =>
      (piece
         ? [x - piece.x - 8, x - piece.x + piece.art.w + 8]
         : [at - 60, at + 40]) as [number, number];
   if (bench) {
      return {
         at,
         seat: seatFor(id),
         span: span(bench, at),
         forge: null,
         spec: { x: at, piece: bench } as PerchSpec,
      };
   }
   if (sheet.kind !== "stand")
      // on the walkway's edge, legs over its face
      return {
         at,
         seat: 1,
         span: span(null, at),
         forge: null,
         spec: { x: at, piece: null } as PerchSpec,
      };
   if (forge) {
      // the outdoor forge: the city's anvil, a smelter, a rack, a trough
      return {
         at,
         seat: 0,
         span: span(forge, at),
         forge,
         spec: { x: at, piece: forge } as PerchSpec,
      };
   }
   if (pinnacle) {
      // its left face against the lean sprite's back (x 61 of 64)
      const x = at + sheet.frameWidth - sheet.anchor.x - 7 + pinnacle.x;
      return {
         at,
         seat: 0,
         span: span(pinnacle, x),
         forge: null,
         spec: { x, piece: pinnacle },
      };
   }
   return {
      at,
      seat: 0,
      span: span(null, at),
      forge: null,
      spec: { x: at, piece: null } as PerchSpec,
   };
};

/** The sections in page order: each structure's neighbours decide how it
    meets them (sections.ts, "how the structures hold together"). */
const ORDER = CONTENT_SECTIONS.map((c) => c.id as string);
const neighbour = (id: string, d: -1 | 1) => {
   const i = ORDER.indexOf(id);
   return i < 0 ? null : (ORDER[i + d] ?? (d > 0 ? "footer" : null));
};
const kindOf = (id: string | null) =>
   id && id in ARCH_KIND ? ARCH_KIND[id] : null;
type Bottom = "arcade" | "great" | "down" | "truss";
/** What is below a structure: an arcade down onto the next storey (the
    viaduct's tiers, the building's storeys), a great arch to the towers, the
    wall down to the street, or a girder's truss. */
const bottomOf = (id: string): Bottom => {
   const k = kindOf(id);
   const next = neighbour(id, 1);
   const nk = kindOf(next);
   if (k === "iron") return "truss";
   if (next === "footer") return "down";
   if (k === "viaduct") return nk === "viaduct" ? "arcade" : "great";
   return nk === "bay" && next !== "contact" ? "arcade" : "great";
};
/** The arcade's piers that come down onto `id`'s walkway, if any. */
const piersOnto = (id: string, w: number, content: number, phone: boolean) => {
   const prev = neighbour(id, -1);
   if (!prev || bottomOf(prev) !== "arcade") return null;
   const k = kindOf(id) ?? "bay";
   return piersFor(
      w,
      content,
      phone,
      perchOf(id, k, w, content, phone)?.span ?? null,
   );
};

const caps = (
   id: string,
   kind: ArchKind,
   w: number,
   content: number,
   phone: boolean,
   gap: number,
   down: number,
) =>
   once(`caps:${id}:${kind}:${w}:${content}:${phone}:${gap}:${down}`, () => {
      const perch = perchOf(id, kind, w, content, phone);
      const onto = piersOnto(id, w, content, phone);
      let top: Cap =
         kind === "viaduct"
            ? paintViaductTop(w, content, phone, onto)
            : kind === "iron"
              ? paintIronTop(w, content, phone)
              : paintBayTop(w, onto, phone);
      const walk0 = kind === "iron" ? GIRDER_TOP : top.reach;
      const reach0 = top.reach;
      if (perch) top = withPerch(kind, top, perch.spec, phone);
      // the walkway's row, from the section's top edge
      const walk = walk0 + (top.reach - reach0) - top.reach;
      const b = bottomOf(id);
      const next = neighbour(id, 1);
      const bottom =
         b === "truss"
            ? paintIronBottom(w, phone)
            : b === "down"
              ? paintWallDown(w, down, content, phone)
              : b === "great"
                ? paintGreatArch(w, content, phone)
                : paintArcade(
                     w,
                     gap,
                     piersFor(
                        w,
                        content,
                        phone,
                        next
                           ? (perchOf(
                                next,
                                kindOf(next) ?? "bay",
                                w,
                                content,
                                phone,
                             )?.span ?? null)
                           : null,
                     ),
                     content,
                     phone,
                  );
      const pair = [top, bottom].map((c) => ({
         url: toUrl(c.art),
         w: c.art.w,
         h: c.art.h,
         reach: c.reach,
         lamps: c.lamps,
      }));
      return {
         top: pair[0],
         bottom: pair[1],
         walk,
         perch: perch && { at: perch.at, seat: perch.seat },
         forge: perch?.forge && {
            fire: [
               perch.at - perch.forge.x + perch.forge.fire[0],
               walk - perch.forge.art.h + perch.forge.fire[1],
            ] as const,
            smoke: [
               perch.at - perch.forge.x + perch.forge.smoke[0],
               walk - perch.forge.art.h + perch.forge.smoke[1],
            ] as const,
            anvil: [
               perch.at - perch.forge.x + perch.forge.anvil[0],
               walk - perch.forge.art.h + perch.forge.anvil[1],
            ] as const,
            trough: [
               perch.at - perch.forge.x + perch.forge.trough[0],
               walk - perch.forge.art.h + perch.forge.trough[1],
            ] as const,
         },
      };
   });

/** The forge's moving parts as images: two frames of flame in the city's
    prism light (side by side), a puff of smoke. */
let forgeImages: { fire: string; puff: string } | null = null;
const forgeArt = () => {
   if (forgeImages) return forgeImages;
   const f = px(36, 16);
   const flame = (ox: number, lean: number) => {
      for (let y = 0; y < 16; y++) {
         const t = y / 15;
         const hw = Math.round(1 + t * 6);
         const cx = ox + 9 + Math.round((1 - t) * lean);
         for (let x = cx - hw; x <= cx + hw; x++) {
            const d = Math.abs(x - cx) / Math.max(1, hw);
            if (y < 3 && (x + y + ox) % 2) continue;
            set(
               f,
               x,
               y,
               d < 0.35 && t > 0.4
                  ? [241, 248, 251]
                  : d < 0.65
                    ? [4, 198, 243]
                    : [114, 107, 246],
            );
         }
      }
   };
   flame(0, -2);
   flame(18, 2);
   const s = px(36, 10);
   const puffFrame = (frame: number, rx: number, ry: number, mod: number) => {
      const ox = frame * 12;
      for (let y = 0; y < 10; y++)
         for (let x = 0; x < 12; x++) {
            const d = Math.hypot((x - 5.5) / rx, (y - 5) / ry);
            if (d < 1 && (x * 7 + y * 3 + frame) % mod !== 0)
               set(s, ox + x, y, d < 0.55 ? [74, 78, 104] : [52, 55, 78]);
         }
   };
   puffFrame(0, 3.2, 2.6, 7);
   puffFrame(1, 4.6, 3.8, 5);
   puffFrame(2, 6, 5, 4);
   forgeImages = { fire: toUrl(f), puff: toUrl(s) };
   return forgeImages;
};

/** A cap's or a bay's new art, decoded before it replaces the old, with
    its box in the same frame (swapArt.ts): a repaint never blinks it. */
const showArt = (el: HTMLElement, url: string, box: Record<string, string>) =>
   void swapArt(el, url, box);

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

   useEffect(() => {
      const root = rootRef.current;
      const top = topRef.current;
      const bottom = bottomRef.current;
      const baysL = baysLRef.current;
      const baysR = baysRRef.current;
      const lights = lightsRef.current;
      if (!root || !top || !bottom || !baysL || !baysR || !lights) return;
      let painted = "";
      let rootPainted = "";
      let lit = "";
      let stopped = false;
      let lightUnsubs: (() => void)[] = [];
      const unobserveLights = () => {
         for (const off of lightUnsubs) off();
         lightUnsubs = [];
      };
      const paint = () => {
         const w = Math.round(root.clientWidth);
         const h = Math.round(root.clientHeight);
         if (!w) return;
         const phone = !!globalThis.matchMedia?.(MEDIA_QUERIES.mobile).matches;
         const gutter = parseFloat(getComputedStyle(root).paddingLeft) || 16;
         const content = Math.min(w - gutter * 2, MAX_WIDTH);
         // the gap to the next structure (both paddings), and for the
         // ground floor, the way down into the footer's arcade
         const pad = root.parentElement
            ? parseFloat(getComputedStyle(root.parentElement).paddingBottom) ||
              0
            : 0;
         const gap = Math.round(pad * 2);
         const footer = document.querySelector("footer");
         const rootBottom = root.getBoundingClientRect().bottom;
         const down = footer
            ? Math.max(
                 0,
                 Math.round(
                    footer.getBoundingClientRect().top - rootBottom + 96,
                 ),
              )
            : 0;
         const key = `${w}:${content}:${phone}:${h}:${gap}:${down}`;
         if (key === painted) return;
         painted = key;
         const rootKey = `${w}:${content}`;
         if (rootKey !== rootPainted) {
            rootPainted = rootKey;
            installRootArt(w, content);
         }
         const {
            top: t,
            bottom: b,
            walk,
            perch: place,
            forge,
         } = caps(id, kind, w, content, phone, gap, down);
         showArt(top, t.url, pxBox({ width: t.w, height: t.h, top: -t.reach }));
         showArt(bottom, b.url, {
            ...pxBox({ width: b.w, height: b.h }),
            top: "100%",
         });
         const lamps: Lamp[] = [
            ...t.lamps.map((l) => ({ ...l, y: l.y - t.reach })),
            ...b.lamps.map((l) => ({ ...l, y: l.y + h })),
         ];
         // the companion on its walkway (perchOf, withPerch)
         const perch = perchRef.current;
         if (perch && place && isPerch(id)) {
            const sheet = PLACE_SHEETS[id];
            perch.style.left = `${place.at}px`;
            perch.style.top = `${sheet.kind === "stand" ? walk : walk - place.seat}px`;
            perch.dataset.placed = "";
         } else if (perch) {
            delete perch.dataset.placed;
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
               showArt(
                  el,
                  art.url,
                  pxBox({ left, top: 0, width: bw, height: h }),
               );
               for (const lamp of art.lamps)
                  lamps.push({ x: left + lamp.x, y: lamp.y, r: lamp.r });
            }
         } else {
            showArt(baysL, "", {});
            showArt(baysR, "", {});
         }
         // the forge's fire flickering in the smelter's mouth, smoke rising
         // from its chimney (lantern.css)
         // The lights stay as they are when the repaint moved none of them
         // (a section grown taller below its last lamp): rebuilt, every
         // glow and pool restarted at once (2026-12-07).
         const lightsKey = JSON.stringify([forge, lamps]);
         if (lightsKey === lit) {
            root.dataset.painted = "";
            if (id === "about") document.documentElement.dataset.aboutWalk = "";
            return;
         }
         lit = lightsKey;
         const forgeEls: HTMLElement[] = [];
         if (forge) {
            const art = forgeArt();
            const fire = document.createElement("div");
            fire.className = "forge-fire";
            fire.style.cssText = `left:${forge.fire[0] - 9}px;top:${forge.fire[1] - 14}px;background-image:url(${art.fire})`;
            forgeEls.push(fire);
            for (let i = 0; i < 3; i++) {
               const puff = document.createElement("div");
               puff.className = "forge-smoke";
               puff.style.cssText = `left:${forge.smoke[0] - 6}px;top:${forge.smoke[1] - 10}px;background-image:url(${art.puff});animation-delay:${-i * 1.3}s`;
               forgeEls.push(puff);
            }
            for (const [i, delay] of [0.3, 0.36, 1.2].entries()) {
               const spark = document.createElement("div");
               spark.className = `forge-spark forge-spark--${i + 1}`;
               spark.style.cssText = `left:${forge.anvil[0]}px;top:${forge.anvil[1]}px;animation-delay:${delay}s`;
               forgeEls.push(spark);
            }
            for (const [i, dx] of [4, 24].entries()) {
               const ripple = document.createElement("div");
               ripple.className = "forge-quench";
               ripple.style.cssText = `left:${forge.trough[0] + dx}px;top:${forge.trough[1]}px;animation-delay:${i * 0.9}s`;
               forgeEls.push(ripple);
            }
            lamps.push({ x: forge.fire[0], y: forge.fire[1], r: 70 });
         }
         unobserveLights();
         lights.replaceChildren(
            ...forgeEls,
            ...lamps.map((l) => litRainPool(l.x, l.y, LIT_RAIN_R)),
            ...lamps.map((l) => {
               const g = document.createElement("div");
               g.className = "bridge-glow";
               g.style.left = `${l.x}px`;
               g.style.top = `${l.y}px`;
               return g;
            }),
         );
         for (const el of Array.from(lights.children)) {
            lightUnsubs.push(
               watchVisibility(el, "0px", (visible) => {
                  if (!(el instanceof HTMLElement)) return;
                  if (visible) delete el.dataset.offscreen;
                  else el.dataset.offscreen = "";
               }),
            );
         }
         root.dataset.painted = "";
         // About's walkway is up: the clock tower may stand on it (World.tsx)
         if (id === "about") document.documentElement.dataset.aboutWalk = "";
      };
      let handle = 0;
      let raf = 0;
      let debounce = 0;
      const schedulePaint = () => {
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
      const later = () => {
         if (stopped) return;
         window.clearTimeout(debounce);
         debounce = window.setTimeout(schedulePaint, 120);
      };
      let ro: ResizeObserver | null = null;
      // The ground floor's wall runs down into the footer's arcade, so it
      // measures the footer. A cold deep link can paint it before the
      // footer's chunk lands (down = 0): repaint once the footer is in the
      // page (final review M14).
      let footerWatch: MutationObserver | null = null;
      if (bottomOf(id) === "down" && !document.querySelector("footer")) {
         footerWatch = new MutationObserver(() => {
            if (!document.querySelector("footer")) return;
            footerWatch?.disconnect();
            footerWatch = null;
            later();
         });
         footerWatch.observe(document.body, { childList: true, subtree: true });
      }
      // About paints as the night clears, not after the routine: the clock
      // tower stands on its walkway, and waits for it (lantern.css).
      void (id === "about" ? whenIntroDone() : whenIntroSettled()).then(() => {
         if (stopped) return;
         const rect = root.getBoundingClientRect();
         if (rect.top < window.innerHeight + 400 && rect.bottom > -400) {
            raf = requestAnimationFrame(() => {
               raf = 0;
               if (!stopped) paint();
            });
         } else {
            schedulePaint();
         }
         ro =
            typeof ResizeObserver === "function"
               ? new ResizeObserver(later)
               : null;
         ro?.observe(root);
      });
      return () => {
         stopped = true;
         if (id === "about") delete document.documentElement.dataset.aboutWalk;
         unobserveLights();
         ro?.disconnect();
         footerWatch?.disconnect();
         window.clearTimeout(debounce);
         if (raf) cancelAnimationFrame(raf);
         if (handle && typeof cancelIdleCallback === "function")
            cancelIdleCallback(handle);
         else window.clearTimeout(handle);
      };
   }, [kind, id]);

   // the glows' flicker pauses off screen, as every loop does (M-2)
   useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const stop = watchVisibility(root, "0px", (visible) => {
         if (visible) delete root.dataset.offscreen;
         else root.dataset.offscreen = "";
         if (id === "projects") setForgeProximity(visible ? 1 : 0);
      });
      return () => {
         stop();
         // the forge is gone with its arch: no crackle left behind
         if (id === "projects") setForgeProximity(0);
      };
   }, [id]);

   const biome =
      id === "about"
         ? "canopy"
         : id === "experience" || id === "projects"
           ? "shelter"
           : "ground";

   return (
      <div
         ref={rootRef}
         className="arch"
         data-kind={kind}
         data-section={id}
         data-biome={biome}
      >
         <div ref={topRef} className="arch-cap arch-top" aria-hidden="true" />
         <div ref={baysLRef} className="arch-bays" aria-hidden="true" />
         <div ref={baysRRef} className="arch-bays" aria-hidden="true" />
         <div
            ref={bottomRef}
            className="arch-cap arch-bottom"
            aria-hidden="true"
         />
         <div ref={lightsRef} className="arch-lights" aria-hidden="true" />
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
