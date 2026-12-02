/* Facet's crystal platform (architecture spec, round 5: B1): where Facet
   stands to cast at the start of the intro. A thin deck built of their
   prism magic in clean faceted segments, bevelled, its end cut square,
   carried on one faceted strut back to a crystal mounting plate on the
   hero's pier (a small rune on the plate): something set there for the
   purpose, to be taken away. The spell's palette, not the stone's. It is
   there when the night lifts and dissolves in Facet's own spell (spell.ts)
   a few seconds after Facet has crossed to the T. Only when the intro
   plays; never in Reduced. The pier (paintPier) stays: it is the city's.

   The painters are pure (art px = CSS px); the controller owns one canvas. */

import { make, put, type Canvas, type RGB } from "@components/world/paintWorld";
import { drawSpelled, PAD } from "@components/mascot/spell";
import { backingScale } from "@components/mascot/spritePlayer";
import { bayer } from "./stone";
import { NEAR, ashlar, rustic } from "./arch/kit";
import { towerW } from "./arch/world";

/** Rows of the art above the deck's top (the mounting plate). */
export const PLATFORM_TOP = 8;
const H = 32; // rows below the deck's top
/** The hero's pier: page-layer masonry against the left tower's face. */
export const PIER_W = 36;
/** The pier's face, where the platform is fixed, in a page `vw` wide. */
export const heroWall = (vw: number) => towerW(vw) + PIER_W;

const hexc = (h: string): RGB => [
   parseInt(h.slice(1, 3), 16),
   parseInt(h.slice(3, 5), 16),
   parseInt(h.slice(5, 7), 16),
];
const VIO = [
   "#1c1640",
   "#2a2160",
   "#46378a",
   "#6a58c0",
   "#ac67f4",
   "#d1befb",
].map(hexc);
const CYA = [
   "#08263a",
   "#0b3c52",
   "#12708f",
   "#2a9cc0",
   "#04c6f3",
   "#a8ecfb",
].map(hexc);
const WHITE = hexc("#f1f8fb");
const mixc = (a: RGB, b: RGB, t: number): RGB => [
   Math.round(a[0] + (b[0] - a[0]) * t),
   Math.round(a[1] + (b[1] - a[1]) * t),
   Math.round(a[2] + (b[2] - a[2]) * t),
];
const scc = (c: RGB, k: number): RGB => [
   Math.round(c[0] * k),
   Math.round(c[1] * k),
   Math.round(c[2] * k),
];

/** The deck `w` px long from the wall: rows from -PLATFORM_TOP (row 0 of
    the canvas) to H below the deck's top. */
export const paintCrystalPlatform = (w: number): Canvas => {
   const T = PLATFORM_TOP;
   const c = make(w + 1, T + H);
   const deck = T;
   const seg = 24;
   // the iridescence: two of the spell's colours, shifting slowly along it
   const iri = (x: number, y: number, a: RGB, b: RGB, phase: number) => {
      const t = 0.5 + 0.5 * Math.sin((x / w) * 3.4 + phase);
      return mixc(
         a,
         b,
         Math.min(1, Math.floor(t * 2 + bayer(x, y) * 0.999) / 2),
      );
   };
   // the mounting plate, flat on the pier's face, chamfered
   const py0 = deck - 7;
   const py1 = deck + 30;
   for (let y = py0; y < py1; y++)
      for (let i = 0; i < 3; i++) {
         const ch =
            (y - py0 < 2 && i > y - py0) ||
            (py1 - 1 - y < 2 && i > py1 - 1 - y);
         if (ch) continue;
         put(
            c,
            i,
            y,
            i === 0 ? VIO[2] : i === 1 ? mixc(VIO[3], CYA[3], 0.5) : VIO[1],
         );
      }
   const ry = Math.round((deck + 4 + py1) / 2) + 2;
   put(c, 1, ry - 1, CYA[4]);
   put(c, 0, ry, CYA[3]);
   put(c, 2, ry, CYA[3]);
   put(c, 1, ry + 1, CYA[4]);
   put(c, 1, ry, WHITE);
   // the deck: a lit top face, the front in segments, a dark underside
   for (let x = 3; x < w; x++) {
      const end = w - 1 - x;
      const seam = (x - 3) % seg === 0 && x > 3;
      const top = iri(x, deck, VIO[4], CYA[4], 0);
      const face = iri(x, deck + 2, CYA[2], VIO[3], 1.4);
      if (end >= 1)
         put(c, x, deck - 1, seam ? scc(top, 0.85) : mixc(top, WHITE, 0.18));
      put(c, x, deck, end < 1 ? CYA[4] : top);
      for (let y = deck + 1; y < deck + 4; y++)
         put(
            c,
            x,
            y,
            end < 2 ? mixc(face, WHITE, 0.2) : seam ? scc(face, 0.78) : face,
         );
      put(c, x, deck + 4, end < 1 ? VIO[2] : VIO[1]);
   }
   // the strut, from the plate's foot up under the deck's middle
   const x0 = 3;
   const y0 = deck + 25;
   const x1 = Math.round(w * 0.52);
   const y1 = deck + 5;
   const n = Math.max(1, x1 - x0);
   for (let i = 0; i <= n; i++) {
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      put(c, x0 + i, y, CYA[3]);
      put(c, x0 + i, y + 1, VIO[2]);
      put(c, x0 + i, y + 2, VIO[1]);
   }
   return c;
};

/** The hero's pier, `h` rows: a rusticated foot, dressed stone above, lit
    on its open side, a moulded cap and a small pyramid on top. */
export const paintPier = (h: number): Canvas => {
   const w = PIER_W + 4;
   const c = make(w, h);
   const s = NEAR;
   const capH = 16;
   for (let y = capH; y < h; y++)
      for (let x = 2; x < w - 2; x++) {
         let col: RGB =
            y > h - 120 ? rustic(s, x, y, 18, 9) : ashlar(s, x, y, 7, 12, 6);
         if (x === w - 3) col = s.lit;
         else if (x === w - 4) col = mixc(s.lit, col, 0.5);
         else if (x === 2) col = s.shade;
         put(c, x, y, col);
      }
   for (const [y, col] of [
      [capH, s.blockTop],
      [capH + 1, s.block],
      [capH + 2, s.blockUnder],
   ] as const)
      for (let x = 0; x < w; x++) put(c, x, y, col);
   for (let y = 0; y < capH; y++) {
      const hw = ((w - 8) / 2) * (y / capH);
      for (let x = Math.floor(w / 2 - hw); x <= Math.ceil(w / 2 + hw); x++)
         put(c, x, y, x < w / 2 ? s.ring[1] : s.ring[0]);
   }
   return c;
};

/** Facet's platform on `canvas`: placed and painted by `place`, dissolved
    in the teleport's spell by `dissolve`, gone after. */
export const createCrystalPlatform = (canvas: HTMLCanvasElement) => {
   let art: Canvas | null = null;
   let gone = false;
   let timer = 0;
   let raf = 0;
   let key = "";

   const render = (t: number) => {
      if (!art) return;
      const g = canvas.getContext("2d");
      if (!g) return;
      const w = art.w + PAD.l + PAD.r;
      const h = art.h + PAD.t + PAD.b;
      const stage = { data: new Uint8ClampedArray(w * h * 4), w, h };
      const a = art;
      drawSpelled(
         stage,
         new Uint8Array(w * h),
         {
            w: a.w,
            h: a.h,
            x: PAD.l,
            y: PAD.t,
            sweep: a.h,
            sweepAt: 0,
            index: (x, y) => (y * a.w + x) * 4,
            alpha: a.data,
            pick: () => a.data,
         },
         t < 0 ? { kind: "none", t: 0 } : { kind: "vanish", t },
      );
      const s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      s.getContext("2d")?.putImageData(new ImageData(stage.data, w, h), 0, 0);
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(s, 0, 0, canvas.width, canvas.height);
   };

   return {
      /** Puts the deck's top at (left, deck) in the hero, `w` long. */
      place: (left: number, deck: number, w: number) => {
         if (gone) return;
         const k = `${left}:${deck}:${w}`;
         if (k === key) return;
         key = k;
         art = paintCrystalPlatform(w);
         const cw = art.w + PAD.l + PAD.r;
         const ch = art.h + PAD.t + PAD.b;
         const b = backingScale(1, window.devicePixelRatio || 1);
         canvas.width = cw * b;
         canvas.height = ch * b;
         canvas.style.width = `${cw}px`;
         canvas.style.height = `${ch}px`;
         canvas.style.left = `${left - PAD.l}px`;
         canvas.style.top = `${deck - PLATFORM_TOP - PAD.t}px`;
         canvas.hidden = false;
         render(-1);
      },
      /** Dissolves it after `delay` ms, over `ms`, once. */
      dissolve: (delay: number, ms: number) => {
         if (gone || timer) return;
         timer = window.setTimeout(() => {
            const t0 = performance.now();
            const step = (now: number) => {
               const t = (now - t0) / ms;
               if (t >= 1) {
                  gone = true;
                  canvas.hidden = true;
                  return;
               }
               render(t);
               raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
         }, delay);
      },
      /** Gone at once (no intro, or Reduced). */
      remove: () => {
         gone = true;
         canvas.hidden = true;
      },
      destroy: () => {
         window.clearTimeout(timer);
         cancelAnimationFrame(raf);
      },
   };
};
