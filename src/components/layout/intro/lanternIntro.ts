/* The Lantern Hours intro (style spec D-17): rain on black, a lantern
   catches, and its light widens until the page is revealed. It's under
   2.5 s and skippable, and it melts into the real hero; there is no
   separate gate.

   One full-viewport canvas. The intro is a close-up, so it draws on a
   2x grid (INTRO_ART; spec D-19): every art pixel is 2 CSS px, drawn as
   whole device pixels and never smoothed. Cheap per frame: a night fill,
   rain as 1 x 4 rects, the pool carved out of the night with ordered-dither
   patterns (destination-out), the remaining night warmed near the pool, and
   the shared lantern pixel map hanging on a chain from the top of the
   screen, in the nav bar's empty stretch between the mark and the links.

   The pool's dithered edge widens with the pool (EDGE of its radius), so it
   reads as light falling off, not as a circular wipe.

   The timeline is a pure function (introAt), so it can be tested. */

import { drawLanternBody, IRON, LANTERN_OY } from "@components/lantern/lanternArt";

export const INTRO_ART = 2;

export const INTRO = {
   catchAt: 450, // the lantern catches: a short flicker, then steady
   flicker: [
      [450, 510, true],
      [510, 560, false],
      [560, 620, true],
      [620, 670, false],
   ] as [number, number, boolean][],
   poolFrom: 680, // the light starts to widen
   poolTo: 1950, // ...and has reached every corner
   heroAt: 950, // the hero's own entrance starts as the light reaches it
   fadeFrom: 1950, // the lantern dissolves
   fadeTo: 2250,
   end: 2300,
} as const;

const NIGHT = "#0a0f1a";
const RAIN = "#2a3854";
const WARM_FAR = "#14120f";
const WARM_NEAR = "#2b2115";
const EDGE = 0.17; // the dithered edge's width, as a share of the pool's radius
const MIN_EDGE = 5; // art px
const RAIN_SPEED = [19, 30]; // art px per second (38–60 CSS px/s, spec §7)
const RAIN_AREA = 650; // one drop per this many art px²
const GLASS_Y = 29; // art px from the top: the glass sits in the nav bar
const GLASS_X = 0.3; // share of the width

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export interface IntroFrame {
   lantern: "off" | "lit";
   /** The pool's share of its full radius, 0 to 1. */
   pool: number;
   /** The lantern's dissolve, 0 (whole) to 1 (gone). */
   fade: number;
   done: boolean;
}

/** The intro at `ms` after it starts. */
export const introAt = (ms: number): IntroFrame => {
   let lit = ms >= INTRO.catchAt;
   for (const [a, b, on] of INTRO.flicker) if (ms >= a && ms < b) lit = on;
   return {
      lantern: lit ? "lit" : "off",
      pool: easeInOut(clamp((ms - INTRO.poolFrom) / (INTRO.poolTo - INTRO.poolFrom))),
      fade: clamp((ms - INTRO.fadeFrom) / (INTRO.fadeTo - INTRO.fadeFrom)),
      done: ms >= INTRO.end,
   };
};

/** Where the glass hangs, in art px: in the nav bar, 30% across, the gap
    between the mark and the links at every width from phone to wide. */
export const anchorFor = (aw: number) => ({ x: Math.round(aw * GLASS_X), y: GLASS_Y });

/** The pool's full radius: every corner fully revealed. */
export const fullRadius = (aw: number, ah: number, ax: number, ay: number) =>
   Math.ceil(Math.max(Math.hypot(ax, ay), Math.hypot(aw - ax, ay), Math.hypot(ax, ah - ay), Math.hypot(aw - ax, ah - ay))) + 2;

/** The dithered edge's width at pool radius `r`. */
export const edgeFor = (r: number) => Math.max(MIN_EDGE, r * EDGE);

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
   { onRevealHero, onEnd }: { onRevealHero: () => void; onEnd: () => void },
): LanternIntro | null => {
   const ctx = canvas.getContext("2d");
   if (!ctx) return null;
   let aw = 0;
   let ah = 0;
   let scale = 1;
   let drops: { x: number; y0: number; v: number }[] = [];
   let patterns: (CanvasPattern | null)[] = [];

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

   const draw = (ms: number) => {
      const f = introAt(ms);
      const a = anchorFor(aw);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, aw, ah);
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, aw, ah);
      // Rain: smooth, an art pixel at a time.
      ctx.fillStyle = RAIN;
      const t = ms / 1000;
      for (const d of drops) ctx.fillRect(d.x, Math.floor((d.y0 + d.v * t) % (ah + 6)) - 3, 1, 4);
      if (f.pool > 0) {
         const r = f.pool * fullRadius(aw, ah, a.x, a.y);
         const e = edgeFor(r);
         // Carve the light out of the night: three dithered steps, then clear.
         ctx.globalCompositeOperation = "destination-out";
         [patterns[0], patterns[1], patterns[2]].forEach((p, i) => {
            if (!p) return;
            ctx.fillStyle = p;
            disc(a.x, a.y, r + e * (3 - i) * 0.5);
         });
         ctx.fillStyle = "#000";
         disc(a.x, a.y, r);
         // What's left near the light is warmed by it.
         ctx.globalCompositeOperation = "source-atop";
         ctx.fillStyle = WARM_FAR;
         disc(a.x, a.y, r + e * 2.4);
         ctx.fillStyle = WARM_NEAR;
         disc(a.x, a.y, r + e * 1.1);
      }
      // The lantern on its chain, dissolving at the end.
      ctx.globalCompositeOperation = "source-over";
      if (f.fade < 1) {
         const put = (x: number, y: number, c: string) => {
            ctx.fillStyle = c;
            ctx.fillRect(x, y, 1, 1);
         };
         const top = a.y - LANTERN_OY;
         for (let y = 0; y < top; y++) {
            if ((B4[((y & 3) << 2) | (a.x & 3)] + 0.5) / 16 >= f.fade) put(a.x, y, y % 2 ? IRON.mid : IRON.dark);
         }
         drawLanternBody(put, a.x, a.y, f.lantern, f.fade);
      }
      return f;
   };

   let raf = 0;
   let start = -1;
   let revealed = false;
   const tick = (now: number) => {
      if (start < 0) start = now;
      const ms = now - start;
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

   return {
      destroy: () => {
         cancelAnimationFrame(raf);
         raf = 0;
         window.removeEventListener("resize", size);
      },
   };
};
