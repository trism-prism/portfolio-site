import { useEffect, useRef } from "react";
import useMotionPreference from "@hooks/useMotionPreference";
import { HALL_TILE, type Canvas, type Painting } from "./pixels";
import { RAIN, rainTile } from "./rain";
import { whenIntroSettled } from "@utils/introState";
import { painterFor, type PaintJob, type PaintReply } from "./paintJobs";
import { CONTENT_SECTIONS } from "@/constants/sections";
import { MEDIA_QUERIES } from "@/constants/theme";
import { crownPlan, towerRadius } from "./arch/clockTower";
import { startClock } from "./arch/liveClock";
import { stableViewHeight } from "@utils/stableViewport";
import { pxBox, swapArt } from "@utils/swapArt";
import { hallsRate, worldScroll } from "@utils/worldScroll";

/* The world behind the page (architecture spec, round 5; painted by
   arch/world.ts): fixed, behind everything, decorative, pointer-events none.
   - far (0.08x): the city of many roofs, sinking into fog;
   - halls (0.3x, 0.15x in WebKit: worldScroll.ts hallsRate): the two towers framing the page's sides: their crowns in
     the first screen, a strip of storeys from About's foot, the hall's
     storey repeated down the page, and the buttress feet that meet the
     footer; placed from the sections' real positions; and behind them the
     clock tower (arch/clockTower.ts), its crown over About's walkway, its
     shaft on down behind the sections to the same feet;
   - rain (rain.ts): far and mid sheets sliding on the compositor, heavier as
     the page descends.
   The layers move by scroll-driven CSS animations on the compositor, over
   a fixed range of scroll (lantern.css PAR_RANGE; a scroll handler writing
   the transforms where those are missing); only transforms move. Each
   layer is painted in slices across frames (no long
   task), once per width (debounced; a newer paint stops an older one), and
   the far layer again when the page outgrows it. Reduced holds every layer
   at 0 and the rain off. */

// The halls' rate is hallsRate() (worldScroll.ts): halved in WebKit.
const RATE = { far: 0.08 } as const;
const STRIP_A = 300;
const STRIP_B = 560;
const STOREY = 300;
const SLICE_MS = 8;
const PAINT_MS = 150;
// The far layer's spare height below its travel; it is painted again for
// the new scroll range once the page grows past half of it.
const FAR_SLACK = 200;
// The clock tower: where About's walkway is this far down the screen, the
// tower stands over it as drawn (round 6); higher up the page it has sunk
// behind About, lower down it rises clear. Its foot starts where the
// framing towers' rusticated bases do (arch/world.ts paintFeet), in their
// fog.
const CLOCK_AT = 0.75;
const FOOT_AT = Math.round(STRIP_B * 0.7) - 4;
const FOOT_FOG = Math.round(STRIP_B * 0.8) - FOOT_AT;

/** An element's place down the page, its reveal's transform left out. */
const layoutTop = (el: HTMLElement) => {
   let y = 0;
   for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement)
      y += e.offsetTop;
   return y;
};

/** About's arch: its top down the page, its left edge and its heading's
    left edge, from the arch itself once About has mounted, else from its
    section's placeholder, which stands where the arch will (2026-12-05: the
    clock tower waited on About's lazy mount, seconds after the intro).
    The arch sits inside .lh-page-section's padding (1.5 x --section-pad
    above, --gutter at the sides; lantern.css) and widens back over the
    side padding, so its body starts one gutter in from the section, and
    from 768 px its heading stands at the left of a --page-max column
    centred in the body (lantern.css .section-header.arch-tablet). */
const aboutWalk = () => {
   const arch = document.querySelector<HTMLElement>(
      '.arch[data-section="about"]',
   );
   if (arch) {
      const left = arch.getBoundingClientRect().left;
      const head = arch.querySelector(".section-header");
      return {
         top: layoutTop(arch),
         left,
         head: head?.getBoundingClientRect().left ?? left,
      };
   }
   const section = document.getElementById("about");
   if (!section) return null;
   const css = getComputedStyle(section);
   const pad = Number.parseFloat(css.getPropertyValue("--section-pad")) || 0;
   const gutter = Number.parseFloat(css.getPropertyValue("--gutter")) || 0;
   const max = Number.parseFloat(css.getPropertyValue("--page-max")) || 0;
   const { left, width } = section.getBoundingClientRect();
   const body = width - 2 * gutter;
   return {
      top: layoutTop(section) + Math.round(pad * 1.5),
      left,
      head: left + gutter + (max ? Math.max(0, (body - max) / 2) : 0),
   };
};

// The sections after About, in page order: the first present one marks
// About's foot, where the vault falls.
const AFTER_ABOUT = CONTENT_SECTIONS.slice(
   CONTENT_SECTIONS.findIndex(({ id }) => id === "about") + 1,
).map(({ id }) => id);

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

/** A layer's new painting, decoded before it replaces the old one, so a
    repaint never blinks the world (swapArt.ts). */
const show = (el: HTMLElement, url: string, w: number, h: number) =>
   swapArt(el, url, pxBox({ width: w, height: h }));

const docTop = (id: string) => {
   const el = document.getElementById(id);
   return el ? el.getBoundingClientRect().top + window.scrollY : null;
};

const World = () => {
   const rootRef = useRef<HTMLDivElement>(null);
   const { reducedMotion } = useMotionPreference();
   // Read by the scroll fallback, so a motion change never repaints the world.
   const reducedRef = useRef(reducedMotion);
   const syncScrollRef = useRef<(() => void) | null>(null);

   useEffect(() => {
      reducedRef.current = reducedMotion;
      syncScrollRef.current?.();
   }, [reducedMotion]);

   useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const q = <T extends Element>(sel: string, from: Element = root) =>
         from.querySelector<T>(sel);
      const far = q<HTMLElement>(".world-far > div");
      const top = q<HTMLElement>(".world-top");
      const stripA = q<HTMLElement>(".world-strip-a");
      const hall = q<HTMLElement>(".world-hall");
      const stripB = q<HTMLElement>(".world-strip-b");
      const halls = q<HTMLElement>(".world-halls");
      const farEl = q<HTMLElement>(".world-far");
      if (!far || !farEl || !top || !stripA || !hall || !stripB || !halls)
         return;
      // for the scroll fallback (onScroll, hoisted, sees them unnarrowed)
      const farLayer: HTMLElement = farEl;
      const hallsLayer: HTMLElement = halls;
      // The screen's height for every layout here, steady while a phone's
      // toolbars come and go (stableViewport.ts).
      const viewHeight = stableViewHeight;
      const clock = q<HTMLElement>(".world-clock");
      const crown = q<HTMLElement>(".world-clock-crown");
      const shaftEl = q<HTMLElement>(".world-clock-shaft");
      const foot = q<HTMLElement>(".world-clock-foot");
      const dial = q<HTMLCanvasElement>(".world-clock-dial");
      let clockKey = "";
      let crownH = 0;
      let crownCx = 0;
      let stopClock: (() => void) | null = null;
      // The tower's pieces paint in the worker like the other layers
      // (2026-12-05: painted and encoded here, they were a 55 ms block on
      // the main thread as About mounted), once the first screen's towers
      // are up, and whether About has mounted yet or not.
      let clockSize: { R: number; phone: boolean } | null = null;
      let clockMay = false;
      let clockPaintKey = "";
      let clockGen = 0;

      const hallsAt = hallsRate();
      root.dataset.hallsRate = String(hallsAt);
      let dead = false;
      const alive = () => !dead;
      const painter = createPainter();
      let paintedW = 0;
      let hallReady = false;
      let topH = 0;
      let layoutTimer = 0;
      let paintTimer = 0;
      let farTimer = 0;
      // Each paint takes a number; a paint whose number is no longer the
      // latest stops at its next step.
      let paintGen = 0;
      let farGen = 0;
      // The scroll range the far layer is (being) painted for.
      let farFor = -1;
      // The rain's sheets: drawn once; CSS slides them (rain.ts).
      for (const [cls, sheet, seed] of [
         [".world-rain-far", RAIN.far, 7],
         [".world-rain-mid", RAIN.mid, 19],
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

      /** The tower stands for good once it is painted and placed while the
          intro's night still covers the page: it fades in under the night
          and is there as the city is revealed, rather than fading in on
          its own after it, once About's walkway is painted (2026-12-07:
          0.4 to 0.8 s after the night cleared, then 0.8 s of fade). About's
          walkway is below the first screen then, so the tower never stands
          over nothing anyone sees; with no intro (a deep link) it still
          waits for the walkway (lantern.css). */
      const stand = () => {
         if (
            clock &&
            "placed" in clock.dataset &&
            "painted" in clock.dataset &&
            document.documentElement.classList.contains("intro-active")
         )
            clock.dataset.stand = "";
      };

      /** Paints the tower's three pieces for the current dial size in the
          worker; they show together, and only once all three are in. */
      const paintClock = async () => {
         if (!clockMay || !clockSize || !clock || !crown || !shaftEl || !foot)
            return;
         const { R, phone } = clockSize;
         if (clockPaintKey === clockKey) return;
         clockPaintKey = clockKey;
         const mine = ++clockGen;
         const live = () => !dead && mine === clockGen;
         delete clock.dataset.painted;
         const [c, s, f] = await Promise.all([
            painter.layer({ kind: "clockCrown", args: [R, phone] }, live),
            painter.layer(
               { kind: "clockStorey", args: [R, phone, STOREY] },
               live,
            ),
            painter.layer(
               { kind: "clockFoot", args: [R, STRIP_B - FOOT_AT, FOOT_FOG] },
               live,
            ),
         ]);
         if (!c || !s || !f || !live()) return;
         await Promise.all([
            show(crown, c.url, c.w, c.h),
            swapArt(shaftEl, s.url, pxBox({ width: s.w })),
            show(foot, f.url, f.w, f.h),
         ]);
         if (!live()) return;
         clock.dataset.painted = "";
         stand();
      };

      /** Sizes the clock tower for this layout (its plan, not its paint:
          paintClock) and stands it in the halls layer: its crown placed
          from About's walkway (CLOCK_AT), its shaft down to `ground`. */
      const placeClock = (vh: number, ground: number) => {
         if (!clock || !crown || !shaftEl || !foot || !dial) return;
         const phone = !!globalThis.matchMedia?.(MEDIA_QUERIES.mobile).matches;
         const tablet =
            !phone && !!globalThis.matchMedia?.(MEDIA_QUERIES.tablet).matches;
         const R = towerRadius(phone, tablet);
         const key = `${R}:${phone}`;
         if (key !== clockKey) {
            clockKey = key;
            clockSize = { R, phone };
            const c = crownPlan(R, phone);
            crownH = c.h;
            crownCx = c.cx;
            crown.style.width = `${c.w}px`;
            crown.style.height = `${c.h}px`;
            stopClock?.();
            stopClock = startClock(dial, R);
            // the live dial exactly over the painted face
            const half = Math.floor(dial.width / 2);
            dial.style.left = `${c.dial.x - half}px`;
            dial.style.top = `${c.dial.y - half}px`;
            void paintClock();
         }
         const at = aboutWalk();
         if (!at) {
            delete clock.dataset.placed;
            return;
         }
         const axis = phone ? at.left + 74 : at.head + (tablet ? 150 : 180);
         const v = vh * CLOCK_AT;
         const base = Math.round(v + hallsAt * (at.top - v));
         const shaftH = Math.max(0, ground + FOOT_AT - base);
         clock.style.transform = `translate(${Math.round(axis - crownCx)}px, ${base - crownH}px)`;
         shaftEl.style.top = `${crownH}px`;
         shaftEl.style.height = `${shaftH}px`;
         foot.style.top = `${crownH + shaftH}px`;
         clock.dataset.placed = "";
         stand();
      };

      const place = () => {
         layoutTimer = 0;
         const vh = viewHeight();
         const vw = document.documentElement.clientWidth;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const ly = (d: number) => Math.round(vh / 2 + hallsAt * (d - vh / 2));
         const next = AFTER_ABOUT.map(docTop).find((y) => y !== null);
         const aboutEnd = (next ?? docTop("about") ?? vh) || vh;
         const footer = document
            .querySelector("footer")
            ?.getBoundingClientRect().top;
         const footerTop =
            footer === undefined ? max + vh : footer + window.scrollY;
         const rawATop = Math.min(
            Math.max(vh, ly(aboutEnd) - STRIP_A / 2),
            topH || vh,
         );
         const bTop = Math.max(rawATop + STRIP_A, ly(footerTop) - STRIP_B);
         // Snap aTop to keep both the stripA->hall and hall->stripB joins on
         // the 300 px storey rhythm whenever there is room above the footer.
         const span = bTop - STRIP_A;
         const snapped = span - Math.round((span - rawATop) / STOREY) * STOREY;
         const aTop =
            snapped >= vh &&
            snapped <= (topH || vh) &&
            bTop >= snapped + STRIP_A
               ? snapped
               : rawATop;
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
         placeClock(vh, bTop);
         if (farFor >= 0 && RATE.far * (max - farFor) > FAR_SLACK / 2) {
            farFor = max;
            window.clearTimeout(farTimer);
            farTimer = window.setTimeout(() => void paintFar(alive), PAINT_MS);
         }
         onScroll();
      };
      const queuePlace = () => {
         window.clearTimeout(layoutTimer);
         layoutTimer = window.setTimeout(place, 200);
      };

      /** Paints the far layer for the page's current scroll range. */
      const paintFar = async (still: () => boolean) => {
         const vw = document.documentElement.clientWidth;
         const vh = viewHeight();
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const mine = ++farGen;
         const live = () => still() && mine === farGen;
         farFor = max;
         const farH = Math.round(vh + RATE.far * max + FAR_SLACK);
         const c = await painter.layer(
            { kind: "far", args: [vw, farH, Math.round(vh * 0.92)] },
            live,
         );
         if (c && live()) await show(far, c.url, c.w, c.h);
      };

      const paint = async () => {
         const vw = document.documentElement.clientWidth;
         if (vw === paintedW) return;
         paintedW = vw;
         const mine = ++paintGen;
         const current = () => !dead && mine === paintGen;
         const vh = viewHeight();
         topH = Math.round(Math.max(vh * 1.4, 1100));
         place();
         // This paint repaints the far layer itself.
         window.clearTimeout(farTimer);
         await paintFar(current);
         if (!current()) return;
         const jobs: [HTMLElement, PaintJob][] = [
            [top, { kind: "top", args: [vw, topH] }],
            [stripA, { kind: "stripA", args: [vw, STRIP_A] }],
            [hall, { kind: "hall", args: [vw] }],
            [stripB, { kind: "stripB", args: [vw, STRIP_B] }],
         ];
         for (const [i, [el, job]] of jobs.entries()) {
            // The first screen (sky and towers) paints now; the storeys
            // below wait until the intro is over (introState).
            if (i === 1) await whenIntroSettled();
            if (!current()) return;
            const c = await painter.layer(job, current);
            if (!c || !current()) return;
            await show(el, c.url, c.w, c.h);
            if (!current()) return;
            if (i === 0) {
               root.dataset.top = "";
               // the clock tower paints next, ahead of the storeys below
               clockMay = true;
               void paintClock();
            }
         }
         hall.style.backgroundSize = `${vw}px ${HALL_TILE}px`;
         hallReady = true;
         place();
         root.dataset.ready = "";
      };

      // Paint once the page has had its first frames, then on width changes.
      const queuePaint = (ms: number) => {
         window.clearTimeout(paintTimer);
         paintTimer = window.setTimeout(() => void paint(), ms);
      };
      queuePaint(300);

      // Where scroll-driven animations run and hold (Chromium), CSS moves
      // the layers on the compositor. Elsewhere, WebKit included
      // (worldScroll.ts), this handler writes the two layers' transforms
      // (2026-12-07: a --sy custom property on .world restyled the whole
      // world each frame, and the layers trailed the page).
      const scrollDriven = worldScroll() === "css";
      let frame = 0;
      function onScroll() {
         if (scrollDriven) return;
         frame ||= requestAnimationFrame(() => {
            frame = 0;
            const y = reducedRef.current ? 0 : window.scrollY;
            // On whole device pixels: at a fraction (0.3 x the scroll
            // rarely isn't one) the pixel art was resampled differently
            // each frame and shimmered, the clock tower's fine lines most
            // (Tristan, iPhone 15, 2026-12-07).
            const dpr = window.devicePixelRatio || 1;
            const snap = (v: number) => Math.round(v * dpr) / dpr;
            farLayer.style.transform = `translate3d(0, ${snap(-RATE.far * y)}px, 0)`;
            hallsLayer.style.transform = `translate3d(0, ${snap(-hallsAt * y)}px, 0)`;
         });
      }
      if (!scrollDriven)
         window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      syncScrollRef.current = onScroll;
      // Only a real change of size places the layers again: a phone's
      // toolbars resize the window but not the stable height.
      let sized = "";
      const onResize = () => {
         const size = `${document.documentElement.clientWidth}x${viewHeight()}`;
         if (size === sized) return;
         sized = size;
         queuePlace();
         queuePaint(PAINT_MS);
      };
      sized = `${document.documentElement.clientWidth}x${viewHeight()}`;
      window.addEventListener("resize", onResize, { passive: true });
      // The body changes size as sections mount (place again), and its width
      // changes without a resize event when a classic scrollbar comes or
      // goes, as the intro hands the page its scroll (2026-12-07: the world
      // stayed painted for the wider page until the next resize, then
      // repainted whole).
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(() => {
                 queuePlace();
                 onResize();
              })
            : null;
      ro?.observe(document.body);
      return () => {
         dead = true;
         stopClock?.();
         syncScrollRef.current = null;
         painter.destroy();
         window.removeEventListener("scroll", onScroll);
         window.removeEventListener("resize", onResize);
         ro?.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(layoutTimer);
         window.clearTimeout(paintTimer);
         window.clearTimeout(farTimer);
      };
   }, []);

   return (
      <div ref={rootRef} className="world" aria-hidden="true">
         <div className="world-layer world-far">
            <div />
         </div>
         <div className="world-atmosphere" />
         <div className="world-wings">
            <div className="world-wing world-wing--left" />
            <div className="world-wing world-wing--right" />
         </div>
         <div className="world-layer world-halls">
            <div className="world-clock">
               <div className="world-clock-shaft" />
               <div className="world-clock-foot" />
               <div className="world-clock-crown">
                  <canvas className="world-clock-dial" />
               </div>
            </div>
            <div className="world-top" />
            <div className="world-strip-a" />
            <div className="world-hall" />
            <div className="world-strip-b" />
         </div>
         <div className="world-rain">
            <div className="world-rain-far" />
            <div className="world-rain-mid" />
         </div>
         <div className="world-scrim" />
      </div>
   );
};

export default World;
