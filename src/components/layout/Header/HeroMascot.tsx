import { useEffect, useRef, type RefObject } from "react";
import idleSrc from "@assets/mascot/idle.png";
import castSrc from "@assets/mascot/cast.png";
import useMotionPreference from "@hooks/useMotionPreference";
import { frameAt } from "@components/mascot/spritePlayer";
import { isMascotHeld, registerMascot, type MascotPose } from "@utils/heroMascotBridge";
import { CAST, IDLE, MASCOT_ART, mascotHome, nightCopy, type MascotHome } from "./mascotHome";

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

const loadImage = (src: string) =>
   new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
   });

interface Sheet {
   lit: Uint8ClampedArray;
   dim: Uint8ClampedArray;
   w: number; // the whole sheet's width
   fw: number;
   fh: number;
   ox: number; // where this sheet's frame sits inside the stage (the cast frame)
   oy: number;
}

const pixels = (img: HTMLImageElement) => {
   const c = document.createElement("canvas");
   c.width = img.width;
   c.height = img.height;
   const g = c.getContext("2d");
   if (!g) return null;
   g.drawImage(img, 0, 0);
   return g.getImageData(0, 0, img.width, img.height).data;
};

/**
 * The mascot's home on the hero (intro round 3): it casts the intro's spark
 * from here, and stays. At rest it plays its idle loop, holds still off
 * screen and in hidden tabs, and shows one still frame in Reduced (M-2,
 * M-3). Decorative, so hidden from assistive technology.
 *
 * One canvas the size of the cast frame (the raised arm reaches past the
 * idle frame), on the 2x grid, placed so the idle frame stands at its home.
 */
const HeroMascot = ({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) => {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const { reducedMotion } = useMotionPreference();
   const reducedRef = useRef(reducedMotion);
   const syncRef = useRef<() => void>(() => {});

   useEffect(() => {
      reducedRef.current = reducedMotion;
      syncRef.current();
   }, [reducedMotion]);

   useEffect(() => {
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      if (!canvas || !section) return;
      let g: CanvasRenderingContext2D | null;
      try {
         g = canvas.getContext("2d");
      } catch {
         g = null;
      }
      if (!g) return;
      const ctx = g;
      const stage = document.createElement("canvas");
      stage.width = CAST.frameWidth;
      stage.height = CAST.frameHeight;
      const sg = stage.getContext("2d");
      if (!sg) return;
      const img = sg.createImageData(CAST.frameWidth, CAST.frameHeight);

      let dead = false;
      let unregister: (() => void) | null = null;
      let sheets: { idle: Sheet; cast: Sheet } | null = null;
      let home: MascotHome | null = null;
      let pose: MascotPose = { clip: "idle", frame: 0 };
      let light = isMascotHeld() ? 0 : 1;
      let held = isMascotHeld();
      let onScreen = true;
      let raf = 0;
      let elapsed = 0;
      let last = 0;
      let shown = "";

      const draw = () => {
         if (!sheets) return;
         const key = `${pose.clip}:${pose.frame}:${light}:${canvas.width}`;
         if (key === shown) return;
         shown = key;
         const s = sheets[pose.clip];
         const d = img.data;
         d.fill(0);
         const f = Math.min(pose.frame, Math.floor(s.w / s.fw) - 1);
         for (let y = 0; y < s.fh; y++) {
            for (let x = 0; x < s.fw; x++) {
               const si = (y * s.w + f * s.fw + x) * 4;
               if (!s.lit[si + 3]) continue;
               const X = x + s.ox;
               const Y = y + s.oy;
               const src = bayer(X, Y) < light ? s.lit : s.dim;
               const di = (Y * CAST.frameWidth + X) * 4;
               d[di] = src[si];
               d[di + 1] = src[si + 1];
               d[di + 2] = src[si + 2];
               d[di + 3] = src[si + 3];
            }
         }
         sg.putImageData(img, 0, 0);
         ctx.imageSmoothingEnabled = false;
         ctx.clearRect(0, 0, canvas.width, canvas.height);
         ctx.drawImage(stage, 0, 0, canvas.width, canvas.height);
      };

      // The idle loop, only at rest, on screen, in a visible tab and in Full motion.
      const tick = (now: number) => {
         raf = requestAnimationFrame(tick);
         elapsed += now - last;
         last = now;
         pose = { clip: "idle", frame: frameAt(elapsed, IDLE.fps, IDLE.frames) };
         draw();
      };
      const sync = () => {
         const play = !dead && !held && onScreen && !document.hidden && !reducedRef.current && !!sheets;
         if (!play) {
            cancelAnimationFrame(raf);
            raf = 0;
            if (!held && reducedRef.current) {
               pose = { clip: "idle", frame: 0 };
               draw();
            }
            return;
         }
         if (raf) return;
         last = performance.now();
         raf = requestAnimationFrame(tick);
      };
      syncRef.current = sync;

      const measure = () => {
         const lines = section.querySelector<HTMLElement>(".hero-lockup-lines");
         const lockup = section.querySelector<HTMLElement>(".hero-lockup");
         if (!lines || !lockup) return;
         const sr = section.getBoundingClientRect();
         const lr = lines.getBoundingClientRect();
         const gutterEl = section.querySelector<HTMLElement>(".hero-mascot-gutter");
         const box = { left: lr.left - sr.left, top: lr.top - sr.top, bottom: lr.bottom - sr.top, width: lr.width };
         const fs = parseFloat(getComputedStyle(lockup).fontSize);
         const dpr = window.devicePixelRatio || 1;
         // Decide the mode first: under the name, the text makes room, so the
         // gutter is measured with its room in place.
         const probe = mascotHome(window.innerWidth, window.innerHeight, box, fs, { left: 0, top: 0 }, dpr);
         section.dataset.mascot = probe.mode;
         let gutter: { left: number; top: number } | null = null;
         if (probe.mode === "under" && gutterEl) {
            const gr = gutterEl.getBoundingClientRect();
            gutter = { left: gr.left - sr.left, top: gr.top - sr.top };
         }
         home = mascotHome(window.innerWidth, window.innerHeight, box, fs, gutter, dpr);
         section.dataset.mascot = home.mode;
         const b = Math.max(1, Math.round(MASCOT_ART * dpr));
         if (canvas.width !== CAST.frameWidth * b) {
            canvas.width = CAST.frameWidth * b;
            canvas.height = CAST.frameHeight * b;
         }
         Object.assign(canvas.style, {
            left: `${home.x - CAST.idleAt.x * MASCOT_ART}px`,
            top: `${home.y - CAST.idleAt.y * MASCOT_ART}px`,
            width: `${CAST.frameWidth * MASCOT_ART}px`,
            height: `${CAST.frameHeight * MASCOT_ART}px`,
         });
         shown = "";
         draw();
      };

      const toViewport = (x: number, y: number) => {
         const cr = canvas.getBoundingClientRect();
         return { x: cr.left + x * MASCOT_ART, y: cr.top + y * MASCOT_ART };
      };

      void Promise.all([loadImage(idleSrc), loadImage(castSrc)]).then(([idleImg, castImg]) => {
         if (dead || !idleImg || !castImg) return;
         const il = pixels(idleImg);
         const cl = pixels(castImg);
         if (!il || !cl) return;
         const ix = CAST.idleAt.x;
         const iy = CAST.idleAt.y;
         sheets = {
            idle: { lit: il, dim: nightCopy(il, idleImg.width, IDLE.w, 0, 0), w: idleImg.width, fw: IDLE.w, fh: IDLE.h, ox: ix, oy: iy },
            cast: { lit: cl, dim: nightCopy(cl, castImg.width, CAST.frameWidth, ix, iy), w: castImg.width, fw: CAST.frameWidth, fh: CAST.frameHeight, ox: 0, oy: 0 },
         };
         // The name's face must be in for the lockup's box to be final.
         const start = () => {
            if (dead) return;
            measure();
            canvas.dataset.ready = "";
            unregister = registerMascot({
               hand: () => toViewport(CAST.hand.x, CAST.hand.y),
               chest: () => toViewport(CAST.idleAt.x + IDLE.w / 2, CAST.idleAt.y + IDLE.h * 0.3),
               setPose: (next) => {
                  pose = next;
                  draw();
               },
               setLight: (next) => {
                  light = next;
                  draw();
               },
               rest: () => {
                  held = false;
                  light = 1;
                  elapsed = 0;
                  pose = { clip: "idle", frame: 0 };
                  draw();
                  sync();
               },
            });
            sync();
         };
         const fonts = document.fonts;
         if (fonts?.load) fonts.load('400 1em "Young Serif"').then(start, start);
         else start();
      });

      const io =
         typeof IntersectionObserver === "function"
            ? new IntersectionObserver(([e]) => {
                 onScreen = e.isIntersecting;
                 sync();
              })
            : null;
      io?.observe(canvas);
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => sheets && measure()) : null;
      ro?.observe(section);
      const onResize = () => sheets && measure();
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", sync);
      return () => {
         dead = true;
         cancelAnimationFrame(raf);
         io?.disconnect();
         ro?.disconnect();
         window.removeEventListener("resize", onResize);
         document.removeEventListener("visibilitychange", sync);
         unregister?.();
         delete section.dataset.mascot;
         syncRef.current = () => {};
      };
   }, [sectionRef]);

   return <canvas ref={canvasRef} className="hero-mascot" aria-hidden="true" />;
};

export default HeroMascot;
