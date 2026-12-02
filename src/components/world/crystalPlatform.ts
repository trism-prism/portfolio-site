/* Facet's crystal platform (Tristan, 2026-12-02): where Facet stands to
   cast at the start of the intro, an amethyst construct of their prism
   magic built against the left tower's face (the page's edge on phones):
   a faceted deck braced by a crystal strut down to the wall, shards
   driven into the stone at both roots, shards hanging under the deck.
   Angular and two-toned, its lit faces shifting through the prism's cyan
   and rose. It is there when the night lifts and dissolves in Facet's own
   spell (spell.ts) a few seconds after Facet has crossed to the T. Only
   when the intro plays; never in Reduced.

   The painter is pure (art px = CSS px); the controller owns one canvas. */

import { make, put, type Canvas, type RGB } from "@components/world/paintWorld";
import { drawSpelled, PAD } from "@components/mascot/spell";
import { backingScale } from "@components/mascot/spritePlayer";

/** Rows of crystal above the deck (the roots' spars rise past it). */
export const PLATFORM_TOP = 14;
const H = 80; // rows below the deck's top

const hexc = (h: string): RGB => [
   parseInt(h.slice(1, 3), 16),
   parseInt(h.slice(3, 5), 16),
   parseInt(h.slice(5, 7), 16),
];
const DEEP = hexc("#221043");
const SHADE = [hexc("#4a2683"), hexc("#3c2072")];
// the lit faces: amethyst, shifting into the prism's cyan and rose
const LIT = [hexc("#9466e0"), hexc("#7c9ef0"), hexc("#c38ade")];
const MID = [hexc("#6a3db2"), hexc("#5a4cc0")];
const PALE = hexc("#d9c6ff");
const RIM = [hexc("#9fe6fb"), hexc("#e6d8ff"), hexc("#f6c6d6")];
const WHITE = hexc("#f1f8fb");
const CORE = hexc("#04c6f3");

type Pt = readonly [number, number];

/** Fills a convex polygon, two-toned along `split` (a point and a
    direction): one side lit, the other in shade. */
const shard = (
   c: Canvas,
   pts: readonly Pt[],
   split: { at: Pt; dir: Pt },
   depth = 0,
) => {
   const xs = pts.map((p) => p[0]);
   const ys = pts.map((p) => p[1]);
   const inside = (x: number, y: number) => {
      let sign = 0;
      for (let i = 0; i < pts.length; i++) {
         const [ax, ay] = pts[i];
         const [bx, by] = pts[(i + 1) % pts.length];
         const cr = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
         if (cr === 0) continue;
         const s = cr > 0 ? 1 : -1;
         if (sign === 0) sign = s;
         else if (s !== sign) return false;
      }
      return true;
   };
   for (
      let y = Math.floor(Math.min(...ys));
      y <= Math.ceil(Math.max(...ys));
      y++
   )
      for (
         let x = Math.floor(Math.min(...xs));
         x <= Math.ceil(Math.max(...xs));
         x++
      ) {
         if (!inside(x + 0.5, y + 0.5)) continue;
         const side =
            split.dir[0] * (y + 0.5 - split.at[1]) -
            split.dir[1] * (x + 0.5 - split.at[0]);
         const band = ((x + y * 2) >> 3) % 3;
         const col =
            side < -0.5
               ? depth
                  ? MID[band % 2]
                  : LIT[band]
               : side <= 0.5
                 ? PALE
                 : SHADE[(x >> 2) % 2];
         put(c, x, y, col);
      }
};

const seeded = (seed: number) => {
   let s = seed;
   return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
   };
};

/** The platform for a deck `w` px long from the wall: rows from
    -PLATFORM_TOP (row 0 of the canvas) to H below the deck's top. */
export const paintCrystalPlatform = (w: number): Canvas => {
   const T = PLATFORM_TOP;
   const c = make(w + 2, T + H);
   const rnd = seeded(29 + w);
   // The deck: a slab 14 px thick at the wall, 8 at its point, a lit top
   // face (3 rows) over a front face cut in facets.
   const deckBottom = (x: number) => T + 14 - Math.round((6 * x) / w);
   // the brace: from under the deck's middle down to the wall, 8 px thick
   const bx = Math.min(Math.round(w * 0.5), 92);
   const footY = T + Math.min(H - 14, 22 + Math.round(bx * 0.45));
   shard(
      c,
      [
         [bx - 8, deckBottom(bx) - 2],
         [bx + 2, deckBottom(bx) - 2],
         [7, footY + 5],
         [0, footY - 4],
      ],
      { at: [bx - 3, deckBottom(bx)], dir: [-bx, footY - deckBottom(bx)] },
      1,
   );
   // crystals hanging under the deck in clusters of two or three, leaning,
   // longest at the wall and over the brace
   const clusters = [
      Math.round(w * 0.16),
      Math.round(w * 0.42),
      Math.round(w * 0.68),
      Math.round(w * 0.86),
   ];
   clusters.forEach((cx, i) => {
      const n = 2 + (i % 2);
      for (let k = 0; k < n; k++) {
         const x = cx + (k - 1) * 6 + Math.round(rnd() * 2);
         const yb = deckBottom(x) - 2;
         const len = Math.round(
            (i === 0 ? 16 : i === 3 ? 7 : 11) * (k === 1 ? 1 : 0.6) + rnd() * 4,
         );
         const lean = Math.round((k - 1) * 3 + (rnd() - 0.5) * 3);
         const half = 3 + (k === 1 ? 1 : 0);
         const tip: Pt = [x + lean, yb + len];
         shard(c, [[x - half, yb], [x + half, yb], tip], {
            at: tip,
            dir: [-lean, -len],
         });
      }
   });
   // the slab itself
   shard(
      c,
      [
         [0, T],
         [w - 10, T],
         [w + 1, T + 3],
         [w - 8, deckBottom(w) + 1],
         [0, deckBottom(0)],
      ],
      { at: [0, T + 3], dir: [w, 0] },
   );
   // its front face, cut in facets: alternating planes, each a slant
   for (let x = 0; x < w - 4; x++)
      for (let y = T + 3; y < deckBottom(x); y++) {
         if (!c.data[(y * c.w + x) * 4 + 3]) continue;
         const plane = Math.floor((x + (y - T) * 1.6) / 18) % 3;
         put(c, x, y, plane === 0 ? MID[0] : plane === 1 ? SHADE[0] : LIT[0]);
      }
   // the top face: lit, in the prism's sheen
   for (let x = 0; x < w - 8; x++)
      for (let y = T; y < T + 3; y++) put(c, x, y, LIT[Math.floor(x / 11) % 3]);
   // the roots: a cluster of spars driven into the stone where the deck
   // meets the wall (rising past it) and where the brace does
   const spars: [Pt, Pt, Pt][] = [
      [
         [0, T + 6],
         [9, T - 13],
         [13, T + 4],
      ],
      [
         [0, T + 2],
         [3, T - 9],
         [7, T + 2],
      ],
      [
         [0, T + 12],
         [15, T - 4],
         [11, T + 12],
      ],
      [
         [0, T + 14],
         [16, T + 22],
         [3, T + 20],
      ],
      [
         [0, footY - 8],
         [14, footY - 18],
         [9, footY + 1],
      ],
      [
         [0, footY - 2],
         [7, footY - 12],
         [5, footY + 4],
      ],
      [
         [0, footY + 2],
         [12, footY + 8],
         [2, footY + 9],
      ],
   ];
   for (const [a, tip, b] of spars)
      shard(c, [a, tip, b], { at: tip, dir: [a[0] - tip[0], a[1] - tip[1]] });

   // the edges: a lit rim where the crystal faces up (the deck's top in the
   // prism's colours), its own darkest violet where it faces down
   const src = new Uint8ClampedArray(c.data);
   const opaque = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < c.w && y < c.h && src[(y * c.w + x) * 4 + 3] > 0;
   for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
         if (!opaque(x, y)) continue;
         if (!opaque(x, y - 1)) put(c, x, y, RIM[Math.floor(x / 6) % 3]);
         else if (!opaque(x, y + 1) || !opaque(x + 1, y)) put(c, x, y, DEEP);
      }
   // a few glints and a cold core in the thickest crystal
   for (const [gx, gy] of [
      [Math.round(w * 0.3), T + 1],
      [Math.round(w * 0.72), T + 1],
      [8, T - 8],
   ] as Pt[]) {
      put(c, gx, gy, WHITE);
      put(c, gx + 1, gy, PALE);
      put(c, gx, gy + 1, PALE);
   }
   // a cold light inside the thickest crystal
   for (let x = 10; x < Math.min(w - 24, 70); x += 15) {
      put(c, x, T + 7, CORE);
      put(c, x + 1, T + 7, RIM[0]);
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
