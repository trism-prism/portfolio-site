import { useEffect, useRef } from "react";
import useMotionPreference from "@hooks/useMotionPreference";
import {
   FLANK_LAMP_OUT,
   FLANK_LAMPS,
   FLANK_OVERHANG,
   FLANK_TILE,
   HALL_TILE,
   arcadeBanners,
   hallBanners,
   paintBanner,
   type Canvas,
   type Painting,
} from "./paintWorld";
import { RAIN, rainTile } from "./rain";
import { litRainColumn } from "./litRain";
import { whenIntroSettled } from "@utils/introState";
import { painterFor, type PaintJob, type PaintReply } from "./paintJobs";

/* The world behind the page (Tristan, 2026-12-01; paintWorld.ts): fixed,
   behind everything, decorative, pointer-events none.
   - far (0.08x): the skyline sinking into fog;
   - halls (0.3x): the towers and bridge round the hero, the great vault
     into the hall, the hall's storeys of lancet windows, and the cloister
     arcade that the footer continues; placed from the sections' real
     positions, so the vault falls at About's foot and the arcade meets the
     footer;
   - rain (rain.ts): three sheets sliding on the compositor, heavier as
     the page descends;
   - flanks (0.55x, from 768 px): near pillars with lanterns;
   - the light (.world-light, above the page): each flank lantern's glow,
     a faint wash of its colour, so its light lands on the cards beside it
     too, flickering; two strips only as wide as the lanterns' reach.
   The layers move by scroll-driven CSS animations on the compositor (a
   scroll handler writing --sy where those are missing); only transforms
   move. Each layer is painted in slices across frames (no long
   task), once per width. Reduced holds every layer at 0, the rain off and
   the lanterns steady. */

const RATE = { far: 0.08, halls: 0.3, flanks: 0.55 } as const;
const STRIP_A = 420;
const STRIP_B = 560;
const COLUMN = 1040;
const SLICE_MS = 8;
/** How far a flank lantern's light reaches past its glass (.world-glow). */
const GLOW_REACH = 260;
/** The radius of the rain a flank lantern lights (litRain.ts). */
const LIT_RAIN_R = 70;

/** Runs a painter in slices of about SLICE_MS, a task each. */
const run = (painting: Painting, alive: () => boolean) =>
   new Promise<Canvas | null>((resolve) => {
      const step = () => {
         if (!alive()) return resolve(null);
         const t0 = performance.now();
         let r = painting.next();
         while (!r.done && performance.now() - t0 < SLICE_MS)
            r = painting.next();
         if (r.done) resolve(r.value);
         else window.setTimeout(step, 0);
      };
      window.setTimeout(step, 0);
   });

const toCanvas = (el: HTMLCanvasElement, c: Canvas) => {
   el.width = c.w;
   el.height = c.h;
   el.style.width = `${c.w}px`;
   el.style.height = `${c.h}px`;
   if (!c.w || !c.h) return;
   el.getContext("2d")?.putImageData(
      new ImageData(
         new Uint8ClampedArray(c.data.buffer as ArrayBuffer),
         c.w,
         c.h,
      ),
      0,
      0,
   );
};

/** A painting as a data URL (the CSP allows data: images, not blob:),
    encoded off the main thread: toBlob, then a FileReader. As a background
    image it is rasterised once into its layer's tiles, where a canvas
    would be a composited layer of its own. */
const toUrl = (c: Canvas) =>
   new Promise<string>((resolve) => {
      if (!c.w || !c.h) return resolve("");
      const el = document.createElement("canvas");
      toCanvas(el, c);
      el.toBlob((blob) => {
         if (!blob) return resolve("");
         const reader = new FileReader();
         reader.onload = () => resolve(String(reader.result));
         reader.onerror = () => resolve("");
         reader.readAsDataURL(blob);
      }, "image/png");
   });

/** Paints the world's layers to data URLs: in a worker where there is one
    (paint.worker.ts), so the intro and the scroll never share a thread with
    the painting (2026-12-02); else here, in slices. */
const createPainter = () => {
   let worker: Worker | null = null;
   try {
      if (typeof Worker === "function")
         worker = new Worker(new URL("./paint.worker.ts", import.meta.url), {
            type: "module",
         });
   } catch {
      worker = null;
   }
   let nextId = 0;
   const waiting = new Map<number, (reply: PaintReply | null) => void>();
   const settleAll = () => {
      for (const done of waiting.values()) done(null);
      waiting.clear();
   };
   if (worker) {
      worker.onmessage = (e: MessageEvent<PaintReply>) => {
         waiting.get(e.data.id)?.(e.data);
         waiting.delete(e.data.id);
      };
      // a worker that cannot start (or fails) hands its jobs back
      worker.onerror = () => {
         worker?.terminate();
         worker = null;
         settleAll();
      };
   }
   const layer = async (
      job: PaintJob,
      alive: () => boolean,
   ): Promise<{ w: number; h: number; url: string } | null> => {
      const w = worker;
      if (w) {
         const id = ++nextId;
         const reply = await new Promise<PaintReply | null>((done) => {
            waiting.set(id, done);
            w.postMessage({ id, job });
         });
         if (!alive()) return null;
         if (reply) {
            if ("url" in reply) return reply;
            return { w: reply.w, h: reply.h, url: await toUrl(reply) };
         }
      }
      const c = await run(painterFor(job), alive);
      if (!c) return null;
      return { w: c.w, h: c.h, url: await toUrl(c) };
   };
   return {
      layer,
      destroy: () => {
         worker?.terminate();
         worker = null;
         settleAll();
      },
   };
};

const show = (el: HTMLElement, url: string, w: number, h: number) => {
   el.style.backgroundImage = url ? `url(${url})` : "";
   el.style.width = `${w}px`;
   el.style.height = `${h}px`;
};

const docTop = (id: string) => {
   const el = document.getElementById(id);
   return el ? el.getBoundingClientRect().top + window.scrollY : null;
};

const flankWidth = (vw: number) => {
   const room = Math.max(0, Math.floor((vw - COLUMN) / 2));
   if (vw >= 1280) return Math.min(440, room);
   return vw >= 768 ? 44 : 0;
};

const World = () => {
   const rootRef = useRef<HTMLDivElement>(null);
   const lightLRef = useRef<HTMLDivElement>(null);
   const lightRRef = useRef<HTMLDivElement>(null);
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const root = rootRef.current;
      const lightL = lightLRef.current;
      const lightR = lightRRef.current;
      if (!root || !lightL || !lightR) return;
      const q = <T extends Element>(sel: string, from: Element = root) =>
         from.querySelector<T>(sel);
      const far = q<HTMLElement>(".world-far > div");
      const top = q<HTMLElement>(".world-top");
      const stripA = q<HTMLElement>(".world-strip-a");
      const hall = q<HTMLElement>(".world-hall");
      const stripB = q<HTMLElement>(".world-strip-b");
      const halls = q<HTMLElement>(".world-halls");
      const banners = q<HTMLElement>(".world-banners");
      const flankL = q<HTMLElement>(".world-flank-l");
      const flankR = q<HTMLElement>(".world-flank-r");
      const flanks = q<HTMLElement>(".world-flanks");
      const flankRain = q<HTMLElement>(".world-flank-rain");
      const glowsL = q<HTMLElement>(".world-light-track", lightL);
      const glowsR = q<HTMLElement>(".world-light-track", lightR);
      if (!far || !top || !stripA || !hall || !stripB || !halls || !banners)
         return;
      if (!flankL || !flankR || !flanks || !glowsL || !glowsR || !flankRain)
         return;

      let dead = false;
      const alive = () => !dead;
      const painter = createPainter();
      let paintedW = 0;
      let hallReady = false;
      // Each banner's breeze pauses while it is off screen (M-2); the
      // observer sees the parallax's transforms.
      const bannerSeen =
         typeof IntersectionObserver === "function"
            ? new IntersectionObserver((entries) => {
                 for (const e of entries) {
                    const el = e.target as HTMLElement;
                    if (e.isIntersecting) delete el.dataset.offscreen;
                    else el.dataset.offscreen = "";
                 }
              })
            : null;
      // banner sprites by size and cut (World paints them once per width)
      let bannerUrls = new Map<string, string>();
      const bannerUrl = (variant: number, len: number, half: number) => {
         const key = `${variant}:${len}:${half}`;
         let url = bannerUrls.get(key);
         if (!url) {
            const c = paintBanner(variant, len, half);
            const el = document.createElement("canvas");
            toCanvas(el, c);
            url = el.toDataURL("image/png");
            bannerUrls.set(key, url);
         }
         return url;
      };
      let topH = 0;
      let fw = 0;
      let layoutTimer = 0;
      // The rain's sheets: drawn once; CSS slides them (rain.ts).
      for (const [cls, sheet, seed] of [
         [".world-rain-far", RAIN.far, 7],
         [".world-rain-mid", RAIN.mid, 19],
         [".world-rain-near-l", RAIN.near, 31],
         [".world-rain-near-r", RAIN.near, 43],
      ] as const) {
         const el = q<HTMLElement>(cls);
         if (!el) continue;
         el.style.backgroundImage = `url(${rainTile(sheet, seed)})`;
         el.style.setProperty("--tile", `${sheet.h}px`);
         el.style.setProperty(
            "--fall",
            `${(sheet.h / sheet.speed).toFixed(3)}s`,
         );
      }
      const nearL = q<HTMLElement>(".world-rain-near-l");
      const nearR = q<HTMLElement>(".world-rain-near-r");

      const place = () => {
         layoutTimer = 0;
         const vh = window.innerHeight;
         const vw = document.documentElement.clientWidth;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const ly = (d: number) =>
            Math.round(vh / 2 + RATE.halls * (d - vh / 2));
         const aboutEnd = (docTop("experience") ?? docTop("about") ?? vh) || vh;
         const footer = document
            .querySelector("footer")
            ?.getBoundingClientRect().top;
         const footerTop =
            footer === undefined ? max + vh : footer + window.scrollY;
         // The first screen is always the towers and the bridge.
         const aTop = Math.min(
            Math.max(vh, ly(aboutEnd) - STRIP_A / 2),
            topH || vh,
         );
         const bTop = Math.max(aTop + STRIP_A, ly(footerTop) - STRIP_B);
         const move = (el: HTMLElement, y: number) => {
            // A transform, not top: moving it never counts as a layout shift.
            el.style.transform = `translateY(${y}px)`;
         };
         move(stripA, aTop);
         move(hall, aTop + STRIP_A);
         move(stripB, bTop);
         // The hall: its storey repeated down to the arcade.
         const hallH = hallReady ? Math.max(0, bTop - aTop - STRIP_A) : 0;
         hall.style.width = `${vw}px`;
         hall.style.height = `${hallH}px`;
         halls.style.height = `${bTop + STRIP_B + vh}px`;
         // The banners hang as sprites over the hall and the arcade, so a
         // breeze can stir them (lantern.css).
         if (hallReady) {
            const hung: { x: number; y: number; len: number; half: number }[] =
               [];
            const storeys = Math.ceil(hallH / HALL_TILE);
            for (let t = 0; t < storeys; t++)
               for (const b of hallBanners(vw)) {
                  const y = aTop + STRIP_A + t * HALL_TILE + b.y;
                  if (y + b.len < aTop + STRIP_A + hallH)
                     hung.push({ ...b, y });
               }
            for (const b of arcadeBanners(vw, STRIP_B))
               hung.push({ ...b, y: bTop + b.y });
            bannerSeen?.disconnect();
            banners.replaceChildren(
               ...hung.map((b, i) => {
                  const el = document.createElement("div");
                  el.className = "world-banner";
                  el.dataset.offscreen = "";
                  bannerSeen?.observe(el);
                  const w = b.half * 2 + 7;
                  el.style.cssText = `left:${b.x - b.half - 3}px;top:${b.y}px;width:${w}px;height:${b.len + 1}px;background-image:url(${bannerUrl(i % 3, b.len, b.half)});animation-delay:${(-1.7 * i) % 9}s`;
                  return el;
               }),
            );
         }
         // The flanks and their light run the page's length at their rate.
         const flankH = vh + RATE.flanks * max + vh;
         flanks.style.height = `${flankH}px`;
         // each side's light is a strip as wide as its lanterns' reach, so
         // the layer over the page stays small
         for (const el of [lightL, lightR])
            el.style.width = fw ? `${fw + FLANK_LAMP_OUT + GLOW_REACH}px` : "0";
         glowsL.style.height = `${flankH}px`;
         glowsR.style.height = `${flankH}px`;
         for (const el of [nearL, nearR]) if (el) el.style.width = `${fw}px`;
         // The scroll-driven layers (lantern.css) move by their rate times
         // the page's scroll range.
         for (const el of [root, lightL, lightR])
            el.style.setProperty("--max", String(max));
         const lamps: number[] = [];
         for (let t = 0; t < flankH; t += FLANK_TILE)
            for (const y of FLANK_LAMPS) lamps.push(t + y);
         for (const [el, side] of [
            [glowsL, "left"],
            [glowsR, "right"],
         ] as const) {
            if (!fw) {
               el.replaceChildren();
               continue;
            }
            if (el.childElementCount !== lamps.length) {
               el.replaceChildren(
                  ...lamps.map(() => {
                     const g = document.createElement("div");
                     g.className = "world-glow";
                     return g;
                  }),
               );
            }
            [...el.children].forEach((g, i) => {
               const s = (g as HTMLElement).style;
               s.top = `${lamps[i]}px`;
               s[side] = `${fw + FLANK_LAMP_OUT}px`;
            });
         }
         // the rain each flank lantern lights, in the flanks' own layer
         // (behind the page, like all the rain), so it moves with them: one
         // column a side, lit round every lantern down it
         if (!fw) flankRain.replaceChildren();
         else {
            if (flankRain.childElementCount !== 2)
               flankRain.replaceChildren(
                  document.createElement("div"),
                  document.createElement("div"),
               );
            const [l, r] = [...flankRain.children] as HTMLElement[];
            for (const [el, x] of [
               [l, fw + FLANK_LAMP_OUT],
               [r, vw - fw - FLANK_LAMP_OUT],
            ] as const)
               litRainColumn(
                  el,
                  x,
                  LIT_RAIN_R,
                  flankH,
                  FLANK_LAMPS,
                  FLANK_TILE,
               );
         }
         onScroll();
      };
      const queuePlace = () => {
         window.clearTimeout(layoutTimer);
         layoutTimer = window.setTimeout(place, 200);
      };

      const paint = async () => {
         const vw = document.documentElement.clientWidth;
         if (vw === paintedW) return;
         paintedW = vw;
         bannerUrls = new Map();
         const vh = window.innerHeight;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         fw = flankWidth(vw);
         topH = Math.round(Math.max(vh * 1.4, 1100));
         // the flanks first: the tile is small and the light depends on it
         const tile = await painter.layer({ kind: "flank", args: [fw] }, alive);
         if (!tile || dead) return;
         const { url } = tile;
         for (const el of [flankL, flankR]) {
            el.style.width = fw ? `${fw + FLANK_OVERHANG}px` : "0";
            el.style.backgroundImage = url ? `url(${url})` : "";
         }
         place();
         const farH = Math.round(vh + RATE.far * max + 200);
         const jobs: [HTMLElement, PaintJob][] = [
            [far, { kind: "far", args: [vw, farH, Math.round(vh * 0.92)] }],
            [top, { kind: "top", args: [vw, topH] }],
            [stripA, { kind: "stripA", args: [vw, STRIP_A] }],
            [hall, { kind: "hall", args: [vw] }],
            [stripB, { kind: "stripB", args: [vw, STRIP_B] }],
         ];
         for (const [i, [el, job]] of jobs.entries()) {
            // The first screen (sky and towers) paints now; the storeys
            // below wait until the intro is over (introState).
            if (i === 2) await whenIntroSettled();
            if (dead) return;
            const c = await painter.layer(job, alive);
            if (!c || dead) return;
            show(el, c.url, c.w, c.h);
         }
         hall.style.backgroundSize = `${vw}px ${HALL_TILE}px`;
         hallReady = true;
         place();
         root.dataset.ready = "";
      };

      // Paint once the page has had its first frames, then on width changes.
      const paintTimer = window.setTimeout(() => void paint(), 300);

      // Where scroll-driven animations run (Chrome, Edge), CSS moves the
      // layers on the compositor; elsewhere this handler writes --sy.
      const scrollDriven =
         typeof CSS !== "undefined" &&
         CSS.supports("animation-timeline: scroll()");
      let frame = 0;
      function onScroll() {
         if (scrollDriven) return;
         frame ||= requestAnimationFrame(() => {
            frame = 0;
            const y = reducedMotion ? 0 : window.scrollY;
            root!.style.setProperty("--sy", String(y));
            lightL!.style.setProperty("--sy", String(y));
            lightR!.style.setProperty("--sy", String(y));
         });
      }
      if (!scrollDriven)
         window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      const onResize = () => {
         queuePlace();
         void paint();
      };
      window.addEventListener("resize", onResize, { passive: true });
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(queuePlace)
            : null;
      ro?.observe(document.body);
      return () => {
         dead = true;
         painter.destroy();
         window.removeEventListener("scroll", onScroll);
         window.removeEventListener("resize", onResize);
         ro?.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(layoutTimer);
         window.clearTimeout(paintTimer);
         bannerSeen?.disconnect();
      };
   }, [reducedMotion]);

   return (
      <>
         <div ref={rootRef} className="world" aria-hidden="true">
            <div className="world-layer world-far">
               <div />
            </div>
            <div className="world-layer world-halls">
               <div className="world-top" />
               <div className="world-strip-a" />
               <div className="world-hall" />
               <div className="world-strip-b" />
               <div className="world-banners" />
            </div>
            <div className="world-rain">
               <div className="world-rain-far" />
               <div className="world-rain-mid" />
               <div className="world-rain-near world-rain-near-l" />
               <div className="world-rain-near world-rain-near-r" />
            </div>
            <div className="world-scrim" />
            <div className="world-layer world-flanks">
               <div className="world-flank-l" />
               <div className="world-flank-r" />
               <div className="world-flank-rain" />
            </div>
         </div>
         <div
            ref={lightLRef}
            className="world-light world-light-l"
            aria-hidden="true"
         >
            <div className="world-light-track" />
         </div>
         <div
            ref={lightRRef}
            className="world-light world-light-r"
            aria-hidden="true"
         >
            <div className="world-light-track" />
         </div>
      </>
   );
};

export default World;
