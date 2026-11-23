/* The Lantern Hours intro, round 2 (style spec D-20): the name on a rainy
   night, with the lantern as the dot of its i. The mascot stands below and
   casts a Prismblade, a floating crystal blade, up to the lantern; the
   lantern catches, its light warms the name, then spreads until the page
   is revealed. About 2.9 s, skippable.

   The name and its lantern are the hero's real headline (HeroLockup),
   raised above this canvas while it runs, so nothing moves at the
   hand-over. This canvas draws everything behind them: the night, the rain,
   the mascot and the spark, and the light carving the night away.

   One full-viewport canvas on a 2x grid (INTRO_ART; D-19): every art pixel
   is 2 CSS px, drawn as whole device pixels and never smoothed. The pool's
   dithered edge widens with it (EDGE of its radius), so it reads as light
   falling off, not as a circular wipe.

   The timeline is a pure function (introAt), so it can be tested. */

import { IRON } from "@components/lantern/lanternArt";
import { frameAt } from "@components/mascot/spritePlayer";
import type { LockupHandle } from "@utils/lockupBridge";

export const INTRO_ART = 2;

export const INTRO = {
   sparkFrom: 460, // the Prismblade forms beside the sword
   sparkLaunch: 600, // ...and rises
   sparkTo: 1100, // ...and reaches the lantern
   catchAt: 1100, // the lantern catches: a short flicker, then steady
   flicker: [
      [1100, 1160, true],
      [1160, 1210, false],
      [1210, 1270, true],
      [1270, 1320, false],
   ] as [number, number, boolean][],
   nameFrom: 1100, // the light reaches across the name
   nameTo: 1820,
   poolFrom: 1420, // the light spreads past the name
   poolTo: 2520, // ...and has reached every corner
   heroAt: 1650, // the rest of the hero arrives as the light reaches it
   settleFrom: 2420, // the warmth on the name settles to its resting ink
   settleTo: 2860,
   end: 2900,
} as const;

/** The mascot's exit. Beside the name (wide screens) the light's warm edge
    lights it, it holds a beat, then dissolves. Under the name (phones) it
    stands where the hero's content lands, so it dissolves in the night once
    the lantern is steady, before the light gets there. */
export const MASCOT = { lightMs: 100, holdMs: 220, fadeMs: 300, nightFadeFrom: 1480 } as const;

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

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

export interface IntroFrame {
   lantern: "off" | "lit";
   /** The Prismblade: forming at the sword (0 to 1), flying (0 to 1 along its path), or gone. */
   spark: { phase: "none" | "forming" | "flying" | "burst"; t: number };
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
   let spark: IntroFrame["spark"] = { phase: "none", t: 0 };
   if (ms >= INTRO.sparkFrom && ms < INTRO.sparkLaunch)
      spark = { phase: "forming", t: (ms - INTRO.sparkFrom) / (INTRO.sparkLaunch - INTRO.sparkFrom) };
   else if (ms >= INTRO.sparkLaunch && ms < INTRO.sparkTo)
      spark = { phase: "flying", t: easeInOut((ms - INTRO.sparkLaunch) / (INTRO.sparkTo - INTRO.sparkLaunch)) };
   else if (ms >= INTRO.sparkTo && ms < INTRO.sparkTo + 180) spark = { phase: "burst", t: (ms - INTRO.sparkTo) / 180 };
   const settle = clamp((ms - INTRO.settleFrom) / (INTRO.settleTo - INTRO.settleFrom));
   return {
      lantern: lit ? "lit" : "off",
      spark,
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

/** The mascot's sheet, as the site exports it (src/assets/mascot). */
export interface MascotSheet {
   image: HTMLImageElement;
   frameWidth: number;
   frameHeight: number;
   frames: number;
   fps: number;
}

/** Where the sword's blade is in a mascot frame, and where the spark forms. */
const BLADE_BOX = { x0: 23, x1: 31, y0: 72, y1: 108 };
const SPARK_FROM = { x: 22, y: 86 }; // just beside the blade, mid-length
const FEET_ROW = 114; // the last opaque row of the idle frames
// The sword's own colours stay bright on the night: it glows (canon).
const BLADE_COLOURS = new Set(
   ["04c6f3", "008ac4", "ac67f4", "726bf6", "d1befb", "ea86e0", "f1f8fb", "fcb28e", "fdc9c2"].map((h) => parseInt(h, 16)),
);
const DIM = [0.36, 0.4, 0.5]; // the night on the mascot before the lantern reaches it (multiplied)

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

/** Where the mascot stands, in art px (its frame's top left): on the
    ground below the name, to its left where there's room, otherwise under
    its first letters. `box` and `fs` are the lockup's box and font size in
    CSS px. */
export const mascotPlace = (
   vw: number,
   vh: number,
   box: { left: number; top: number; bottom: number; width: number },
   fs: number,
   fw: number,
   fh: number,
) => {
   const w = fw * INTRO_ART;
   const feet = FEET_ROW * INTRO_ART;
   const room = box.left - 0.22 * fs - 16;
   let left = room >= w ? box.left - 0.22 * fs - w : box.left + box.width * 0.08;
   left = clamp(left, 16, Math.max(16, vw - w - 16));
   // Feet near the bottom of the screen, but never up into the name.
   const feetY = Math.max(vh - Math.max(24, vh * 0.05), box.bottom + 0.2 * fs + feet);
   return {
      x: Math.round(left / INTRO_ART),
      y: Math.round((feetY - feet) / INTRO_ART),
      w: fw,
      h: fh,
      beside: room >= w,
   };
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
   }: { lockup: LockupHandle; mascot: MascotSheet | null; onRevealHero: () => void; onEnd: () => void },
): LanternIntro | null => {
   const ctx = canvas.getContext("2d");
   if (!ctx) return null;
   let aw = 0;
   let ah = 0;
   let scale = 1;
   let drops: { x: number; y0: number; v: number }[] = [];
   let patterns: (CanvasPattern | null)[] = [];

   // The mascot's frames, lit and in the night, as pixel arrays.
   const sprite = (() => {
      if (!mascot) return null;
      const { image, frameWidth: fw, frameHeight: fh, frames } = mascot;
      const src = document.createElement("canvas");
      src.width = fw * frames;
      src.height = fh;
      const sx = src.getContext("2d");
      const out = document.createElement("canvas");
      out.width = fw;
      out.height = fh;
      const ox = out.getContext("2d");
      if (!sx || !ox) return null;
      sx.drawImage(image, 0, 0);
      const lit = sx.getImageData(0, 0, fw * frames, fh).data;
      const dim = new Uint8ClampedArray(lit);
      for (let y = 0; y < fh; y++) {
         for (let x = 0; x < fw * frames; x++) {
            const i = (y * fw * frames + x) * 4;
            const fx = x % fw;
            const rgb = (lit[i] << 16) | (lit[i + 1] << 8) | lit[i + 2];
            const blade = fx >= BLADE_BOX.x0 && fx <= BLADE_BOX.x1 && y >= BLADE_BOX.y0 && y <= BLADE_BOX.y1 && BLADE_COLOURS.has(rgb);
            if (blade) continue;
            for (let k = 0; k < 3; k++) dim[i + k] = Math.round(lit[i + k] * DIM[k]);
         }
      }
      return { fw, fh, frames, fps: mascot.fps, lit, dim, out, ox, img: ox.createImageData(fw, fh) };
   })();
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

   /** One mascot frame: lit or in the night, crossing in dither steps; `gone` dissolves it. */
   const drawMascot = (ms: number, at: { x: number; y: number }, light: number, gone: number) => {
      if (!sprite || gone >= 1) return;
      const { fw, fh, frames, fps, lit, dim, out, ox, img } = sprite;
      const f = frameAt(ms, fps, frames);
      const d = img.data;
      for (let y = 0; y < fh; y++) {
         for (let x = 0; x < fw; x++) {
            const si = (y * fw * frames + f * fw + x) * 4;
            const di = (y * fw + x) * 4;
            const b = bayer(at.x + x, at.y + y);
            const src = b < light ? lit : dim;
            d[di] = src[si];
            d[di + 1] = src[si + 1];
            d[di + 2] = src[si + 2];
            d[di + 3] = b < gone ? 0 : src[si + 3];
         }
      }
      ox.putImageData(img, 0, 0);
      ctx.drawImage(out, at.x, at.y);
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
      const fs = lockup.fontSize();
      const a = { x: g.x / INTRO_ART, y: g.y / INTRO_ART };

      // The lockup above this canvas: its lantern and its letters.
      lockup.setLantern(f.lantern);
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
      const warmTo = f.pool > 0 ? r + e * 2.4 : f.lantern === "lit" ? 26 : 0;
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

      // The mascot, in the night until the light reaches it, then gone.
      if (sprite) {
         const at = mascotPlace(aw * INTRO_ART, ah * INTRO_ART, box, fs, sprite.fw, sprite.fh);
         // Its upper body, where the light's warm edge reaches first.
         const chest = { x: at.x + sprite.fw / 2, y: at.y + sprite.fh * 0.3 };
         if (mascotLitAt < 0 && f.pool > 0 && r + e * 2.4 >= Math.hypot(chest.x - a.x, chest.y - a.y)) mascotLitAt = ms;
         const since = mascotLitAt < 0 ? -1 : ms - mascotLitAt;
         const light = at.beside && since >= 0 ? clamp(since / MASCOT.lightMs) : 0;
         const gone = at.beside
            ? since < 0
               ? 0
               : clamp((since - MASCOT.lightMs - MASCOT.holdMs) / MASCOT.fadeMs)
            : clamp((ms - MASCOT.nightFadeFrom) / MASCOT.fadeMs);
         drawMascot(ms, at, light, gone);

         // The Prismblade: from beside the sword, up and over, into the lantern.
         const p0 = { x: at.x + SPARK_FROM.x, y: at.y + SPARK_FROM.y };
         const p2 = { x: a.x, y: a.y + 2 };
         const p1 = { x: Math.min(p0.x, box.left / INTRO_ART) - fs / INTRO_ART / 6, y: p2.y - (0.45 * fs) / INTRO_ART };
         const path = (u: number) => ({
            x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
            y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
         });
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
