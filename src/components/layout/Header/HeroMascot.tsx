import { useEffect, useRef, type RefObject } from "react";
import idleSrc from "@assets/mascot/idle.png";
import castSrc from "@assets/mascot/cast.png";
import waveSrc from "@assets/mascot/wave.png";
import seatSrc from "@assets/mascot/seat.png";
import seatWaveSrc from "@assets/mascot/seatwave.png";
import useMotionPreference from "@hooks/useMotionPreference";
import { loadImage, pixels } from "@components/mascot/pixels";
import { frameAt } from "@components/mascot/spritePlayer";
import { paintHeroLedge } from "@components/world/bridge";
import { towerFace } from "@components/world/paintWorld";
import {
   bayer,
   drawSpelled,
   PAD,
   putPixel,
   type SpellFx,
} from "@components/mascot/spell";
import {
   isMascotHeld,
   registerMascot,
   type MascotPose,
} from "@utils/heroMascotBridge";
import {
   getShownPlace,
   registerPlace,
   useShownPlace,
   watchMascotTravel,
} from "@utils/mascotState";
import {
   CAST,
   IDLE,
   SEAT,
   SEATWAVE,
   SEAT_WAVE_ORDER,
   WAVE,
   onSprite,
   seatWaveAt,
   seatShadow,
   mascotHome,
   mascotLedge,
   nightCopy,
   routineAt,
   routineEnd,
   ROUTINE,
   type MascotHome,
   type RoutineFrame,
} from "./mascotHome";

// The stage holds the largest clip: the clinging home clips (cast, wave)
// and the seated ones on the T have their own frame boxes (round 3).
const CLIPS = [CAST, WAVE, SEAT, SEATWAVE];
const STAGE_W = Math.max(...CLIPS.map((c) => c.frameWidth)) + PAD.l + PAD.r;
const STAGE_H = Math.max(...CLIPS.map((c) => c.frameHeight)) + PAD.t + PAD.b;
/** The contact shadow's ink, on the cream letter: the night's own ink. */
const SHADOW_INK = [0x1b, 0x20, 0x30];

type Clip = "idle" | "cast" | "wave" | "seat" | "seatwave";

interface Sheet {
   lit: Uint8ClampedArray;
   dim: Uint8ClampedArray;
   w: number; // the whole sheet's width
   fw: number;
   fh: number;
   ox: number; // where this sheet's frame sits inside the cast frame
   oy: number;
}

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
 * The mascot on the hero (intro rounds 3 and 4), its home until the scroll
 * takes it elsewhere (rounds 82 to 88). During the intro it casts
 * the spark from the ground; then it waves, vanishes in a fleeting aura of
 * prismatic particles and reappears sitting on the T of the name, where it
 * rests. Without the intro it is simply sitting there. It holds still off
 * screen, in hidden tabs and in Reduced (M-2, M-3). Decorative, so hidden
 * from assistive technology.
 *
 * One canvas: the cast frame (every clip shares it) plus room for the
 * spell's particles, sized by mascotArt, moved between its two places.
 */
const HeroMascot = ({
   sectionRef,
}: {
   sectionRef: RefObject<HTMLElement | null>;
}) => {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const ledgeRef = useRef<HTMLDivElement>(null);
   const { reducedMotion } = useMotionPreference();
   const reducedRef = useRef(reducedMotion);
   const syncRef = useRef<() => void>(() => {});

   useEffect(() => {
      reducedRef.current = reducedMotion;
      syncRef.current();
   }, [reducedMotion]);

   // This mascot is the one that travels: the page's scroll decides where it
   // is, and here it leaves the T or comes back to it.
   useEffect(() => watchMascotTravel(reducedMotion), [reducedMotion]);
   const here = useShownPlace() === "hero";
   const hereRef = useRef<(here: boolean) => void>(() => {});
   useEffect(() => hereRef.current(here), [here]);

   useEffect(() => {
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      if (!canvas || !section) return;
      // The stone ledge Facet stands on at its home (world/bridge.ts): from
      // the left tower's face (the page's edge on phones) out under its
      // feet. It stays when Facet leaves for the T.
      const ledgeEl = ledgeRef.current;
      let ledgeKey = "";
      const placeLedge = (at: MascotHome) => {
         if (!ledgeEl) return;
         const feet = Math.round(at.y + IDLE.feet * at.art) + 1;
         const wall =
            at.mode === "beside"
               ? Math.max(0, towerFace(window.innerWidth, feet) - 6)
               : 0;
         const right = Math.round(
            at.x + (CAST.idleAt.x + IDLE.w + 10) * at.art,
         );
         const w = Math.max(40, right - wall);
         const key = `${wall}:${w}:${feet}`;
         if (key === ledgeKey) return;
         ledgeKey = key;
         const art = paintHeroLedge(w);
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
         ledgeEl.style.left = `${wall}px`;
         ledgeEl.style.top = `${feet}px`;
         ledgeEl.style.width = `${art.w}px`;
         ledgeEl.style.height = `${art.h}px`;
         ledgeEl.style.backgroundImage = `url(${stage.toDataURL("image/png")})`;
      };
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
      let unplace: (() => void) | null = null;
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
      let fx: SpellFx = { kind: "none", t: 0 };
      // Away: the travelling mascot is at another place (rounds 82 to 88).
      let away = false;
      let travel = -1; // ms into its vanish or appear here, or -1
      let light = held0 ? 0 : 1;
      let routine = -1; // ms into the routine, or -1 before it starts
      let greet = -1; // ms into the seated wave the pointer started, or -1
      let over = false; // the pointer is on the mascot
      let onScreen = true;
      let raf = 0;
      let elapsed = 0;
      let last = 0;
      let shown = "";

      const draw = () => {
         if (!sheets) return;
         const key = `${away}:${place}:${pose.clip}:${pose.frame}:${light}:${fx.kind}:${fx.t.toFixed(3)}:${canvas.width}`;
         if (key === shown) return;
         shown = key;
         const s = sheets[pose.clip];
         img.data.fill(0);
         seen.fill(0);
         if (!away) {
            const f = Math.min(pose.frame, Math.floor(s.w / s.fw) - 1);
            const lightNow = place === "ledge" ? 1 : light;
            const out = { data: img.data, w: STAGE_W, h: STAGE_H };
            // On the ledge, a contact shadow on the bar first; the sprite
            // covers its top row.
            if (place === "ledge" && fx.kind !== "vanish") {
               const k = fx.kind === "appear" ? fx.t : 1;
               for (const [x, y, dens] of shadow) {
                  const X = x + PAD.l;
                  const Y = y + PAD.t;
                  if (bayer(X, Y) < dens * k) putPixel(out, X, Y, SHADOW_INK);
               }
            }
            drawSpelled(
               out,
               seen,
               {
                  w: s.fw,
                  h: s.fh,
                  x: s.ox + PAD.l,
                  y: s.oy + PAD.t,
                  sweep: CAST.frameHeight,
                  sweepAt: s.oy,
                  index: (x, y) => (y * s.w + f * s.fw + x) * 4,
                  alpha: s.lit,
                  pick: (X, Y) => (bayer(X, Y) < lightNow ? s.lit : s.dim),
               },
               fx,
            );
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
         if (travel >= 0) {
            travel += dt;
            stepTravel();
            return;
         }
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
            (travel >= 0 ||
               (!away &&
                  (inRoutine ||
                     greet >= 0 ||
                     (!held &&
                        onScreen &&
                        !document.hidden &&
                        !reducedRef.current))));
         if (!play) {
            cancelAnimationFrame(raf);
            raf = 0;
            if (!held && !away && !inRoutine && reducedRef.current) {
               // Reduced (answer 3): still, and the wave's raised hand swapped
               // in at once while the pointer is on it.
               pose =
                  place !== "ledge"
                     ? { clip: "idle", frame: 0 }
                     : over
                       ? {
                            clip: "seatwave",
                            frame: Math.max(...SEAT_WAVE_ORDER),
                         }
                       : { clip: "seat", frame: 0 };
               draw();
            }
            return;
         }
         if (raf) return;
         last = performance.now();
         raf = requestAnimationFrame(tick);
      };
      syncRef.current = sync;

      /** The ledge's seat at rest, where every journey leaves and returns. */
      const seated = () => {
         if (place !== "ledge") {
            place = "ledge";
            position();
         }
         pose = { clip: "seat", frame: 0 };
      };
      // One step of its vanish or appear here.
      const stepTravel = () => {
         const going = fx.kind === "vanish";
         const t = travel / (going ? ROUTINE.vanishMs : ROUTINE.appearMs);
         if (t < 1) {
            fx = { kind: fx.kind, t };
            draw();
            return;
         }
         travel = -1;
         fx = { kind: "none", t: 0 };
         away = going;
         elapsed = 0;
         draw();
         sync();
      };
      const onPage = () => {
         const r = canvas.getBoundingClientRect();
         return r.bottom > 0 && r.top < window.innerHeight;
      };
      // What another place waits on before the mascot moves there.
      const inView = () => !away && onPage();
      // Whether the mascot is here. The intro's own routine comes first; off
      // screen and in Reduced there is no spell to watch.
      let here = true;
      const setHere = (next: boolean) => {
         if (dead || !sheets || held || next === here) return;
         const watched = onPage();
         here = next;
         routine = routineEnd;
         greet = -1;
         light = 1;
         seated();
         if (!watched || reducedRef.current) {
            travel = -1;
            away = !next;
            fx = { kind: "none", t: 0 };
            elapsed = 0;
            draw();
         } else {
            away = false;
            travel = 0;
            fx = { kind: next ? "appear" : "vanish", t: 0 };
            draw();
         }
         sync();
      };
      hereRef.current = setHere;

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
         placeLedge(home);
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
                  setHere(getShownPlace() === "hero");
               },
            });
            unplace = registerPlace("hero", inView);
            sync();
            setHere(getShownPlace() === "hero");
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
         if (!sheets || away || travel >= 0) return false;
         if (place !== "ledge" || pose.clip === "wave") return false;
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
         const changed = now !== over;
         over = now;
         if (changed && reducedRef.current) sync();
      };
      const onDown = (e: PointerEvent) => {
         if (e.pointerType !== "touch") return;
         const now = hit(e.clientX, e.clientY);
         if (now) greetNow();
         if (reducedRef.current && now !== over) {
            over = now;
            sync();
         }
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
         unplace?.();
         hereRef.current = () => {};
         delete section.dataset.mascot;
         syncRef.current = () => {};
      };
   }, [sectionRef]);

   return (
      <>
         <div ref={ledgeRef} className="hero-ledge" aria-hidden="true" />
         <canvas ref={canvasRef} className="hero-mascot" aria-hidden="true" />
      </>
   );
};

export default HeroMascot;
