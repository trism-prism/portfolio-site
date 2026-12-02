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
import { getWorldLamps } from "@utils/worldLamps";
import { towerFace } from "@components/world/paintWorld";

export const INTRO_ART = 2;

export const INTRO = {
   raiseFrom: 100, // the mascot raises its left hand (cast frames 0-5)
   sparkFrom: 480, // the charge-up (round 5): rings close on the raised hand, motes spiral in, the Prismblade grows and pulses
   sparkLaunch: 1000, // ...and fires, as the hand thrusts (cast frame 6)
   sparkTo: 1300, // ...flies straight, gathering speed, and strikes the lantern
   // The lantern's answer: a white flash as it jolts up its chain, the
   // spark's three colours in turn as it swings back down, then the flame.
   strike: [
      [1300, 1340, "flash", -2],
      [1340, 1400, "cyan", -1],
      [1400, 1460, "violet", 0],
      [1460, 1520, "amber", 1],
   ] as [number, number, GlassFlash, number][],
   catchAt: 1520, // the lantern catches: a short flicker, then steady
   flicker: [
      [1520, 1580, true],
      [1580, 1630, false],
      [1630, 1690, true],
      [1690, 1740, false],
   ] as [number, number, boolean][],
   lowerFrom: 1740, // the lantern is steady: the mascot lowers its hand
   nameFrom: 1520, // the light reaches across the name
   nameTo: 2240,
   chainFrom: 1760, // the lantern steady, the world's lanterns catch from it, nearest first
   poolFrom: 1840, // the light spreads past the name
   poolTo: 2940, // ...and has reached every corner
   departAt: 2115, // its hand is down: the mascot's own routine takes over (wave, vanish, the ledge)
   heroAt: 2070, // the rest of the hero arrives as the light reaches it...
   heroAtUnder: 3430, // ...except on phones, where it waits until the mascot has gone from under the name
   settleFrom: 2840, // the warmth on the name settles to its resting ink
   settleTo: 3280,
   end: 3320,
   endUnder: 3470, // phones: the night's canvas stays (clear) until the hero is in
} as const;

/* The chain of light (Tristan, 2026-12-01): each of the world's lanterns
   in view catches CHAIN_MS_PER_PX after the one before it, by its distance
   from the hero's lantern, with a flash, and opens its own pool of light
   in the night, CHAIN_POOL art px wide, over CHAIN_GROW ms. */
export const CHAIN_MS_PER_PX = 0.35;
const CHAIN_GROW = 520;
const CHAIN_POOL = 44;
const CHAIN_FLASH = 110;

/** When a world lantern `dist` CSS px from the hero's catches. */
export const chainAt = (dist: number) =>
   INTRO.chainFrom + dist * CHAIN_MS_PER_PX;

/** How long the mascot takes to cross from the night to lit, once the
    light's warm edge reaches it. */
export const MASCOT_LIGHT_MS = 100;

const NIGHT = "#0a0f1a";
const TOWER = "#0e1420";
const TOWER_EDGE = "#1a2436";
const RAIN = "#2a3854";
// The night and rain near the light take its prism colours (D-28): cyan
// near the glass, violet further out.
const RAIN_WARM = "#2f5d73";
const WARM_FAR = "#121431";
const WARM_NEAR = "#0b2532";
const EDGE = 0.17; // the dithered edge's width, as a share of the pool's radius
const MIN_EDGE = 5; // art px
const RAIN_SPEED = [19, 30]; // art px per second (38–60 CSS px/s, spec §7)
const RAIN_AREA = 650; // one drop per this many art px²
const LINK = 2; // one chain link, in CSS px (the lockup's grid)
const NAME_INK_AT = 0.7; // HeroLockup's gradient is solid ink from here out to this share of its radius
const BURST_MS = 460; // the impact: flash, shock rings and shards

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeInOut = (x: number) =>
   x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** The flight gathers speed: a shot, not a throw. */
const easeInFlight = (x: number) => Math.pow(x, 1.8);

const CAST_STEP = 1000 / CAST.fps;
const RAISE_FRAMES = 6; // cast frames 0-5 raise the hand; 6 thrusts; 7 holds

/** The mascot's pose at `ms`: idle, raising, raised, thrusting as the spark
    flies, holding until the lantern is steady, lowering, then idle again. */
export const mascotPoseAt = (ms: number): MascotPose => {
   if (ms < INTRO.raiseFrom) return { clip: "idle", frame: 0 };
   const up = Math.floor((ms - INTRO.raiseFrom) / CAST_STEP);
   if (up < RAISE_FRAMES && ms < INTRO.sparkLaunch)
      return { clip: "cast", frame: up };
   if (ms < INTRO.sparkLaunch) return { clip: "cast", frame: RAISE_FRAMES - 1 };
   if (ms < INTRO.sparkLaunch + 2 * CAST_STEP)
      return { clip: "cast", frame: 6 };
   if (ms < INTRO.lowerFrom) return { clip: "cast", frame: 7 };
   const down = Math.floor((ms - INTRO.lowerFrom) / CAST_STEP);
   if (down < RAISE_FRAMES)
      return { clip: "cast", frame: RAISE_FRAMES - 1 - down };
   return {
      clip: "idle",
      frame: frameAt(
         ms - INTRO.lowerFrom - RAISE_FRAMES * CAST_STEP,
         IDLE.fps,
         IDLE.frames,
      ),
   };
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
   for (const [a, b, glass, dy] of INTRO.strike)
      if (ms >= a && ms < b) lantern = { state: "off", glass, dy };
   let spark: IntroFrame["spark"] = { phase: "none", t: 0 };
   if (ms >= INTRO.sparkFrom && ms < INTRO.sparkLaunch)
      spark = {
         phase: "forming",
         t: (ms - INTRO.sparkFrom) / (INTRO.sparkLaunch - INTRO.sparkFrom),
      };
   else if (ms >= INTRO.sparkLaunch && ms < INTRO.sparkTo)
      spark = {
         phase: "flying",
         t: easeInFlight(
            (ms - INTRO.sparkLaunch) / (INTRO.sparkTo - INTRO.sparkLaunch),
         ),
      };
   else if (ms >= INTRO.sparkTo && ms < INTRO.sparkTo + BURST_MS)
      spark = { phase: "burst", t: (ms - INTRO.sparkTo) / BURST_MS };
   const settle = clamp(
      (ms - INTRO.settleFrom) / (INTRO.settleTo - INTRO.settleFrom),
   );
   return {
      lantern,
      spark,
      pose: mascotPoseAt(ms),
      name: lit
         ? easeOut(
              clamp((ms - INTRO.nameFrom) / (INTRO.nameTo - INTRO.nameFrom)),
           )
         : 0,
      warmth: lit ? 1 - easeInOut(settle) : 0,
      pool: easeInOut(
         clamp((ms - INTRO.poolFrom) / (INTRO.poolTo - INTRO.poolFrom)),
      ),
      done: ms >= INTRO.end,
   };
};

/** The pool's full radius: every corner fully revealed. */
export const fullRadius = (aw: number, ah: number, ax: number, ay: number) =>
   Math.ceil(
      Math.max(
         Math.hypot(ax, ay),
         Math.hypot(aw - ax, ay),
         Math.hypot(ax, ah - ay),
         Math.hypot(aw - ax, ah - ay),
      ),
   ) + 2;

/** The dithered edge's width at pool radius `r`. */
export const edgeFor = (r: number) => Math.max(MIN_EDGE, r * EDGE);

/** The spark's line from the hand to the glass: straight (round 4), so it
    reads as aimed. Art px. */
export const sparkLine =
   (p0: { x: number; y: number }, p2: { x: number; y: number }) =>
   (u: number) => ({
      x: p0.x + (p2.x - p0.x) * u,
      y: p0.y + (p2.y - p0.y) * u,
   });

/** The Prismblade, a floating crystal blade like the sword (canon): cyan
    base, violet middle, amber tip, a pale energy line, and a cyan glow.
    Drawn in code, rasterised along its line of flight. */
const BLADE = {
   cyan: "#04c6f3",
   deep: "#008ac4",
   violet: "#ac67f4",
   amber: "#fcb28e",
   pale: "#d1befb",
   white: "#f1f8fb",
};
const SHARD_COL = [BLADE.cyan, BLADE.violet, BLADE.amber, BLADE.white];
export const BLADE_LEN = 22; // art px, tail to tip (round 3's was 13)
const BLADE_HALF = 4; // art px, at its widest
const CHARGE_MOTES = 24;
const SHARDS = 18;

/** A small seeded hash, so every particle is a pure function of the clock (seekable). */
const hash = (i: number, k: number) => {
   const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
   return v - Math.floor(v);
};

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** A 4 x 4 pattern, opaque where the Bayer threshold is under `t`. */
const ditherPattern = (ctx: CanvasRenderingContext2D, t: number) => {
   const c = document.createElement("canvas");
   c.width = 4;
   c.height = 4;
   const x = c.getContext("2d");
   if (!x) return null;
   x.fillStyle = "#000";
   for (let i = 0; i < 16; i++)
      if ((B4[i] + 0.5) / 16 < t) x.fillRect(i % 4, Math.floor(i / 4), 1, 1);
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
      front,
   }: {
      lockup: LockupHandle;
      mascot: MascotHandle;
      onRevealHero: () => void;
      onEnd: () => void;
      /** Round 6: a layer above the name and the mascot, for the spell in
          flight, so it passes in front of the letters on its way. */
      front?: HTMLCanvasElement | null;
   },
): LanternIntro | null => {
   const ctx = canvas.getContext("2d");
   if (!ctx) return null;
   const fctx = front?.getContext("2d") ?? null;
   // What px() and disc() draw on: the night, or the front layer.
   let pen: CanvasRenderingContext2D = ctx;
   let aw = 0;
   let ah = 0;
   let scale = 1;
   let drops: { x: number; y0: number; v: number }[] = [];
   let patterns: (CanvasPattern | null)[] = [];
   let mascotLitAt = -1;
   let departed = false;

   const size = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      aw = Math.ceil(w / INTRO_ART);
      ah = Math.ceil(h / INTRO_ART);
      // whole device pixels per art pixel
      scale = Math.max(
         1,
         Math.round(INTRO_ART * (window.devicePixelRatio || 1)),
      );
      canvas.width = aw * scale;
      canvas.height = ah * scale;
      canvas.style.width = `${aw * INTRO_ART}px`;
      canvas.style.height = `${ah * INTRO_ART}px`;
      if (front) {
         front.width = canvas.width;
         front.height = canvas.height;
         front.style.width = canvas.style.width;
         front.style.height = canvas.style.height;
      }
      patterns = [0.25, 0.5, 0.75].map((t) => ditherPattern(ctx, t));
      const count = Math.round((aw * ah) / RAIN_AREA);
      drops = Array.from({ length: count }, (_, i) => {
         const n = (k: number) => {
            const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
            return s - Math.floor(s);
         };
         return {
            x: Math.floor(n(1) * aw),
            y0: n(2) * ah,
            v: RAIN_SPEED[0] + n(3) * (RAIN_SPEED[1] - RAIN_SPEED[0]),
         };
      });
   };
   size();

   const disc = (x: number, y: number, r: number) => {
      pen.beginPath();
      pen.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      pen.fill();
   };
   const px = (x: number, y: number, c: string) => {
      pen.fillStyle = c;
      pen.fillRect(Math.round(x), Math.round(y), 1, 1);
   };

   /** The Prismblade, its tip at (x, y), pointing along (ux, uy), rasterised
       on the art grid; `form` dissolves it in, `size` grows it as it charges. */
   const drawBlade = (
      x: number,
      y: number,
      ux: number,
      uy: number,
      form = 1,
      size = 1,
   ) => {
      const len = BLADE_LEN * size;
      const half = Math.max(1, BLADE_HALF * size);
      const reach = Math.ceil(len + half + 3);
      const X0 = Math.round(x);
      const Y0 = Math.round(y);
      for (let dy = -reach; dy <= reach; dy++) {
         for (let dx = -reach; dx <= reach; dx++) {
            const X = X0 + dx;
            const Y = Y0 + dy;
            // u: from the tip back along the blade (0 tip, 1 tail); v: across it
            const rx = X + 0.5 - x;
            const ry = Y + 0.5 - y;
            const u = -(rx * ux + ry * uy) / len;
            const v = rx * -uy + ry * ux;
            if (u < -0.02 || u > 1.08) continue;
            // a long lozenge, widest a third of the way back from the tip
            const w =
               u < 0.32 ? half * (u / 0.32) : half * (1 - (u - 0.32) / 0.76);
            const av = Math.abs(v);
            let c: string | null = null;
            if (av <= w) {
               if (av < 0.75 && u < 0.85)
                  c = u < 0.2 ? BLADE.white : BLADE.pale;
               else
                  c =
                     u < 0.14
                        ? BLADE.white
                        : u < 0.36
                          ? BLADE.amber
                          : u < 0.68
                            ? BLADE.violet
                            : u < 0.92
                              ? BLADE.cyan
                              : BLADE.deep;
            } else if (av <= w + 1.6 && bayer(X, Y) < 0.5) c = BLADE.cyan; // the glow
            if (!c || bayer(X, Y) >= form) continue;
            px(X, Y, c);
         }
      }
   };

   /** A ring of radius r around (x, y), one art px thick, dithered by `fade`. */
   const ring = (x: number, y: number, r: number, c: string, fade: number) => {
      const steps = Math.max(12, Math.ceil(r * 6.3));
      for (let i = 0; i < steps; i++) {
         const ang = (i / steps) * Math.PI * 2;
         const X = Math.round(x + Math.cos(ang) * r);
         const Y = Math.round(y + Math.sin(ang) * r);
         if (bayer(X, Y) < fade) px(X, Y, c);
      }
   };

   /** A dithered disc of light, densest at its centre, for flashes. */
   const glow = (
      x: number,
      y: number,
      r: number,
      c: string,
      density: number,
   ) => {
      const R = Math.ceil(r);
      for (let dy = -R; dy <= R; dy++)
         for (let dx = -R; dx <= R; dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1) continue;
            const X = Math.round(x) + dx;
            const Y = Math.round(y) + dy;
            if (bayer(X, Y) < density * (1 - d) * (1 - d)) px(X, Y, c);
         }
   };

   const draw = (ms: number) => {
      const f = introAt(ms);
      const g = lockup.glass();
      const box = lockup.box();
      const a = { x: g.x / INTRO_ART, y: g.y / INTRO_ART };

      // The lockup and the mascot above this canvas.
      lockup.setLantern(f.lantern);
      // Until it is sent off; after that the routine is the mascot's own.
      if (ms < INTRO.departAt) mascot.setPose(f.pose);
      else if (!departed) {
         departed = true;
         mascot.depart();
      }
      const reach = Math.max(
         ...[
            [box.left, box.top],
            [box.right, box.top],
            [box.left, box.bottom],
            [box.right, box.bottom],
         ].map(([x, y]) => Math.hypot(x - g.x, y - g.y)),
      );
      lockup.setLight({
         radius: (f.name * reach * 1.08) / NAME_INK_AT,
         warmth: f.warmth * 0.85,
      });

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, aw, ah);
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, aw, ah);
      // The towers' silhouettes in the night (round 3): Facet clings to the
      // left one's inner face, so the wall shows before the light comes.
      for (let y = 0; y < ah; y++) {
         const face = Math.floor(
            towerFace(window.innerWidth, y * INTRO_ART) / INTRO_ART,
         );
         ctx.fillStyle = TOWER;
         ctx.fillRect(0, y, face, 1);
         ctx.fillRect(aw - face, y, face, 1);
         ctx.fillStyle = TOWER_EDGE;
         ctx.fillRect(face - 1, y, 1, 1);
         ctx.fillRect(aw - face, y, 1, 1);
      }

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
      // The chain: the world's lanterns catch in turn, each carving its own
      // pool, so the light spreads lantern to lantern ahead of the main one.
      for (const l of getWorldLamps()) {
         const lx = l.x / INTRO_ART;
         const ly = l.y / INTRO_ART;
         const at = chainAt(Math.hypot(l.x - g.x, l.y - g.y));
         if (ms < at) continue;
         const grow = easeInOut(clamp((ms - at) / CHAIN_GROW));
         const lr = grow * CHAIN_POOL;
         const le = edgeFor(lr);
         ctx.globalCompositeOperation = "destination-out";
         [patterns[0], patterns[1], patterns[2]].forEach((p, i) => {
            if (!p) return;
            ctx.fillStyle = p;
            disc(lx, ly, lr + le * (3 - i) * 0.5);
         });
         ctx.fillStyle = "#000";
         disc(lx, ly, lr);
      }
      ctx.globalCompositeOperation = "source-over";
      // ...each with a flash as it catches: a white core, a cyan ring.
      for (const l of getWorldLamps()) {
         const since = ms - chainAt(Math.hypot(l.x - g.x, l.y - g.y));
         if (since < 0 || since > CHAIN_FLASH) continue;
         const k = since / CHAIN_FLASH;
         ctx.fillStyle = "#f1f8fb";
         disc(l.x / INTRO_ART, l.y / INTRO_ART, 2.5 * (1 - k) + 0.5);
         ctx.fillStyle = "#04c6f3";
         ring(l.x / INTRO_ART, l.y / INTRO_ART, 3 + k * 9, "#04c6f3", 1 - k);
      }
      // Rain, only where the night is left, warm where the light catches it.
      ctx.globalCompositeOperation = "source-atop";
      const t = ms / 1000;
      const warmTo =
         f.pool > 0 ? r + e * 2.4 : f.lantern.state === "lit" ? 26 : 0;
      for (const d of drops) {
         const y = Math.floor((d.y0 + d.v * t) % (ah + 6)) - 3;
         ctx.fillStyle =
            Math.hypot(d.x - a.x, y + 2 - a.y) < warmTo ? RAIN_WARM : RAIN;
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
      if (
         mascotLitAt < 0 &&
         f.pool > 0 &&
         r + e * 2.4 >= Math.hypot(c.x - a.x, c.y - a.y)
      )
         mascotLitAt = ms;
      mascot.setLight(
         mascotLitAt < 0 ? 0 : clamp((ms - mascotLitAt) / MASCOT_LIGHT_MS),
      );

      // The Prismblade (round 4): charges at the raised hand, fires along a
      // straight line, gathering speed with a trail, and strikes the glass
      // with a flash, two shock rings and a spray of falling shards.
      const hand = mascot.hand();
      const h = { x: hand.x / INTRO_ART, y: hand.y / INTRO_ART };
      const span = Math.hypot(a.x - h.x, a.y - h.y) || 1;
      const ux = (a.x - h.x) / span;
      const uy = (a.y - h.y) / span;
      // the blade's tip at launch: a blade's length past the hand, on the line
      const p0 = {
         x: h.x + ux * (BLADE_LEN + 3),
         y: h.y + uy * (BLADE_LEN + 3),
      };
      const line = sparkLine(p0, a);
      const sp = f.spark;
      // The charge and the flight go on the front layer, over the name; the
      // strike stays behind it, round the lantern (approved in round 4).
      if (fctx) {
         fctx.setTransform(scale, 0, 0, scale, 0, 0);
         fctx.imageSmoothingEnabled = false;
         fctx.clearRect(0, 0, aw, ah);
         if (sp.phase === "forming" || sp.phase === "flying") pen = fctx;
      }
      if (sp.phase === "forming") {
         // The charge-up (round 5), 0.52 s: rings close on the hand, motes
         // spiral in on short streaks, and the blade grows inside a glow that
         // pulses faster and faster; it trembles just before it fires.
         const t = sp.t;
         const c = { x: h.x + ux * 12, y: h.y + uy * 12 };
         const closing: [number, number, number, string][] = [
            [0, 0.45, 36, BLADE.cyan],
            [0.3, 0.75, 30, BLADE.violet],
            [0.72, 0.97, 22, BLADE.amber],
         ];
         for (const [from, to, r0, col] of closing) {
            if (t < from || t >= to) continue;
            const k = (t - from) / (to - from);
            ring(c.x, c.y, 3 + r0 * (1 - k * k), col, 0.35 + 0.6 * k);
         }
         for (let i = 0; i < CHARGE_MOTES; i++) {
            const start = hash(i, 1) * 0.62;
            const k = (t - start) / 0.36;
            if (k < 0 || k >= 1) continue;
            const r0 = 22 + hash(i, 3) * 22;
            for (const lag of [0, 0.06]) {
               const kk = Math.max(0, k - lag);
               const ang = hash(i, 2) * Math.PI * 2 + kk * 3;
               const rad = r0 * (1 - kk) * (1 - kk);
               px(
                  c.x + Math.cos(ang) * rad,
                  c.y + Math.sin(ang) * rad,
                  lag ? BLADE.pale : SHARD_COL[i % 4],
               );
            }
         }
         const pulse = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (2 * t + 3 * t * t));
         glow(
            c.x,
            c.y,
            6 + 12 * t,
            BLADE.pale,
            (0.25 + 0.5 * t) * (0.55 + 0.45 * pulse),
         );
         const size = 0.3 + 0.7 * easeOut(clamp(t / 0.8));
         const jit = t > 0.7 ? (Math.floor(ms / 30) % 2 ? 1 : -1) : 0;
         const tip = {
            x: h.x + ux * (BLADE_LEN * size + 3) - uy * jit,
            y: h.y + uy * (BLADE_LEN * size + 3) + ux * jit,
         };
         drawBlade(tip.x, tip.y, ux, uy, clamp(t * 2), size);
         if (t > 0.93) ring(c.x, c.y, 4 + (t - 0.93) * 60, BLADE.white, 1);
      } else if (sp.phase === "flying") {
         const q = line(sp.t);
         const flown = sp.t * Math.hypot(a.x - p0.x, a.y - p0.y);
         // the trail: a cyan core and two side streaks, longer as it speeds up
         const tail = Math.min(flown + 6, 10 + 50 * sp.t);
         const back = { x: q.x - ux * BLADE_LEN, y: q.y - uy * BLADE_LEN };
         const streaks: [number, string, number][] = [
            [0, BLADE.cyan, 1],
            [-2, BLADE.violet, 0.6],
            [2, BLADE.amber, 0.6],
         ];
         for (let s = 0; s < tail; s++) {
            const k = s / Math.max(1, tail);
            for (const [off, c, share] of streaks) {
               if (k > share) continue;
               const X = Math.round(back.x - ux * s - uy * off);
               const Y = Math.round(back.y - uy * s + ux * off);
               if (bayer(X, Y) < 0.95 - k / share) px(X, Y, c);
            }
         }
         // sparkles shed off the line, drifting and falling
         for (let i = 0; i < 14; i++) {
            const born = hash(i, 4) * sp.t;
            const age = (sp.t - born) * 3;
            if (age > 1) continue;
            const o = line(born);
            const side = hash(i, 5) < 0.5 ? -1 : 1;
            px(
               o.x - ux * BLADE_LEN - uy * side * age * 7,
               o.y - uy * BLADE_LEN + ux * side * age * 7 + age * 3,
               SHARD_COL[i % 4],
            );
         }
         // the launch flash at the hand
         const since = ms - INTRO.sparkLaunch;
         if (since < 90)
            ring(
               h.x + ux * 5,
               h.y + uy * 5,
               3 + since / 12,
               BLADE.white,
               1 - since / 90,
            );
         drawBlade(q.x, q.y, ux, uy);
      }
      pen = ctx;
      if (sp.phase === "burst") {
         const t = sp.t;
         const T = (ms - INTRO.sparkTo) / 1000;
         // a flash of light on the night: a white core and a short bloom...
         if (t < 0.1) {
            ctx.fillStyle = BLADE.white;
            disc(a.x, a.y, 4);
         }
         if (t < 0.22)
            glow(a.x, a.y, 16 + 50 * t, BLADE.white, 0.95 * (1 - t / 0.22));
         // ...a shock ring, and a slower second one...
         ring(
            a.x,
            a.y,
            4 + easeOut(t) * 44,
            t < 0.3 ? BLADE.white : BLADE.cyan,
            1 - t,
         );
         if (t > 0.12)
            ring(
               a.x,
               a.y,
               3 + easeOut((t - 0.12) / 0.88) * 28,
               BLADE.violet,
               0.8 * (1 - t),
            );
         // ...and shards of the blade, thrown out and falling.
         for (let i = 0; i < SHARDS; i++) {
            const ang = (i / SHARDS) * Math.PI * 2 + hash(i, 6) * 0.5;
            const v = 55 + hash(i, 7) * 70;
            const sx = Math.round(a.x + Math.cos(ang) * v * T);
            const sy = Math.round(a.y + Math.sin(ang) * v * T + 60 * T * T);
            if (bayer(sx, sy) >= 1.15 - t) continue;
            const c = SHARD_COL[i % 4];
            // a small crystal: a cross while it is fresh, then a speck
            px(sx, sy, c);
            if (t < 0.6) {
               px(sx + 1, sy, c);
               px(sx - 1, sy, c);
               px(sx, sy + 1, c);
               px(sx, sy - 1, c);
            }
         }
      }
      return f;
   };

   let raf = 0;
   let start = -1;
   let revealed = false;
   let last = 0;
   // On phones the mascot stands under the name, where the hero's text goes.
   const narrow = mascot.narrow();
   const heroAt = narrow ? INTRO.heroAtUnder : INTRO.heroAt;
   const endAt = narrow ? INTRO.endUnder : INTRO.end;
   const tick = (now: number) => {
      if (start < 0) start = now;
      const ms = now - start;
      last = ms;
      const f = draw(ms);
      if (!revealed && ms >= heroAt) {
         revealed = true;
         onRevealHero();
      }
      if (f.done && ms >= endAt) {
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
   type ReviewHooks = Window & {
      __introClock?: () => number;
      __introSeek?: (ms: number) => void;
   };
   if (import.meta.env.DEV) {
      (window as ReviewHooks).__introClock = () => last;
      (window as ReviewHooks).__introSeek = (ms: number) => {
         cancelAnimationFrame(raf);
         raf = 0;
         last = ms;
         draw(ms);
         if (!revealed && ms >= heroAt) {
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
