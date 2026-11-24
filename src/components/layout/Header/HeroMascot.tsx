import { useEffect, useRef, type RefObject } from "react";
import idleSrc from "@assets/mascot/idle.png";
import castSrc from "@assets/mascot/cast.png";
import waveSrc from "@assets/mascot/wave.png";
import seatSrc from "@assets/mascot/seat.png";
import seatWaveSrc from "@assets/mascot/seatwave.png";
import useMotionPreference from "@hooks/useMotionPreference";
import { frameAt } from "@components/mascot/spritePlayer";
import {
   isMascotHeld,
   registerMascot,
   type MascotPose,
} from "@utils/heroMascotBridge";
import {
   CAST,
   IDLE,
   SEAT,
   SEATWAVE,
   WAVE,
   onSprite,
   seatWaveAt,
   seatShadow,
   dissolveAt,
   hash2,
   mascotHome,
   mascotLedge,
   nightCopy,
   routineAt,
   routineEnd,
   type MascotHome,
   type RoutineFrame,
} from "./mascotHome";

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** Room around the cast frame for the spell's particles, in art px. */
const PAD = { l: 16, r: 16, t: 44, b: 8 };
const STAGE_W = CAST.frameWidth + PAD.l + PAD.r;
const STAGE_H = CAST.frameHeight + PAD.t + PAD.b;
/** The spell's colours: the Prismblade's (canon). */
const PRISM = [
   [0x04, 0xc6, 0xf3],
   [0xac, 0x67, 0xf4],
   [0xfc, 0xb2, 0x8e],
   [0xf1, 0xf8, 0xfb],
];
/** The contact shadow's ink, on the cream letter: the night's own ink. */
const SHADOW_INK = [0x1b, 0x20, 0x30];
/** How long one particle lives, as a share of the dissolve. */
const MOTE_LIFE = 0.5;

type Clip = "idle" | "cast" | "wave" | "seat" | "seatwave";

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
   ox: number; // where this sheet's frame sits inside the cast frame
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

/** The top of the T's crossbar: the first letter of the name, measured by
    its ink, in CSS px from the section's top left. */
const measureBar = (lines: HTMLElement, sr: DOMRect) => {
   const walker = document.createTreeWalker(lines, NodeFilter.SHOW_TEXT);
   let node = walker.nextNode();
   while (node && !node.textContent?.trim()) node = walker.nextNode();
   const lr = lines.getBoundingClientRect();
   const fallback = {
      left: lr.left - sr.left,
      right: lr.left - sr.left + lr.height * 0.4,
      top: lr.top - sr.top,
   };
   if (!node?.textContent || !node.parentElement) return fallback;
   const i = node.textContent.search(/\S/);
   const range = document.createRange();
   range.setStart(node, i);
   range.setEnd(node, i + 1);
   const r = range.getBoundingClientRect();
   const cs = getComputedStyle(node.parentElement);
   const g = document.createElement("canvas").getContext("2d");
   if (!g || !r.width) return fallback;
   g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
   const m = g.measureText(node.textContent[i]);
   const base = r.top + m.fontBoundingBoxAscent;
   return {
      left: r.left - m.actualBoundingBoxLeft - sr.left,
      right: r.left + m.actualBoundingBoxRight - sr.left,
      top: base - m.actualBoundingBoxAscent - sr.top,
   };
};

/**
 * The mascot on the hero (intro rounds 3 and 4). During the intro it casts
 * the spark from the ground; then it waves, vanishes in a fleeting aura of
 * prismatic particles and reappears sitting on the T of the name, where it
 * rests. Without the intro it is simply sitting there. It holds still off
 * screen, in hidden tabs and in Reduced (M-2, M-3). Decorative, so hidden
 * from assistive technology.
 *
 * One canvas: the cast frame (every clip shares it) plus room for the
 * spell's particles, on the 2x grid (1x on phones), moved between its two
 * places.
 */
const HeroMascot = ({
   sectionRef,
}: {
   sectionRef: RefObject<HTMLElement | null>;
}) => {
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
      stage.width = STAGE_W;
      stage.height = STAGE_H;
      const sg = stage.getContext("2d");
      if (!sg) return;
      const img = sg.createImageData(STAGE_W, STAGE_H);
      const seen = new Uint8Array(STAGE_W * STAGE_H);

      let dead = false;
      let unregister: (() => void) | null = null;
      let sheets: Record<Clip, Sheet> | null = null;
      let home: MascotHome | null = null;
      let ground = { x: 0, y: 0 }; // the cast frame's top left on the ground
      let ledge = { x: 0, y: 0 }; // ...and on the ledge
      let shadow: [number, number, number][] = []; // the seat's contact shadow on the bar
      let art = 2;
      const held0 = isMascotHeld();
      let held = held0;
      // Without the intro it starts on the ledge; with it, on the ground in the night.
      let place: RoutineFrame["place"] = held0 ? "ground" : "ledge";
      let pose: { clip: Clip; frame: number } = held0
         ? { clip: "idle", frame: 0 }
         : { clip: "seat", frame: 0 };
      let fx: RoutineFrame["fx"] = { kind: "none", t: 0 };
      let light = held0 ? 0 : 1;
      let routine = -1; // ms into the routine, or -1 before it starts
      let greet = -1; // ms into the seated wave the pointer started, or -1
      let over = false; // the pointer is on the mascot
      let onScreen = true;
      let raf = 0;
      let elapsed = 0;
      let last = 0;
      let shown = "";

      const put = (X: number, Y: number, c: ArrayLike<number>, a = 255) => {
         if (X < 0 || Y < 0 || X >= STAGE_W || Y >= STAGE_H) return;
         const di = (Y * STAGE_W + X) * 4;
         img.data[di] = c[0];
         img.data[di + 1] = c[1];
         img.data[di + 2] = c[2];
         img.data[di + 3] = a;
      };

      const draw = () => {
         if (!sheets) return;
         const key = `${place}:${pose.clip}:${pose.frame}:${light}:${fx.kind}:${fx.t.toFixed(3)}:${canvas.width}`;
         if (key === shown) return;
         shown = key;
         const s = sheets[pose.clip];
         const d = img.data;
         d.fill(0);
         seen.fill(0);
         const f = Math.min(pose.frame, Math.floor(s.w / s.fw) - 1);
         const lightNow = place === "ledge" ? 1 : light;
         const motes: [number, number, number, number][] = []; // x, y, colour, fade
         // On the ledge, a contact shadow on the bar first; the sprite covers its top row.
         if (place === "ledge" && fx.kind !== "vanish") {
            const k = fx.kind === "appear" ? fx.t : 1;
            for (const [x, y, dens] of shadow) {
               const X = x + PAD.l;
               const Y = y + PAD.t;
               if (bayer(X, Y) < dens * k) put(X, Y, SHADOW_INK);
            }
         }
         for (let y = 0; y < s.fh; y++) {
            for (let x = 0; x < s.fw; x++) {
               const si = (y * s.w + f * s.fw + x) * 4;
               if (!s.lit[si + 3]) continue;
               const X = x + s.ox + PAD.l;
               const Y = y + s.oy + PAD.t;
               if (fx.kind !== "none") {
                  const th = dissolveAt(
                     X,
                     Y,
                     (y + s.oy) / CAST.frameHeight,
                     fx.kind,
                  );
                  const gone = fx.kind === "vanish" ? th <= fx.t : th > fx.t;
                  // one pixel in five leaves (or arrives) as a particle
                  if (hash2(X * 3 + 1, Y * 5 + 2) < 0.2) {
                     const age =
                        fx.kind === "vanish"
                           ? (fx.t - th) / MOTE_LIFE
                           : (th - fx.t) / MOTE_LIFE;
                     if (age > 0 && age < 1) {
                        const drift =
                           (hash2(X, Y + 9) - 0.5) *
                           (fx.kind === "vanish" ? 12 : 18);
                        const rise =
                           fx.kind === "vanish"
                              ? 16 + hash2(X + 4, Y) * 26
                              : 10 + hash2(X + 4, Y) * 20;
                        motes.push([
                           X + drift * age,
                           Y - rise * age,
                           (X + Y) & 3,
                           age,
                        ]);
                     }
                  }
                  if (gone) continue;
               }
               const src = bayer(X, Y) < lightNow ? s.lit : s.dim;
               const di = (Y * STAGE_W + X) * 4;
               d[di] = src[si];
               d[di + 1] = src[si + 1];
               d[di + 2] = src[si + 2];
               d[di + 3] = src[si + 3];
               seen[Y * STAGE_W + X] = 1;
            }
         }
         // The aura: a dithered prismatic outline as the spell takes it, and
         // as it settles on the ledge.
         const aura =
            fx.kind === "vanish"
               ? Math.max(0, 1 - fx.t / 0.4) * 0.75
               : fx.kind === "appear"
                 ? Math.max(0, Math.sin(Math.PI * fx.t)) * 0.6
                 : 0;
         if (aura > 0) {
            for (let Y = 1; Y < STAGE_H - 1; Y++)
               for (let X = 1; X < STAGE_W - 1; X++) {
                  const i = Y * STAGE_W + X;
                  if (
                     seen[i] ||
                     !(
                        seen[i - 1] ||
                        seen[i + 1] ||
                        seen[i - STAGE_W] ||
                        seen[i + STAGE_W]
                     )
                  )
                     continue;
                  if (bayer(X, Y) < aura)
                     put(X, Y, PRISM[((X >> 1) + (Y >> 1)) & 3]);
               }
         }
         for (const [mx, my, c, age] of motes) {
            const X = Math.round(mx);
            const Y = Math.round(my);
            if (bayer(X, Y) < 1 - age * 0.85) put(X, Y, PRISM[c]);
         }
         sg.putImageData(img, 0, 0);
         ctx.imageSmoothingEnabled = false;
         ctx.clearRect(0, 0, canvas.width, canvas.height);
         ctx.drawImage(stage, 0, 0, canvas.width, canvas.height);
      };

      const position = () => {
         const o = place === "ground" ? ground : ledge;
         Object.assign(canvas.style, {
            left: `${o.x - PAD.l * art}px`,
            top: `${o.y - PAD.t * art}px`,
            width: `${STAGE_W * art}px`,
            height: `${STAGE_H * art}px`,
         });
      };

      const apply = (r: RoutineFrame) => {
         if (r.place !== place) {
            place = r.place;
            position();
         }
         pose = { clip: r.clip, frame: r.frame };
         fx = r.fx;
         draw();
      };

      const tick = (now: number) => {
         raf = requestAnimationFrame(tick);
         const dt = now - last;
         last = now;
         if (routine >= 0 && routine < routineEnd) {
            routine += dt;
            apply(routineAt(routine));
            if (routine >= routineEnd) {
               elapsed = 0;
               sync();
            }
            return;
         }
         elapsed += dt;
         if (greet >= 0) {
            greet += dt;
            const w = seatWaveAt(greet);
            if (w !== null) {
               pose = { clip: "seatwave", frame: w };
               fx = { kind: "none", t: 0 };
               draw();
               return;
            }
            greet = -1;
            elapsed = 0;
            sync();
         }
         if (place === "ledge")
            pose = {
               clip: "seat",
               frame: frameAt(elapsed, SEAT.fps, SEAT.frames),
            };
         else
            pose = {
               clip: "idle",
               frame: frameAt(elapsed, IDLE.fps, IDLE.frames),
            };
         fx = { kind: "none", t: 0 };
         draw();
      };
      // The routine always plays through; the rest loop only on screen, in a
      // visible tab and in Full motion.
      const sync = () => {
         const inRoutine = routine >= 0 && routine < routineEnd;
         const play =
            !dead &&
            !!sheets &&
            (inRoutine ||
               greet >= 0 ||
               (!held && onScreen && !document.hidden && !reducedRef.current));
         if (!play) {
            cancelAnimationFrame(raf);
            raf = 0;
            if (!held && !inRoutine && reducedRef.current) {
               pose =
                  place === "ledge"
                     ? { clip: "seat", frame: 0 }
                     : { clip: "idle", frame: 0 };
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
         const box = {
            left: lr.left - sr.left,
            top: lr.top - sr.top,
            bottom: lr.bottom - sr.top,
            width: lr.width,
         };
         const fs = parseFloat(getComputedStyle(lockup).fontSize);
         const dpr = window.devicePixelRatio || 1;
         // The hero's other blocks, so the ground spot keeps clear of them.
         const avoid = Array.from(
            lockup.closest(".hero-content")?.children ?? [],
         )
            .filter((el) => !el.contains(lockup))
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.width && r.height)
            .map((r) => ({
               left: r.left - sr.left,
               top: r.top - sr.top,
               bottom: r.bottom - sr.top,
            }));
         home = mascotHome(
            window.innerWidth,
            window.innerHeight,
            box,
            fs,
            dpr,
            avoid,
         );
         art = home.art;
         section.dataset.mascot = home.mode;
         ground = {
            x: home.x - CAST.idleAt.x * art,
            y: home.y - CAST.idleAt.y * art,
         };
         const bar = measureBar(lines, sr);
         ledge = mascotLedge(bar, art, dpr);
         shadow = seatShadow(
            (bar.left - ledge.x) / art,
            (bar.right - ledge.x) / art,
         );
         const b = Math.max(1, Math.round(art * dpr));
         if (canvas.width !== STAGE_W * b) {
            canvas.width = STAGE_W * b;
            canvas.height = STAGE_H * b;
         }
         position();
         shown = "";
         draw();
      };

      const toViewport = (x: number, y: number) => {
         const cr = canvas.getBoundingClientRect();
         return {
            x: cr.left + (x + PAD.l) * art,
            y: cr.top + (y + PAD.t) * art,
         };
      };

      const srcs = [idleSrc, castSrc, waveSrc, seatSrc, seatWaveSrc];
      void Promise.all(srcs.map(loadImage)).then((imgs) => {
         if (dead || imgs.some((i) => !i)) return;
         const [idleImg, castImg, waveImg, seatImg, seatWaveImg] =
            imgs as HTMLImageElement[];
         const px = imgs.map((i) => pixels(i as HTMLImageElement));
         if (px.some((p) => !p)) return;
         const [il, cl, wl, sl, swl] = px as Uint8ClampedArray[];
         const ix = CAST.idleAt.x;
         const iy = CAST.idleAt.y;
         const onFrame = (
            lit: Uint8ClampedArray,
            im: HTMLImageElement,
            fw: number,
            fh: number,
         ): Sheet => ({
            lit,
            dim: nightCopy(lit, im.width, fw, ix, iy),
            w: im.width,
            fw,
            fh,
            ox: 0,
            oy: 0,
         });
         sheets = {
            idle: {
               lit: il,
               dim: nightCopy(il, idleImg.width, IDLE.w, 0, 0),
               w: idleImg.width,
               fw: IDLE.w,
               fh: IDLE.h,
               ox: ix,
               oy: iy,
            },
            cast: onFrame(cl, castImg, CAST.frameWidth, CAST.frameHeight),
            wave: onFrame(wl, waveImg, WAVE.frameWidth, WAVE.frameHeight),
            seat: onFrame(sl, seatImg, SEAT.frameWidth, SEAT.frameHeight),
            seatwave: onFrame(
               swl,
               seatWaveImg,
               SEATWAVE.frameWidth,
               SEATWAVE.frameHeight,
            ),
         };
         // The name's face must be in for the lockup's box and its T to be final.
         const start = () => {
            if (dead) return;
            measure();
            canvas.dataset.ready = "";
            unregister = registerMascot({
               hand: () => toViewport(CAST.hand.x, CAST.hand.y),
               chest: () =>
                  toViewport(
                     CAST.idleAt.x + IDLE.w / 2,
                     CAST.idleAt.y + IDLE.h * 0.3,
                  ),
               narrow: () => home?.mode === "under",
               setPose: (next: MascotPose) => {
                  if (routine >= 0) return;
                  pose = next;
                  draw();
               },
               setLight: (next) => {
                  light = next;
                  draw();
               },
               depart: () => {
                  if (routine >= 0) return;
                  routine = 0;
                  apply(routineAt(0));
                  sync();
               },
               rest: () => {
                  held = false;
                  light = 1;
                  // The intro ended before it sent the mascot off: straight to the ledge.
                  if (routine < 0) {
                     routine = routineEnd;
                     elapsed = 0;
                     apply({
                        place: "ledge",
                        clip: "seat",
                        frame: 0,
                        fx: { kind: "none", t: 0 },
                     });
                  }
                  sync();
               },
            });
            sync();
         };
         const fonts = document.fonts;
         if (fonts?.load)
            fonts.load('400 1em "Young Serif"').then(start, start);
         else start();
      });

      // The pointer on the mascot (round 5): it waves back, once per arrival.
      // Hit-tested against its own pixels, since the canvas never takes the
      // pointer (the name and links under it stay clickable). Only at rest
      // on the ledge, and never in Reduced.
      const hit = (cx: number, cy: number) => {
         if (!sheets || place !== "ledge" || pose.clip === "wave") return false;
         const cr = canvas.getBoundingClientRect();
         const x = (cx - cr.left) / art - PAD.l;
         const y = (cy - cr.top) / art - PAD.t;
         const s = sheets.seat;
         return onSprite(s.lit, s.w, s.fw, s.fh, 0, x, y);
      };
      const greetNow = () => {
         if (dead || held || reducedRef.current || greet >= 0) return;
         if (routine >= 0 && routine < routineEnd) return;
         greet = 0;
         sync();
      };
      const onMove = (e: PointerEvent) => {
         if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
         const now = hit(e.clientX, e.clientY);
         if (now && !over) greetNow();
         over = now;
      };
      const onDown = (e: PointerEvent) => {
         if (e.pointerType === "touch" && hit(e.clientX, e.clientY)) greetNow();
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });

      const io =
         typeof IntersectionObserver === "function"
            ? new IntersectionObserver(([e]) => {
                 onScreen = e.isIntersecting;
                 sync();
              })
            : null;
      io?.observe(canvas);
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(() => sheets && measure())
            : null;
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
         window.removeEventListener("pointermove", onMove);
         window.removeEventListener("pointerdown", onDown);
         document.removeEventListener("visibilitychange", sync);
         unregister?.();
         delete section.dataset.mascot;
         syncRef.current = () => {};
      };
   }, [sectionRef]);

   return <canvas ref={canvasRef} className="hero-mascot" aria-hidden="true" />;
};

export default HeroMascot;
