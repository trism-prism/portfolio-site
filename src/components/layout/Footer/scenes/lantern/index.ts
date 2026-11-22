/* Footer scene "lantern" (Lantern Hours). The hooded spellblade mascot
   stands in a covered stone arcade at night, in front of a dark arch, beside
   a pier that carries a lantern. Rain falls beyond the arches. The set is
   painted in code on the sprite's own pixel grid (paint.ts). The mascot is
   the approved idle loop (tools/facet, exported by
   tools/facet/export_site.py).

   Motion is slow and quiet: rain, steam from the mug, and now and then a
   draught that dims the flame. (Review round 2: slower; the email-control
   twist was dropped.)

   Lifecycle: mount builds the DOM and returns. The set is painted from the
   first ResizeObserver callback; once the sprite's sheet is in, ctx.ready()
   follows. The set animates at FPS only while visible and not Reduced;
   Reduced is one composed still. */

import { backingScale, createSpritePlayer } from "@components/mascot/spritePlayer";
import idleSheet from "@assets/mascot/idle.png";
import sheets from "@assets/mascot/sheets.json";
import type { FooterSceneMount } from "../types";
import { ART, bayer, composeLit, drawLantern, levelAt, noise, paintSet, type SceneSet } from "./paint";
import "./lantern.css";

const FPS = 12;
const POOL = 72; // the lantern's pool radius, art pixels
const REBUILD_MS = 150;
const RAIN_DENSITY = 1 / 260; // drops per opening pixel
const RAIN_SPEED = [38, 60]; // art pixels per second
const STEAM_RATE = 0.32; // wisp cycles per second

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
   let lit: Uint8ClampedArray | null = null;
   let frame: ImageData | null = null;
   let drops: Drop[] = [];
   let backing = 1;

   const paint = (now: number) => {
      if (!set || !lit || !frame || !artCtx || !viewCtx) return;
      const { layout, opening } = set;
      const { w, h, lantern, mug } = layout;
      const px = frame.data;
      px.set(lit);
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
         const span = layout.floor + 12;
         for (const d of drops) {
            const y = Math.floor((d.y0 + d.v * t) % span) - 6;
            for (let k = 0; k < 4; k++) {
               const yy = y + k;
               const xx = d.x + Math.floor(yy * 0.08);
               if (yy < 0 || yy >= h || xx < 0 || xx >= w || !opening[yy * w + xx]) continue;
               const lvl = levelAt(xx, yy, lantern.x, lantern.y, POOL);
               put(xx, yy, lvl <= 1 ? "#9fb2cc" : lvl <= 3 ? "#5a6a86" : "#2a3854");
            }
         }
      }
      // Steam from the mug: three slow wisps (one still wisp in Reduced).
      for (let s = 0; s < 3; s++) {
         const phase = reduced ? 0.3 + s * 0.2 : (t * STEAM_RATE + s / 3) % 1;
         const top = mug.y - 1 - Math.floor(phase * 12);
         for (let k = 0; k < 4; k++) {
            const yy = top - k;
            const xx = mug.x + 1 + s + Math.round(Math.sin(yy * 0.5 + s * 2 + (reduced ? 0 : t * 0.8)) * 1.3);
            if (phase < 0.85 && bayer(xx, yy) < 0.85 - phase * 0.6) put(xx, yy, "#8f98aa");
         }
      }
      // Now and then a draught dims the flame for a moment.
      const second = Math.floor(now / 1000);
      const dim = !reduced && noise(second, 0, 9) < 0.04 && now % 1000 < 200;
      drawLantern(put, layout, dim);
      artCtx.putImageData(frame, 0, 0);
      viewCtx.imageSmoothingEnabled = false;
      viewCtx.drawImage(art, 0, 0, w * backing, h * backing);
   };

   const build = (cssW: number, cssH: number) => {
      const w = Math.ceil(cssW / ART);
      const h = Math.ceil(cssH / ART);
      if (set && set.layout.w === w && set.layout.h === h) return;
      set = paintSet(w, h);
      lit = new Uint8ClampedArray(set.base.length);
      composeLit(set, POOL, lit);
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
      let open = 0;
      for (const v of set.opening) open += v;
      drops = Array.from({ length: Math.round(open * RAIN_DENSITY) }, (_, i) => ({
         x: Math.floor(noise(i, 1, 7) * w),
         y0: noise(i, 2, 7) * h,
         v: RAIN_SPEED[0] + noise(i, 3, 7) * (RAIN_SPEED[1] - RAIN_SPEED[0]),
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

   return {
      setReduced: (next) => {
         if (dead || next === reduced) return;
         reduced = next;
         player.setReduced(next);
         paint(performance.now());
         sync();
      },
      setVisible: (next) => {
         if (dead || next === visible) return;
         visible = next;
         player.setPlaying(next);
         sync();
      },
      destroy: () => {
         if (dead) return;
         dead = true;
         sync();
         observer.disconnect();
         window.clearTimeout(rebuildTimer);
         player.destroy();
         root.remove();
      },
   };
};
