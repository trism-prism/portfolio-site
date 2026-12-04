/* Footer scene "lantern" (Lantern Hours). The hooded spellblade mascot sits
   on an iron bench under a lantern in a covered stone arcade at night, a mug
   in its hands and its sword leaning on the bench (rounds 75 to 81). Rain
   falls beyond the arches. The set is painted in code on the sprite's own
   pixel grid (paint.ts); the figure is the seated sheet (seated.ts).

   Three layers, back to front:
   - the set: static, repainted only on a resize, a Reduced change or the
     rare draught that dims the flame;
   - the rain: the page's own rain sheets (world/rain.ts), the same tiles,
     speeds and colours, sliding on the compositor and masked to the arch
     openings, so the weather does not change at the footer (Tristan,
     2026-12-02: no downpour after the page's drizzle);
   - the weather: the banners in the breeze and the mug's steam on their own
     canvas, repainted only when one of them moves a pixel;
   - the figure's own canvas: it rests still and raises the mug to the
     viewer when the pointer arrives on it or it is tapped (round 81 removed
     the sip). The steam rises only while it rests.

   Lifecycle: mount builds the DOM and returns. The set is painted from the
   first ResizeObserver callback; once the figure's sheet is in, ctx.ready()
   follows. Weather, the draught and the figure run only while visible and
   not Reduced; Reduced is one composed still. */

import { backingScale } from "@components/mascot/spritePlayer";
import seatedSheet from "@assets/mascot/mugseat.png";
import type { FooterSceneMount } from "../types";
import {
   ART,
   bayer,
   composeLitSteps,
   drawLantern,
   noise,
   paintSetSteps,
   type SceneSet,
} from "./paint";
import { type Clip, clipFrame, SEATED } from "./seated";
import { paintBanner } from "@components/world/paintWorld";
import { RAIN as SHEETS, rainTile } from "@components/world/rain";
import { whenIntroSettled } from "@utils/introState";
import { litRainPool } from "@components/world/litRain";
import "./lantern.css";

const POOL = 72; // the lantern's pool radius, art pixels
const LIT_RAIN_R = 64; // the rain a lantern lights (litRain.ts), art pixels
const REBUILD_MS = 150;
const STEAM_RATE = 0.18; // wisp cycles per second

/* A drop's fill for a colour at a strength, built once and reused: the rain
   asks for the same few hundred every frame (note 6). Same colours as
   before; the cache empties if a long session ever fills it. */
const RGB = new Map<string, number[]>();
const rgb = (c: string) => {
   let v = RGB.get(c);
   if (!v) {
      v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      RGB.set(c, v);
   }
   return v;
};
const FILLS = new Map<string, string>();
const fillOf = (c: string, k: number) => {
   const key = `${c}${k}`;
   let fill = FILLS.get(key);
   if (!fill) {
      const [r, g, b] = rgb(c);
      fill = `rgb(${r * k} ${g * k} ${b * k})`;
      if (FILLS.size > 4096) FILLS.clear();
      FILLS.set(key, fill);
   }
   return fill;
};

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
   // The page's rain, carried on into the arches (world/rain.ts, the same
   // seeds as World.tsx): far and mid sheets, masked to the openings.
   const rain = document.createElement("div");
   rain.className = "ln-rain";
   for (const [sheet, seed] of [
      [SHEETS.far, 7],
      [SHEETS.mid, 19],
   ] as const) {
      const d = document.createElement("div");
      d.style.backgroundImage = `url(${rainTile(sheet, seed)})`;
      d.style.setProperty("--tile", `${sheet.h}px`);
      d.style.setProperty("--fall", `${(sheet.h / sheet.speed).toFixed(3)}s`);
      rain.append(d);
   }
   const figure = document.createElement("div");
   figure.className = "ln-figure";
   // The travelling mascot hands over to this figure (utils/mascotState).
   figure.dataset.mascotSeat = "";
   root.append(view, rain, weather, figure);
   el.append(root);

   const art = document.createElement("canvas");
   const artCtx = art.getContext("2d");
   const viewCtx = view.getContext("2d");
   const weatherCtx = weather.getContext("2d");

   // The figure: its own canvas, drawn from the seated sheet.
   const { frameWidth: fw, frameHeight: fh } = SEATED;
   const body = document.createElement("canvas");
   body.className = "sprite-player";
   body.setAttribute("aria-hidden", "true");
   figure.append(body);
   const bodyCtx = body.getContext("2d");
   const sheet = new Image();
   let alpha: Uint8ClampedArray | null = null; // the sheet's alpha, for the hover
   let clip: Clip = "rest";
   let clipStart = 0; // when the clip began (performance.now())
   let shown = -1; // the sheet frame on the canvas

   let set: SceneSet | null = null;
   let lit: Uint8ClampedArray | null = null;
   let frame: ImageData | null = null;
   let weatherKey = "";
   let backing = 1;
   let shownDim: boolean | null = null;

   const drawFigure = (index: number) => {
      if (!bodyCtx || !sheet.naturalWidth || index === shown) return;
      shown = index;
      bodyCtx.imageSmoothingEnabled = false;
      bodyCtx.clearRect(0, 0, body.width, body.height);
      bodyCtx.drawImage(
         sheet,
         index * fw,
         0,
         fw,
         fh,
         0,
         0,
         fw * backing,
         fh * backing,
      );
   };
   const sizeFigure = () => {
      body.width = fw * backing;
      body.height = fh * backing;
      body.style.width = `${fw * ART}px`;
      body.style.height = `${fh * ART}px`;
      shown = -1;
   };
   const rest = (now: number) => {
      clip = "rest";
      clipStart = now;
   };
   const play = (next: Clip, now: number) => {
      clip = next;
      clipStart = now;
   };
   // Advance the figure's clock; returns whether the mug is in the lap.
   const stepFigure = (now: number) => {
      if (
         clip === "rest" &&
         !idleCheered &&
         !reduced &&
         now - clipStart > 4500
      ) {
         idleCheered = true;
         play("cheers", now);
      }
      let at = clipFrame(clip, now - clipStart);
      if (at.done) {
         rest(now);
         at = clipFrame(clip, 0);
      }
      drawFigure(at.frame);
      return clip === "rest";
   };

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

   // The banners on the bare piers (Tristan, 2026-12-01), in a breeze: four
   // poses each, blown a pixel further per pose toward the foot, drawn on
   // the weather canvas, so they move with the rain's frames.
   let bannerPoses: HTMLCanvasElement[][] = [];
   const BANNER = { len: 110, half: 9 };
   const posesFor = (variant: number) => {
      const art = paintBanner(variant, BANNER.len, BANNER.half);
      return [0, 1, 2, 3].map((pose) => {
         const c = document.createElement("canvas");
         c.width = art.w + 4;
         c.height = art.h;
         const g = c.getContext("2d");
         if (!g) return c;
         const img = g.createImageData(c.width, c.height);
         for (let y = 0; y < art.h; y++) {
            const shift = -Math.round((pose * y) / art.h);
            for (let x = 0; x < art.w; x++) {
               const i = (y * art.w + x) * 4;
               if (!art.data[i + 3]) continue;
               const o = (y * c.width + x + 3 + shift) * 4;
               img.data.set(art.data.subarray(i, i + 4), o);
            }
         }
         g.putImageData(img, 0, 0);
         return c;
      });
   };
   /** How far the breeze has the banner blown, 0 to 3, `phase` seconds in. */
   const breeze = (phase: number) => {
      const p = (phase % 9) / 9;
      const k =
         p < 0.28
            ? p / 0.28
            : p < 0.46
              ? 1 - ((p - 0.28) / 0.18) * 0.3
              : p < 0.74
                ? 0.7 * (1 - (p - 0.46) / 0.28)
                : 0;
      return Math.round(k * 3);
   };

   // The weather: rain beyond the arches and steam from the mug while it rests.
   const paintWeather = (now: number, steam = true) => {
      if (!set || !weatherCtx) return;
      const { layout } = set;
      const { w, h, mug } = layout;
      const t = now / 1000;
      // Where everything is this frame; nothing is drawn unless it moved.
      const poses = layout.bare.map((_, i) =>
         reduced ? 0 : breeze(now / 1000 + i * 1.7),
      );
      const wisps: [number, number][] = [];
      for (let s = 0; steam && s < 3; s++) {
         const phase = reduced ? 0.3 + s * 0.2 : (t * STEAM_RATE + s / 3) % 1;
         if (phase >= 0.85) continue;
         wisps.push([phase, Math.floor(phase * 12)]);
      }
      const drift = reduced ? 0 : Math.floor(t * 0.45 * 8) / 8;
      const key = `${poses.join("")}|${wisps.map(([p, top], s) => `${s}:${top}:${Math.round(p * 10)}`).join(",")}|${drift}|${backing}`;
      if (key === weatherKey) return;
      weatherKey = key;
      weatherCtx.clearRect(0, 0, weather.width, weather.height);
      weatherCtx.imageSmoothingEnabled = false;
      layout.bare.forEach((p, i) => {
         const banner = bannerPoses[i % bannerPoses.length];
         if (!banner) return;
         const pose = banner[poses[i]];
         weatherCtx.drawImage(
            pose,
            (p - BANNER.half - 6) * backing,
            (layout.spring + 4) * backing,
            pose.width * backing,
            pose.height * backing,
         );
      });
      const dot = (x: number, y: number, c: string, k = 1) => {
         if (x < 0 || y < 0 || x >= w || y >= h) return;
         weatherCtx.fillStyle = fillOf(c, k);
         weatherCtx.fillRect(x * backing, y * backing, backing, backing);
      };
      for (let s = 0; steam && s < 3; s++) {
         const phase = reduced ? 0.3 + s * 0.2 : (t * STEAM_RATE + s / 3) % 1;
         const top = mug.y - 1 - Math.floor(phase * 12);
         for (let k = 0; k < 4; k++) {
            const yy = top - k;
            const xx =
               mug.x +
               1 +
               s +
               Math.round(Math.sin(yy * 0.5 + s * 2 + drift) * 1.3);
            if (phase < 0.85 && bayer(xx, yy) < 0.85 - phase * 0.6)
               dot(xx, yy, "#8f98aa");
         }
      }
   };

   const dimAt = (now: number) =>
      !reduced &&
      noise(Math.floor(now / 1000), 0, 9) < 0.04 &&
      now % 1000 < 200;

   // The set is painted in slices of about 8 ms (paint.ts), so building it
   // never stalls a scroll; the last finished set stays up meanwhile.
   const slices = <T>(g: Generator<void, T, void>) =>
      new Promise<T>((resolve) => {
         const step = () => {
            const t0 = performance.now();
            let r = g.next();
            while (!r.done && performance.now() - t0 < 8) r = g.next();
            if (r.done) resolve(r.value);
            else window.setTimeout(step, 0);
         };
         step();
      });
   let building = 0;
   let buildingKey = "";
   const build = async (cssW: number, cssH: number) => {
      const w = Math.ceil(cssW / ART);
      const h = Math.ceil(cssH / ART);
      if (set && set.layout.w === w && set.layout.h === h) {
         // Back at the size on show (A to B to A): a build for B still in
         // flight must not replace it.
         building++;
         buildingKey = "";
         return;
      }
      const key = `${w}x${h}`;
      if (key === buildingKey) return;
      buildingKey = key;
      const token = ++building;
      const nextSet = await slices(paintSetSteps(w, h));
      if (dead || token !== building) return;
      const nextLit = new Uint8ClampedArray(nextSet.base.length);
      await slices(composeLitSteps(nextSet, POOL, nextLit));
      if (dead || token !== building) return;
      buildingKey = "";
      set = nextSet;
      lit = nextLit;
      if (nextSet.layout.bare.length && !bannerPoses.length)
         bannerPoses = [0, 1, 2].map(posesFor);
      art.width = w;
      art.height = h;
      frame = artCtx ? artCtx.createImageData(w, h) : null;
      backing = backingScale(ART, window.devicePixelRatio || 1);
      sizeFigure();
      for (const c of [view, weather]) {
         c.width = w * backing;
         c.height = h * backing;
         c.style.width = `${w * ART}px`;
         c.style.height = `${h * ART}px`;
      }
      const { figure: f } = set.layout;
      figure.style.left = `${f.x * ART}px`;
      figure.style.top = `${f.y * ART}px`;
      // the rain shows only through the openings
      const m = document.createElement("canvas");
      m.width = w;
      m.height = h;
      const mg = m.getContext("2d");
      if (mg) {
         const img = mg.createImageData(w, h);
         for (let i = 0; i < set.opening.length; i++)
            if (set.opening[i]) img.data[i * 4 + 3] = 255;
         mg.putImageData(img, 0, 0);
         const url = `url(${m.toDataURL("image/png")})`;
         rain.style.maskImage = url;
         rain.style.webkitMaskImage = url;
         rain.style.maskSize = `${w * ART}px ${h * ART}px`;
         rain.style.webkitMaskSize = `${w * ART}px ${h * ART}px`;
      }
      weatherKey = "";
      // the rain each lantern lights (litRain.ts), in the openings too
      for (const p of rain.querySelectorAll(".lit-rain")) p.remove();
      rain.append(
         ...set.layout.lanterns.map((l) =>
            litRainPool(l.x * ART, l.y * ART, LIT_RAIN_R),
         ),
      );
      const now = performance.now();
      paintSetLayer(dimAt(now));
      paintWeather(now, clip === "rest");
      drawFigure(clipFrame(clip, reduced ? 0 : now - clipStart).frame);
   };

   // The loop: every display frame while visible and not Reduced.
   let raf = 0;
   const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dim = dimAt(now);
      if (dim !== shownDim) paintSetLayer(dim);
      paintWeather(now, stepFigure(now));
   };
   let idleCheered = false;
   const sync = () => {
      const run = visible && !reduced && !dead && set !== null;
      rain.toggleAttribute("data-running", run);
      if (run && !raf) {
         // Every visit starts at rest, the mug in the lap.
         idleCheered = false;
         rest(performance.now());
         raf = requestAnimationFrame(tick);
      }
      if (!run && raf) {
         cancelAnimationFrame(raf);
         raf = 0;
      }
      if (!run) {
         clip = "rest";
         drawFigure(clipFrame("rest", 0).frame);
      }
   };

   // The pointer on the figure (round 75): it raises the mug to the viewer,
   // once per arrival, only at rest. Its canvas never takes the pointer, so
   // the page under it stays clickable: the hit test reads the sheet's own
   // pixels, with a pixel of slack.
   let over = false;
   const hit = (cx: number, cy: number) => {
      if (!alpha || shown < 0) return false;
      const r = body.getBoundingClientRect();
      const x = Math.floor((cx - r.left) / ART);
      const y = Math.floor((cy - r.top) / ART);
      if (x < -1 || y < -1 || x > fw || y > fh) return false;
      const sw = sheet.naturalWidth;
      for (let dy = -1; dy <= 1; dy++)
         for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= fw || yy >= fh) continue;
            if (alpha[yy * sw + shown * fw + xx] > 0) return true;
         }
      return false;
   };
   const cheers = () => {
      if (!raf || clip !== "rest") return;
      play("cheers", performance.now());
   };
   const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const now = raf !== 0 && hit(e.clientX, e.clientY);
      if (now && !over) cheers();
      over = now;
   };
   const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" && raf && hit(e.clientX, e.clientY))
         cheers();
   };
   document.addEventListener("pointermove", onMove, { passive: true });
   document.addEventListener("pointerdown", onDown, { passive: true });

   let rebuildTimer = 0;
   const observer = new ResizeObserver((entries) => {
      const box = entries.at(-1)?.contentRect;
      if (dead || !box || box.width < 1 || box.height < 1) return;
      if (!set) {
         // off screen below the intro: paint once the intro is over
         void whenIntroSettled()
            .then(() => build(box.width, box.height))
            .then(sync);
         return;
      }
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => {
         void build(box.width, box.height).then(sync);
      }, REBUILD_MS);
   });
   observer.observe(root);

   const loaded = new Promise<void>((done) => {
      // decoded off the main thread first (round 3)
      sheet.onload = () => void sheet.decode().then(done, done);
      sheet.onerror = () => done();
   });
   sheet.src = seatedSheet;
   void loaded.then(() => {
      if (dead) return;
      if (sheet.naturalWidth) {
         const c = document.createElement("canvas");
         c.width = sheet.naturalWidth;
         c.height = sheet.naturalHeight;
         const g = c.getContext("2d", { willReadFrequently: true });
         if (g) {
            g.drawImage(sheet, 0, 0);
            const d = g.getImageData(0, 0, c.width, c.height).data;
            alpha = new Uint8ClampedArray(c.width * c.height);
            for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3];
         }
      }
      shown = -1;
      drawFigure(clipFrame(clip, 0).frame);
      ctx.ready();
   });

   return {
      setReduced: (next) => {
         if (dead || next === reduced) return;
         reduced = next;
         const now = performance.now();
         paintSetLayer(dimAt(now));
         sync();
         paintWeather(now, clip === "rest");
      },
      setVisible: (next) => {
         if (dead || next === visible) return;
         visible = next;
         sync();
      },
      destroy: () => {
         if (dead) return;
         dead = true;
         sync();
         observer.disconnect();
         window.clearTimeout(rebuildTimer);
         document.removeEventListener("pointermove", onMove);
         document.removeEventListener("pointerdown", onDown);
         sheet.onload = null;
         sheet.onerror = null;
         root.remove();
      },
   };
};
