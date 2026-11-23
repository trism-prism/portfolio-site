/* The Lantern Hours intro, round 3 (style spec D-20, D-23): the name on a
   rainy night, with the lantern as the dot of its i. The mascot stands at
   its home on the hero, raises its left hand and casts a Prismblade, a
   floating crystal blade, at the lantern. The spark strikes it: the lantern
   jolts on its chain and its glass flashes through the spark's colours,
   then the flame catches. Its light warms the name, then spreads until the
   page is revealed. The mascot lowers its hand and stays. About 3 s.

   The name, its lantern and the mascot are the hero's own elements
   (HeroLockup, HeroMascot), raised above this canvas while it runs, so
   nothing moves at the hand-over. This canvas draws everything behind
   them: the night, the rain, the spark, and the light carving the night
   away.

   One full-viewport canvas on a 2x grid (INTRO_ART; D-19): every art pixel
   is 2 CSS px, drawn as whole device pixels and never smoothed. The pool's
   dithered edge widens with it (EDGE of its radius), so it reads as light
   falling off, not as a circular wipe.

   The timeline is a pure function (introAt), so it can be tested. */

import { IRON, type GlassFlash } from "@components/lantern/lanternArt";
import { frameAt } from "@components/mascot/spritePlayer";
import { CAST, IDLE } from "@components/layout/Header/mascotHome";
import type { LanternLook, LockupHandle } from "@utils/lockupBridge";
import type { MascotHandle, MascotPose } from "@utils/heroMascotBridge";

export const INTRO_ART = 2;

export const INTRO = {
   raiseFrom: 100, // the mascot raises its left hand (cast frames 0-5)
   sparkFrom: 480, // the Prismblade forms above the raised hand
   sparkLaunch: 600, // ...and flies, as the hand thrusts (cast frame 6)
   sparkTo: 1000, // ...and strikes the lantern
   // The lantern's answer: a white flash as it jolts up its chain, the
   // spark's three colours in turn as it swings back down, then the flame.
   strike: [
      [1000, 1040, "flash", -2],
      [1040, 1100, "cyan", -1],
      [1100, 1160, "violet", 0],
      [1160, 1220, "amber", 1],
   ] as [number, number, GlassFlash, number][],
   catchAt: 1220, // the lantern catches: a short flicker, then steady
   flicker: [
      [1220, 1280, true],
      [1280, 1330, false],
      [1330, 1390, true],
      [1390, 1440, false],
   ] as [number, number, boolean][],
   lowerFrom: 1440, // the lantern is steady: the mascot lowers its hand
   nameFrom: 1220, // the light reaches across the name
   nameTo: 1940,
   poolFrom: 1540, // the light spreads past the name
   poolTo: 2640, // ...and has reached every corner
   heroAt: 1770, // the rest of the hero arrives as the light reaches it
   settleFrom: 2540, // the warmth on the name settles to its resting ink
   settleTo: 2980,
   end: 3020,
} as const;

/** How long the mascot takes to cross from the night to lit, once the
    light's warm edge reaches it. */
export const MASCOT_LIGHT_MS = 100;

const NIGHT = "#0a0f1a";
const RAIN = "#2a3854";
const RAIN_WARM = "#5a4630";
const WARM_FAR = "#14120f";
const WARM_NEAR = "#2b2115";
const EDGE = 0.17; // the dithered edge's width, as a share of the pool's radius
const MIN_EDGE = 5; // art px
const RAIN_SPEED = [19, 30]; // art px per second (38–60 CSS px/s, spec §7)
const RAIN_AREA = 650; // one drop per this many art px²
const LINK = 2; // one chain link, in CSS px (the lockup's grid)
const NAME_INK_AT = 0.7; // HeroLockup's gradient is solid ink from here out to this share of its radius
const BURST_MS = 180;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const CAST_STEP = 1000 / CAST.fps;
const RAISE_FRAMES = 6; // cast frames 0-5 raise the hand; 6 thrusts; 7 holds

/** The mascot's pose at `ms`: idle, raising, raised, thrusting as the spark
    flies, holding until the lantern is steady, lowering, then idle again. */
export const mascotPoseAt = (ms: number): MascotPose => {
   if (ms < INTRO.raiseFrom) return { clip: "idle", frame: 0 };
   const up = Math.floor((ms - INTRO.raiseFrom) / CAST_STEP);
   if (up < RAISE_FRAMES && ms < INTRO.sparkLaunch) return { clip: "cast", frame: up };
   if (ms < INTRO.sparkLaunch) return { clip: "cast", frame: RAISE_FRAMES - 1 };
   if (ms < INTRO.sparkLaunch + 2 * CAST_STEP) return { clip: "cast", frame: 6 };
   if (ms < INTRO.lowerFrom) return { clip: "cast", frame: 7 };
   const down = Math.floor((ms - INTRO.lowerFrom) / CAST_STEP);
   if (down < RAISE_FRAMES) return { clip: "cast", frame: RAISE_FRAMES - 1 - down };
   return { clip: "idle", frame: frameAt(ms - INTRO.lowerFrom - RAISE_FRAMES * CAST_STEP, IDLE.fps, IDLE.frames) };
};

export interface IntroFrame {
   lantern: LanternLook;
   /** The Prismblade: forming at the hand (0 to 1), flying (0 to 1 along its path), bursting, or gone. */
   spark: { phase: "none" | "forming" | "flying" | "burst"; t: number };
   pose: MascotPose;
   /** How far the light has reached across the name, 0 to 1. */
   name: number;
   /** The warm core on the nearest letters, 0 to 1. */
   warmth: number;
   /** The pool's share of its full radius, 0 to 1. */
   pool: number;
   done: boolean;
}

/** The intro at `ms` after it starts. */
export const introAt = (ms: number): IntroFrame => {
   let lit = ms >= INTRO.catchAt;
   for (const [a, b, on] of INTRO.flicker) if (ms >= a && ms < b) lit = on;
   let lantern: LanternLook = { state: lit ? "lit" : "off" };
   for (const [a, b, glass, dy] of INTRO.strike) if (ms >= a && ms < b) lantern = { state: "off", glass, dy };
   let spark: IntroFrame["spark"] = { phase: "none", t: 0 };
   if (ms >= INTRO.sparkFrom && ms < INTRO.sparkLaunch)
      spark = { phase: "forming", t: (ms - INTRO.sparkFrom) / (INTRO.sparkLaunch - INTRO.sparkFrom) };
   else if (ms >= INTRO.sparkLaunch && ms < INTRO.sparkTo)
      spark = { phase: "flying", t: easeInOut((ms - INTRO.sparkLaunch) / (INTRO.sparkTo - INTRO.sparkLaunch)) };
   else if (ms >= INTRO.sparkTo && ms < INTRO.sparkTo + BURST_MS) spark = { phase: "burst", t: (ms - INTRO.sparkTo) / BURST_MS };
   const settle = clamp((ms - INTRO.settleFrom) / (INTRO.settleTo - INTRO.settleFrom));
   return {
      lantern,
      spark,
      pose: mascotPoseAt(ms),
      name: lit ? easeOut(clamp((ms - INTRO.nameFrom) / (INTRO.nameTo - INTRO.nameFrom))) : 0,
      warmth: lit ? 1 - easeInOut(settle) : 0,
      pool: easeInOut(clamp((ms - INTRO.poolFrom) / (INTRO.poolTo - INTRO.poolFrom))),
      done: ms >= INTRO.end,
   };
};

/** The pool's full radius: every corner fully revealed. */
export const fullRadius = (aw: number, ah: number, ax: number, ay: number) =>
   Math.ceil(Math.max(Math.hypot(ax, ay), Math.hypot(aw - ax, ay), Math.hypot(ax, ah - ay), Math.hypot(aw - ax, ah - ay))) + 2;

/** The dithered edge's width at pool radius `r`. */
export const edgeFor = (r: number) => Math.max(MIN_EDGE, r * EDGE);

/** The spark's path from the hand to the glass: a rising arc that bows up
    and away from the straight line, so it reads as thrown. Art px. */
export const sparkPath = (p0: { x: number; y: number }, p2: { x: number; y: number }) => {
   const dx = p2.x - p0.x;
   const dy = p2.y - p0.y;
   const len = Math.hypot(dx, dy) || 1;
   // The normal on the upper side of the line.
   let nx = dy / len;
   let ny = -dx / len;
   if (ny > 0) {
      nx = -nx;
      ny = -ny;
   }
   const bow = Math.min(40, len * 0.22);
   const p1 = { x: (p0.x + p2.x) / 2 + nx * bow, y: (p0.y + p2.y) / 2 + ny * bow };
   return (u: number) => ({
      x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
      y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
   });
};

/** The Prismblade: a floating crystal blade, point up, amber tip, violet
    middle, cyan base and a pale energy line, like the sword (canon); drawn
    in code. Centre column 3. */
const SPARK_MAP = [
   "...w...",
   "..aWa..",
   "..aWa..",
   ".aaWaa.",
   ".vaWav.",
   ".vvWvv.",
   ".vvVvv.",
   ".cvVvc.",
   ".ccVcc.",
   "..cVc..",
   "..cWc..",
   "...c...",
   "...C...",
];
const SPARK_COL: Record<string, string> = {
   w: "#f1f8fb",
   W: "#f1f8fb",
   a: "#fcb28e",
   v: "#ac67f4",
   V: "#d1befb",
   c: "#04c6f3",
   C: "#008ac4",
};
const WISP_COL = ["#04c6f3", "#ac67f4", "#fcb28e"];

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** A 4 x 4 pattern, opaque where the Bayer threshold is under `t`. */
const ditherPattern = (ctx: CanvasRenderingContext2D, t: number) => {
   const c = document.createElement("canvas");
   c.width = 4;
   c.height = 4;
   const x = c.getContext("2d");
   if (!x) return null;
   x.fillStyle = "#000";
   for (let i = 0; i < 16; i++) if ((B4[i] + 0.5) / 16 < t) x.fillRect(i % 4, Math.floor(i / 4), 1, 1);
   return ctx.createPattern(c, "repeat");
};

export interface LanternIntro {
   destroy(): void;
}

export const createLanternIntro = (
   canvas: HTMLCanvasElement,
   {
      lockup,
      mascot,
      onRevealHero,
      onEnd,
   }: { lockup: LockupHandle; mascot: MascotHandle; onRevealHero: () => void; onEnd: () => void },
): LanternIntro | null => {
   const ctx = canvas.getContext("2d");
   if (!ctx) return null;
   let aw = 0;
   let ah = 0;
   let scale = 1;
   let drops: { x: number; y0: number; v: number }[] = [];
   let patterns: (CanvasPattern | null)[] = [];
   let mascotLitAt = -1;

   const size = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      aw = Math.ceil(w / INTRO_ART);
      ah = Math.ceil(h / INTRO_ART);
      // whole device pixels per art pixel
      scale = Math.max(1, Math.round(INTRO_ART * (window.devicePixelRatio || 1)));
      canvas.width = aw * scale;
      canvas.height = ah * scale;
      canvas.style.width = `${aw * INTRO_ART}px`;
      canvas.style.height = `${ah * INTRO_ART}px`;
      patterns = [0.25, 0.5, 0.75].map((t) => ditherPattern(ctx, t));
      const count = Math.round((aw * ah) / RAIN_AREA);
      drops = Array.from({ length: count }, (_, i) => {
         const n = (k: number) => {
            const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
            return s - Math.floor(s);
         };
         return { x: Math.floor(n(1) * aw), y0: n(2) * ah, v: RAIN_SPEED[0] + n(3) * (RAIN_SPEED[1] - RAIN_SPEED[0]) };
      });
   };
   size();

   const disc = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      ctx.fill();
   };
   const px = (x: number, y: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
   };

   /** The Prismblade, centred on (x, y) in art px; `form` dissolves it in. */
   const drawSpark = (x: number, y: number, form = 1) => {
      const left = Math.round(x) - 3;
      const top = Math.round(y) - 6;
      SPARK_MAP.forEach((row, ry) => {
         for (let rx = 0; rx < row.length; rx++) {
            const ch = row[rx];
            if (ch === "." || bayer(left + rx, top + ry) >= form) continue;
            px(left + rx, top + ry, SPARK_COL[ch]);
         }
      });
   };

   /** A sparse geometric wisp: a hollow four-pixel diamond, or one pixel when small. */
   const wisp = (x: number, y: number, c: string, big: boolean, fade: number) => {
      const pts = big ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0]];
      for (const [dx, dy] of pts) {
         const X = Math.round(x) + dx;
         const Y = Math.round(y) + dy;
         if (bayer(X, Y) >= fade) px(X, Y, c);
      }
   };

   const draw = (ms: number) => {
      const f = introAt(ms);
      const g = lockup.glass();
      const box = lockup.box();
      const a = { x: g.x / INTRO_ART, y: g.y / INTRO_ART };

      // The lockup and the mascot above this canvas.
      lockup.setLantern(f.lantern);
      mascot.setPose(f.pose);
      const reach = Math.max(
         ...[
            [box.left, box.top],
            [box.right, box.top],
            [box.left, box.bottom],
            [box.right, box.bottom],
         ].map(([x, y]) => Math.hypot(x - g.x, y - g.y)),
      );
      lockup.setLight({ radius: (f.name * reach * 1.08) / NAME_INK_AT, warmth: f.warmth * 0.85 });

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, aw, ah);
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, aw, ah);

      const r = f.pool * fullRadius(aw, ah, a.x, a.y);
      const e = edgeFor(r);
      if (f.pool > 0) {
         // The night near the light is warmed by it...
         ctx.fillStyle = WARM_FAR;
         disc(a.x, a.y, r + e * 2.4);
         ctx.fillStyle = WARM_NEAR;
         disc(a.x, a.y, r + e * 1.1);
         // ...and the light itself carves it away: three dithered steps, then clear.
         ctx.globalCompositeOperation = "destination-out";
         [patterns[0], patterns[1], patterns[2]].forEach((p, i) => {
            if (!p) return;
            ctx.fillStyle = p;
            disc(a.x, a.y, r + e * (3 - i) * 0.5);
         });
         ctx.fillStyle = "#000";
         disc(a.x, a.y, r);
      }
      // Rain, only where the night is left, warm where the light catches it.
      ctx.globalCompositeOperation = "source-atop";
      const t = ms / 1000;
      const warmTo = f.pool > 0 ? r + e * 2.4 : f.lantern.state === "lit" ? 26 : 0;
      for (const d of drops) {
         const y = Math.floor((d.y0 + d.v * t) % (ah + 6)) - 3;
         ctx.fillStyle = Math.hypot(d.x - a.x, y + 2 - a.y) < warmTo ? RAIN_WARM : RAIN;
         ctx.fillRect(d.x, y, 1, 4);
      }
      // The chain above the lockup's own stretch (which hangs from the nav
      // bar), up to the top of the screen; the light carves it away with the
      // night as it reveals the bar. Drawn in CSS px on the lockup's column.
      const ch = lockup.chain();
      const dpr = scale / INTRO_ART;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let y = 0; y < ch.top; y += LINK) {
         ctx.fillStyle = Math.round(y / LINK) % 2 ? IRON.mid : IRON.dark;
         ctx.fillRect(ch.x, y, ch.width, Math.min(LINK, ch.top - y));
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      // The mascot stays in the night until the light's warm edge reaches
      // its upper body, then crosses to lit and stays lit.
      const chest = mascot.chest();
      const c = { x: chest.x / INTRO_ART, y: chest.y / INTRO_ART };
      if (ms < mascotLitAt) mascotLitAt = -1; // a review seek back in time
      if (mascotLitAt < 0 && f.pool > 0 && r + e * 2.4 >= Math.hypot(c.x - a.x, c.y - a.y)) mascotLitAt = ms;
      mascot.setLight(mascotLitAt < 0 ? 0 : clamp((ms - mascotLitAt) / MASCOT_LIGHT_MS));

      // The Prismblade: forms above the raised hand, flies on its arc, and
      // bursts on the glass.
      const hand = mascot.hand();
      const p0 = { x: hand.x / INTRO_ART, y: hand.y / INTRO_ART - 8 };
      const p2 = { x: a.x, y: a.y };
      const path = sparkPath(p0, p2);
      if (f.spark.phase === "forming") drawSpark(p0.x, p0.y, f.spark.t);
      else if (f.spark.phase === "flying") {
         for (let k = 10; k >= 1; k--) {
            const back = introAt(ms - k * 26).spark;
            if (back.phase !== "flying") continue;
            const q = path(back.t);
            wisp(q.x + (k % 2 ? 3 : -3), q.y + 6, WISP_COL[k % 3], k % 3 !== 1, k / 11);
         }
         const q = path(f.spark.t);
         drawSpark(q.x, q.y);
      } else if (f.spark.phase === "burst") {
         const s = 5 + f.spark.t * 16;
         [[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7], [0, -1.2], [0, 1.1]].forEach(([dx, dy], i) =>
            wisp(p2.x + dx * s, p2.y + dy * s, WISP_COL[i % 3], true, f.spark.t),
         );
      }
      return f;
   };

   let raf = 0;
   let start = -1;
   let revealed = false;
   let last = 0;
   const tick = (now: number) => {
      if (start < 0) start = now;
      const ms = now - start;
      last = ms;
      const f = draw(ms);
      if (!revealed && ms >= INTRO.heroAt) {
         revealed = true;
         onRevealHero();
      }
      if (f.done) {
         raf = 0;
         onEnd();
         return;
      }
      raf = requestAnimationFrame(tick);
   };
   draw(0);
   raf = requestAnimationFrame(tick);
   window.addEventListener("resize", size);
   // Dev only, for headless review captures: the intro's own clock, and a
   // seek that stops the clock and draws the frame at `ms` exactly.
   type ReviewHooks = Window & { __introClock?: () => number; __introSeek?: (ms: number) => void };
   if (import.meta.env.DEV) {
      (window as ReviewHooks).__introClock = () => last;
      (window as ReviewHooks).__introSeek = (ms: number) => {
         cancelAnimationFrame(raf);
         raf = 0;
         last = ms;
         draw(ms);
         if (!revealed && ms >= INTRO.heroAt) {
            revealed = true;
            onRevealHero();
         }
      };
   }

   return {
      destroy: () => {
         cancelAnimationFrame(raf);
         raf = 0;
         window.removeEventListener("resize", size);
         if (import.meta.env.DEV) {
            delete (window as ReviewHooks).__introClock;
            delete (window as ReviewHooks).__introSeek;
         }
      },
   };
};
