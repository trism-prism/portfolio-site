/* Facet's crystal platform (architecture spec, round 5: B1): where Facet
   stands to cast at the start of the intro. A thin deck built of their
   prism magic in clean faceted segments, bevelled, both ends cut, a
   shallow faceted keel under its middle and motes drifting below it: the
   spell holds it up, so it goes wherever Facet starts, beside the name or
   under it on phones (Tristan, 2026-12-02: no fixing to the wall). The
   spell's palette, not the stone's. It is there when the night lifts and dissolves in
   Facet's own spell (spell.ts) a few seconds after Facet has crossed to
   the T. Only when the intro plays; never in Reduced.

   The painters are pure (art px = CSS px); the controller owns one canvas. */

import { make, put, type Canvas, type RGB } from "@components/world/paintWorld";
import { drawSpelled, PAD } from "@components/mascot/spell";
import { backingScale } from "@components/mascot/spritePlayer";
import { bayer } from "./stone";
import { towerW } from "./arch/world";

/** Rows of the art above the deck's top. */
export const PLATFORM_TOP = 2;
const H = 28; // rows below the deck's top
/** The left tower's inner face, which Facet's start keeps clear of, in a
    page `vw` wide. */
export const heroWall = (vw: number) => towerW(vw);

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
   // the deck: a lit top face, the front in segments, a dark underside,
   // both ends cut
   for (let x = 0; x < w; x++) {
      const end = Math.min(x, w - 1 - x);
      const seam = x > 2 && x < w - 3 && (x - 2) % seg === 0;
      const top = iri(x, deck, VIO[4], CYA[4], 0);
      const face = iri(x, deck + 2, CYA[2], VIO[3], 1.4);
      if (end >= 1)
         put(c, x, deck - 1, seam ? scc(top, 0.85) : mixc(top, WHITE, 0.18));
      if (end >= 1) put(c, x, deck, end < 2 ? CYA[4] : top);
      for (let y = deck + 1; y < deck + 4; y++)
         if (end >= 1 || y < deck + 3)
            put(
               c,
               x,
               y,
               end < 3 ? mixc(face, WHITE, 0.2) : seam ? scc(face, 0.78) : face,
            );
      // the keel: a shallow faceted point under the middle, the spell's
      // own make, nothing it hangs from
      const depth = Math.round(
         Math.max(0, 1 - Math.abs(x - w / 2) / (w / 2)) * 9,
      );
      for (let k = 0; k <= depth; k++)
         put(
            c,
            x,
            deck + 4 + k,
            k === depth
               ? VIO[1]
               : x < w / 2
                 ? VIO[2]
                 : mixc(VIO[2], CYA[2], 0.5),
         );
   }
   // a few motes drifting under it
   for (const [mx, my, col] of [
      [0.3, 16, CYA[4]],
      [0.55, 20, VIO[4]],
      [0.7, 15, CYA[3]],
      [0.42, 24, VIO[3]],
   ] as const)
      put(c, Math.round(w * mx), deck + my, col);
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
