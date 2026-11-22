/* Footer scene "lantern" (Lantern Hours). The hooded spellblade mascot
   stands in a covered stone arcade at night, under a lantern, while rain
   falls beyond the arches. The set is painted in code on the sprite's own
   pixel grid (paint.ts). The mascot is the approved idle loop (tools/facet,
   exported by tools/facet/export_site.py).

   The lantern is the scene's one warm light and its one twist. Holding the
   email to copy it (desktop), or sliding to email (phones), brightens the
   lantern's pool as the gesture fills. A copy makes it flare and settle.

   Lifecycle: mount builds the DOM and returns. The set is painted from the
   first ResizeObserver callback; once the sprite's sheet is in, ctx.ready()
   follows. The set animates at FPS (rain, steam, the rare flicker) only
   while visible and not Reduced; Reduced is one composed still. */

import { backingScale, createSpritePlayer } from "@components/mascot/spritePlayer";
import idleSheet from "@assets/mascot/idle.png";
import sheets from "@assets/mascot/sheets.json";
import type { FooterSceneMount } from "../types";
import { ART, bayer, composeLit, drawLantern, levelAt, noise, paintSet, type SceneSet } from "./paint";
import "./lantern.css";

const FPS = 12;
const POOL = 50; // the lantern's resting pool radius, art pixels
const POOL_MAX = 100; // at the top of a hold, a slide or a copy
const RADIUS_STEP = 3; // pools are cached at this granularity
const FLARE_MS = 1400;
const REBUILD_MS = 150;
const RAIN_DENSITY = 1 / 150; // drops per opening pixel

interface Drop {
   x: number;
   y0: number;
   v: number;
}

export const mount: FooterSceneMount<"lantern"> = (el, ctx) => {
   let reduced = ctx.reduced;
   let visible = false;
   let dead = false;

   const root = document.createElement("div");
   root.className = "ln-scene";
   root.setAttribute("aria-hidden", "true");
   const view = document.createElement("canvas");
   view.className = "ln-set";
   const figure = document.createElement("div");
   figure.className = "ln-figure";
   root.append(view, figure);
   el.append(root);

   const art = document.createElement("canvas");
   const artCtx = art.getContext("2d");
   const viewCtx = view.getContext("2d");

   const { frameWidth, frameHeight, loops } = sheets;
   const player = createSpritePlayer(
      { src: idleSheet, frameWidth, frameHeight, frames: loops.idle.frames, fps: loops.idle.fps },
      { scale: ART },
   );
   player.setReduced(reduced);
   figure.append(player.canvas);

   let set: SceneSet | null = null;
   let frame: ImageData | null = null;
   let drops: Drop[] = [];
   const pools = new Map<number, Uint8ClampedArray>();
   let backing = 1;

   // Interaction state, kept even while hidden; drawn only while running.
   let hold: { start: number; ms: number } | null = null;
   let slide = 0;
   let flareAt = -Infinity;

   const poolFor = (radius: number) => {
      if (!set) return null;
      const key = Math.round(radius / RADIUS_STEP) * RADIUS_STEP;
      let lit = pools.get(key);
      if (!lit) {
         lit = new Uint8ClampedArray(set.base.length);
         composeLit(set, key, lit);
         pools.set(key, lit);
      }
      return { lit, key };
   };

   const radiusAt = (now: number) => {
      const held = hold ? Math.min(1, (now - hold.start) / hold.ms) : 0;
      const f = Math.max(0, 1 - (now - flareAt) / FLARE_MS);
      const flare = f * f * (3 - 2 * f); // smooth settle
      const lift = Math.max(held, slide, flare);
      // a rare, short dip, like a draught on the flame
      const tick = Math.floor(now / 1000);
      const dip = !lift && noise(tick, 0, 9) < 0.07 && now % 1000 < 170;
      return { radius: POOL + (POOL_MAX - POOL) * lift - (dip ? 5 : 0), bright: lift > 0.85, dip };
   };

   const paint = (now: number) => {
      if (!set || !frame || !artCtx || !viewCtx) return;
      const { layout, opening } = set;
      const { w, h, lantern, mug } = layout;
      const { radius, bright, dip } = reduced ? { radius: POOL, bright: false, dip: false } : radiusAt(now);
      const pool = poolFor(radius);
      if (!pool) return;
      const px = frame.data;
      px.set(pool.lit);
      const put = (x: number, y: number, c: string) => {
         if (x < 0 || y < 0 || x >= w || y >= h) return;
         const i = (y * w + x) * 4;
         px[i] = parseInt(c.slice(1, 3), 16);
         px[i + 1] = parseInt(c.slice(3, 5), 16);
         px[i + 2] = parseInt(c.slice(5, 7), 16);
      };
      const t = now / 1000;
      if (!reduced) {
         // Rain beyond the arches, lit where it crosses the pool.
         const span = layout.floor + 8;
         for (const d of drops) {
            const y = Math.floor((d.y0 + d.v * t) % span) - 4;
            for (let k = 0; k < 3; k++) {
               const yy = y + k;
               const xx = d.x + Math.floor(yy * 0.12);
               if (yy < 0 || yy >= h || xx < 0 || xx >= w || !opening[yy * w + xx]) continue;
               const lvl = levelAt(xx, yy, lantern.x, lantern.y, pool.key);
               put(xx, yy, lvl <= 1 ? "#9fb2cc" : lvl <= 3 ? "#5a6a86" : "#2a3854");
            }
         }
      }
      // Steam from the mug: three wisps drifting up (one still wisp in Reduced).
      for (let s = 0; s < 3; s++) {
         const phase = reduced ? 0.35 + s * 0.2 : (t * 0.7 + s / 3) % 1;
         const baseX = mug.x + 1 + s;
         const top = mug.y - 1 - Math.floor(phase * 9);
         for (let k = 0; k < 3; k++) {
            const yy = top - k;
            const xx = baseX + Math.round(Math.sin(yy * 0.6 + s * 2 + t * (reduced ? 0 : 1.3)) * 1.2);
            if (phase < 0.85 && bayer(xx, yy) < 0.85 - phase * 0.6) put(xx, yy, "#8f98aa");
         }
      }
      drawLantern(put, lantern.x, lantern.y, true, bright && !dip);
      artCtx.putImageData(frame, 0, 0);
      viewCtx.imageSmoothingEnabled = false;
      viewCtx.drawImage(art, 0, 0, w * backing, h * backing);
   };

   const build = (cssW: number, cssH: number) => {
      const w = Math.ceil(cssW / ART);
      const h = Math.ceil(cssH / ART);
      if (set && set.layout.w === w && set.layout.h === h) return;
      set = paintSet(w, h);
      pools.clear();
      art.width = w;
      art.height = h;
      frame = artCtx ? artCtx.createImageData(w, h) : null;
      backing = backingScale(ART, window.devicePixelRatio || 1);
      view.width = w * backing;
      view.height = h * backing;
      view.style.width = `${w * ART}px`;
      view.style.height = `${h * ART}px`;
      const { figure: f } = set.layout;
      figure.style.left = `${f.x * ART}px`;
      figure.style.top = `${f.y * ART}px`;
      // Rain: a fixed density over the openings, placed by stable noise.
      let open = 0;
      for (const v of set.opening) open += v;
      const count = Math.round(open * RAIN_DENSITY);
      drops = Array.from({ length: count }, (_, i) => ({
         x: Math.floor(noise(i, 1, 7) * w),
         y0: noise(i, 2, 7) * h,
         v: 70 + noise(i, 3, 7) * 45,
      }));
      paint(performance.now());
   };

   // The loop: steps at FPS, only while visible and not Reduced.
   let raf = 0;
   let lastStep = -1;
   const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const step = Math.floor(now / (1000 / FPS));
      if (step === lastStep) return;
      lastStep = step;
      paint(now);
   };
   const sync = () => {
      const run = visible && !reduced && !dead && set !== null;
      if (run && !raf) raf = requestAnimationFrame(tick);
      if (!run && raf) {
         cancelAnimationFrame(raf);
         raf = 0;
      }
   };

   let rebuildTimer = 0;
   const observer = new ResizeObserver((entries) => {
      const box = entries.at(-1)?.contentRect;
      if (dead || !box || box.width < 1 || box.height < 1) return;
      if (!set) {
         build(box.width, box.height);
         sync();
         return;
      }
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => {
         build(box.width, box.height);
         sync();
      }, REBUILD_MS);
   });
   observer.observe(root);

   void player.ready.then(() => {
      if (!dead) ctx.ready();
   });

   const nudge = () => {
      // Reduced and hidden scenes draw nothing; the next paint picks the state up.
      if (!reduced && visible) paint(performance.now());
   };

   return {
      setReduced: (next) => {
         if (dead || next === reduced) return;
         reduced = next;
         player.setReduced(next);
         hold = null;
         slide = 0;
         flareAt = -Infinity;
         paint(performance.now());
         sync();
      },
      setVisible: (next) => {
         if (dead || next === visible) return;
         visible = next;
         player.setPlaying(next);
         sync();
      },
      email: {
         holdStart: (ms) => {
            hold = { start: performance.now(), ms: Math.max(1, ms) };
            nudge();
         },
         holdCancel: () => {
            hold = null;
            nudge();
         },
         copied: () => {
            hold = null;
            slide = 0;
            flareAt = performance.now();
            nudge();
         },
         slide: (progress) => {
            slide = Math.max(0, Math.min(1, progress));
            nudge();
         },
         slideEnd: (sent) => {
            slide = 0;
            if (sent) flareAt = performance.now();
            nudge();
         },
      },
      destroy: () => {
         if (dead) return;
         dead = true;
         sync();
         observer.disconnect();
         window.clearTimeout(rebuildTimer);
         player.destroy();
         pools.clear();
         root.remove();
      },
   };
};
