import { useEffect, useRef } from "react";
import useMotionPreference from "@hooks/useMotionPreference";
import { HALL_TILE, type Canvas, type Painting } from "./paintWorld";
import { RAIN, rainTile } from "./rain";
import { whenIntroSettled } from "@utils/introState";
import { painterFor, type PaintJob, type PaintReply } from "./paintJobs";
import { CONTENT_SECTIONS } from "@/constants/sections";

/* The world behind the page (Tristan, 2026-12-01; paintWorld.ts): fixed,
   behind everything, decorative, pointer-events none.
   - far (0.08x): the skyline sinking into fog;
   - halls (0.3x): the towers and bridge round the hero, the great vault
     into the hall, the hall's storeys of lancet windows, and the cloister
     arcade that the footer continues; placed from the sections' real
     positions, so the vault falls at About's foot and the arcade meets the
     footer;
   - rain (rain.ts): far and mid sheets sliding on the compositor, heavier as
     the page descends.
   The layers move by scroll-driven CSS animations on the compositor (a
   scroll handler writing --sy where those are missing); only transforms
   move. Each layer is painted in slices across frames (no long
   task), once per width (debounced; a newer paint stops an older one), and
   the far layer again when the page outgrows it. Reduced holds every layer
   at 0 and the rain off. */

const RATE = { far: 0.08, halls: 0.3 } as const;
const STRIP_A = 300;
const STRIP_B = 560;
const STOREY = 300;
const SLICE_MS = 8;
const PAINT_MS = 150;
// The far layer's spare height below its travel; it is painted again for
// the new scroll range once the page grows past half of it.
const FAR_SLACK = 200;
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

const show = (el: HTMLElement, url: string, w: number, h: number) => {
   el.style.backgroundImage = url ? `url(${url})` : "";
   el.style.width = `${w}px`;
   el.style.height = `${h}px`;
};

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
      if (!far || !top || !stripA || !hall || !stripB || !halls) return;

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

      const place = () => {
         layoutTimer = 0;
         const vh = window.innerHeight;
         const vw = document.documentElement.clientWidth;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const ly = (d: number) =>
            Math.round(vh / 2 + RATE.halls * (d - vh / 2));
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
         // The scroll-driven layers (lantern.css) move by their rate times
         // the page's scroll range.
         root.style.setProperty("--max", String(max));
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
         const vh = window.innerHeight;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const mine = ++farGen;
         const live = () => still() && mine === farGen;
         farFor = max;
         const farH = Math.round(vh + RATE.far * max + FAR_SLACK);
         const c = await painter.layer(
            { kind: "far", args: [vw, farH, Math.round(vh * 0.92)] },
            live,
         );
         if (c && live()) show(far, c.url, c.w, c.h);
      };

      const paint = async () => {
         const vw = document.documentElement.clientWidth;
         if (vw === paintedW) return;
         paintedW = vw;
         const mine = ++paintGen;
         const current = () => !dead && mine === paintGen;
         const vh = window.innerHeight;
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
            show(el, c.url, c.w, c.h);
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
            const y = reducedRef.current ? 0 : window.scrollY;
            root!.style.setProperty("--sy", String(y));
         });
      }
      if (!scrollDriven)
         window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      syncScrollRef.current = onScroll;
      const onResize = () => {
         queuePlace();
         queuePaint(PAINT_MS);
      };
      window.addEventListener("resize", onResize, { passive: true });
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(queuePlace)
            : null;
      ro?.observe(document.body);
      return () => {
         dead = true;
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
