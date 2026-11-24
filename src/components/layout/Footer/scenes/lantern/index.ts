/* Footer scene "lantern" (Lantern Hours). The hooded spellblade mascot
   stands in a covered stone arcade at night, in front of a dark arch, beside
   a pier that carries a lantern. Rain falls beyond the arches. The set is
   painted in code on the sprite's own pixel grid (paint.ts). The mascot is
   the approved idle loop (tools/facet, exported by
   tools/facet/export_site.py).

   Three layers, back to front:
   - the set: static, repainted only on a resize, a Reduced change or the
     rare draught that dims the flame;
   - the weather: rain and steam on their own canvas, redrawn every display
     frame so drops move a pixel at a time (review round 2: smooth, not
     stepped);
   - the mascot's own canvas.

   Lifecycle: mount builds the DOM and returns. The set is painted from the
   first ResizeObserver callback; once the sprite's sheet is in, ctx.ready()
   follows. Weather and the draught run only while visible and not Reduced;
   Reduced is one composed still. */

import {
   backingScale,
   createSpritePlayer,
} from "@components/mascot/spritePlayer";
import idleSheet from "@assets/mascot/idle.png";
import sheets from "@assets/mascot/sheets.json";
import type { FooterSceneMount } from "../types";
import {
   ambientAt,
   ART,
   bayer,
   composeLit,
   drawLantern,
   levelAt,
   noise,
   paintSet,
   type SceneSet,
} from "./paint";
import "./lantern.css";

const POOL = 72; // the lantern's pool radius, art pixels
const REBUILD_MS = 150;
const RAIN_DENSITY = 1 / 260; // drops per opening pixel
const RAIN_SPEED = [38, 60]; // art pixels per second
const STEAM_RATE = 0.18; // wisp cycles per second
const RAIN = ["#9fb2cc", "#5a6a86", "#2a3854"]; // in the pool, at its edge, in the night

interface Drop {
   x: number;
   y0: number;
   v: number;
}

const rgb = (c: string) =>
   [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

export const mount: FooterSceneMount<"lantern"> = (el, ctx) => {
   let reduced = ctx.reduced;
   let visible = false;
   let dead = false;

   const root = document.createElement("div");
   root.className = "ln-scene";
   root.setAttribute("aria-hidden", "true");
   const view = document.createElement("canvas");
   view.className = "ln-set";
   const weather = document.createElement("canvas");
   weather.className = "ln-set ln-weather";
   const figure = document.createElement("div");
   figure.className = "ln-figure";
   root.append(view, weather, figure);
   el.append(root);

   const art = document.createElement("canvas");
   const artCtx = art.getContext("2d");
   const viewCtx = view.getContext("2d");
   const weatherCtx = weather.getContext("2d");

   const { frameWidth, frameHeight, loops } = sheets;
   const player = createSpritePlayer(
      {
         src: idleSheet,
         frameWidth,
         frameHeight,
         frames: loops.idle.frames,
         fps: loops.idle.fps,
      },
      { scale: ART },
   );
   player.setReduced(reduced);
   figure.append(player.canvas);

   let set: SceneSet | null = null;
   let lit: Uint8ClampedArray | null = null;
   let frame: ImageData | null = null;
   let drops: Drop[] = [];
   let backing = 1;
   let shownDim: boolean | null = null;

   // The set: the lit composite and the lantern, flame lit or dimmed.
   const paintSetLayer = (dim: boolean) => {
      if (!set || !lit || !frame || !artCtx || !viewCtx) return;
      shownDim = dim;
      const { w, h } = set.layout;
      const px = frame.data;
      px.set(lit);
      drawLantern(
         (x, y, c) => {
            if (x < 0 || y < 0 || x >= w || y >= h) return;
            const i = (y * w + x) * 4;
            const [r, g, b] = rgb(c);
            px[i] = r;
            px[i + 1] = g;
            px[i + 2] = b;
         },
         set.layout,
         dim,
      );
      artCtx.putImageData(frame, 0, 0);
      viewCtx.imageSmoothingEnabled = false;
      viewCtx.drawImage(art, 0, 0, w * backing, h * backing);
   };

   // The weather: rain beyond the arches and steam from the mug.
   const paintWeather = (now: number) => {
      if (!set || !weatherCtx) return;
      const { layout, opening } = set;
      const { w, h, lantern, mug } = layout;
      weatherCtx.clearRect(0, 0, weather.width, weather.height);
      const dot = (x: number, y: number, c: string, k = 1) => {
         if (x < 0 || y < 0 || x >= w || y >= h) return;
         const [r, g, b] = rgb(c);
         weatherCtx.fillStyle = `rgb(${r * k} ${g * k} ${b * k})`;
         weatherCtx.fillRect(x * backing, y * backing, backing, backing);
      };
      const t = now / 1000;
      if (!reduced) {
         const span = layout.floor + 12;
         for (const d of drops) {
            const y = Math.floor((d.y0 + d.v * t) % span) - 6;
            for (let k = 0; k < 4; k++) {
               const yy = y + k;
               const xx = d.x + Math.floor(yy * 0.08);
               if (
                  yy < 0 ||
                  yy >= h ||
                  xx < 0 ||
                  xx >= w ||
                  !opening[yy * w + xx]
               )
                  continue;
               const lvl = levelAt(xx, yy, lantern.x, lantern.y, POOL);
               dot(
                  xx,
                  yy,
                  lvl <= 1 ? RAIN[0] : lvl <= 3 ? RAIN[1] : RAIN[2],
                  ambientAt(layout, xx, yy),
               );
            }
         }
      }
      for (let s = 0; s < 3; s++) {
         const phase = reduced ? 0.3 + s * 0.2 : (t * STEAM_RATE + s / 3) % 1;
         const top = mug.y - 1 - Math.floor(phase * 12);
         for (let k = 0; k < 4; k++) {
            const yy = top - k;
            const xx =
               mug.x +
               1 +
               s +
               Math.round(
                  Math.sin(yy * 0.5 + s * 2 + (reduced ? 0 : t * 0.45)) * 1.3,
               );
            if (phase < 0.85 && bayer(xx, yy) < 0.85 - phase * 0.6)
               dot(xx, yy, "#8f98aa");
         }
      }
   };

   const dimAt = (now: number) =>
      !reduced &&
      noise(Math.floor(now / 1000), 0, 9) < 0.04 &&
      now % 1000 < 200;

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
      for (const c of [view, weather]) {
         c.width = w * backing;
         c.height = h * backing;
         c.style.width = `${w * ART}px`;
         c.style.height = `${h * ART}px`;
      }
      const { figure: f } = set.layout;
      figure.style.left = `${f.x * ART}px`;
      figure.style.top = `${f.y * ART}px`;
      let open = 0;
      for (const v of set.opening) open += v;
      drops = Array.from(
         { length: Math.round(open * RAIN_DENSITY) },
         (_, i) => ({
            x: Math.floor(noise(i, 1, 7) * w),
            y0: noise(i, 2, 7) * h,
            v: RAIN_SPEED[0] + noise(i, 3, 7) * (RAIN_SPEED[1] - RAIN_SPEED[0]),
         }),
      );
      const now = performance.now();
      paintSetLayer(dimAt(now));
      paintWeather(now);
   };

   // The loop: every display frame while visible and not Reduced.
   let raf = 0;
   const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dim = dimAt(now);
      if (dim !== shownDim) paintSetLayer(dim);
      paintWeather(now);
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
         const now = performance.now();
         paintSetLayer(dimAt(now));
         paintWeather(now);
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
