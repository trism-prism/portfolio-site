/* The architecture's pixel kit (architecture spec, round 5): a small sync
   canvas and the masonry, arches, lights and crowns the page's structures
   (sections.ts), the world's layers and the mood board share. Pure: it
   only fills arrays. Colours are the cloister's stone (stone.ts), the
   lantern's iron and glass (lanternArt.ts). */

import { C, LIGHT, bayer, hex, noise, relight, type Tint } from "../stone";
import { LANTERN_MAP, drawLanternBody } from "@components/lantern/lanternArt";

export type RGB = readonly [number, number, number];

/** A canvas of RGBA pixels with a tag per pixel (what drew it). */
export interface Px {
   w: number;
   h: number;
   data: Uint8ClampedArray;
   tag: Uint8Array;
}

export const TAG = {
   none: 0,
   course: 2,
   glass: 3,
   light: 4,
   bench: 5,
   crystal: 6,
   inset: 7,
} as const;

export const px = (w: number, h: number): Px => ({
   w,
   h,
   data: new Uint8ClampedArray(w * h * 4),
   tag: new Uint8Array(w * h),
});

export const set = (p: Px, x: number, y: number, c: RGB, tag?: number) => {
   x = Math.round(x);
   y = Math.round(y);
   if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
   const i = (y * p.w + x) * 4;
   p.data[i] = c[0];
   p.data[i + 1] = c[1];
   p.data[i + 2] = c[2];
   p.data[i + 3] = 255;
   if (tag !== undefined) p.tag[y * p.w + x] = tag;
};

export const get = (p: Px, x: number, y: number): RGB | null => {
   if (x < 0 || y < 0 || x >= p.w || y >= p.h) return null;
   const i = (y * p.w + x) * 4;
   return p.data[i + 3] ? [p.data[i], p.data[i + 1], p.data[i + 2]] : null;
};

export const clearPx = (p: Px, x: number, y: number) => {
   if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
   p.data[(y * p.w + x) * 4 + 3] = 0;
   p.tag[y * p.w + x] = 0;
};

export const sc = (c: RGB, k: number): RGB => [
   Math.round(c[0] * k),
   Math.round(c[1] * k),
   Math.round(c[2] * k),
];
export const mix = (a: RGB, b: RGB, t: number): RGB => [
   Math.round(a[0] + (b[0] - a[0]) * t),
   Math.round(a[1] + (b[1] - a[1]) * t),
   Math.round(a[2] + (b[2] - a[2]) * t),
];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const rng = (seed: number) => {
   let s = seed;
   return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
   };
};
const hx = (h: string): RGB => hex(h) as unknown as RGB;

/* ---- stone at a depth ---- */
export const stoneAt = (k: number) => {
   const f = (h: string) => sc(hx(h), k);
   return {
      stone: C.stone.map(f),
      joint: f(C.joint),
      ring: C.ring.map(f),
      ringJoint: f(C.ringJoint),
      soffit: f(C.soffit),
      reveal: f(C.reveal),
      lit: f(C.pierLit),
      shade: f(C.pierShade),
      block: f(C.block),
      blockTop: f(C.blockTop),
      blockUnder: f(C.blockUnder),
      plinth: f(C.plinth),
      slab: C.slab.map(f),
      slabJoint: f(C.slabJoint),
      slabEdge: f(C.slabEdge),
   };
};
export type Stone = ReturnType<typeof stoneAt>;
export const NEAR = stoneAt(1);
export const MID = stoneAt(0.66);

export const SKY: RGB[] = [
   "#070a12",
   "#080c15",
   "#0a0f1a",
   "#0b111e",
   "#0d1423",
].map(hx);
export const FOG = hx("#0c1220");
export const FAR = {
   a: { body: hx("#0e1422"), rim: hx("#141c2d") },
   b: { body: hx("#121a2b"), rim: hx("#1c2539") },
   c: { body: hx("#121a2a"), rim: hx("#1d2740") },
};
export type Silhouette = { body: RGB; rim: RGB };
export const WIN = { cyan: hx("#0f5f7a"), violet: hx("#3d3278") };
export const GL = {
   v0: hx("#2a2160"),
   v1: hx("#46378a"),
   v2: hx("#6a58c0"),
   c0: hx("#0b3c52"),
   c1: hx("#12708f"),
   c2: hx("#2a9cc0"),
   lead: hx("#080b12"),
};
export const IRON = {
   dark: hx("#1d1915"),
   mid: hx("#3d342b"),
   edge: hx("#7a6650"),
   plate: hx("#2a241e"),
   plateHi: hx("#3a3129"),
};
/** The city's own wrought iron (Tristan, 2026-12-02): the footer bench's
    cool blue-grey with a touch of rainy violet, for rails, cresting,
    girders and benches. The lanterns keep their own warm iron (IRON). */
export const IRON_COOL = {
   dark: hx("#121320"),
   mid: hx("#2d3047"),
   edge: hx("#6f7396"),
   plate: hx("#1c1e2d"),
   plateHi: hx("#3b3e5a"),
};
export const FLAME = {
   o: hx("#726bf6"),
   y: hx("#04c6f3"),
   l: hx("#d1befb"),
   w: hx("#f1f8fb"),
};
export const INSET = hx("#0e1422");
export const INSET_TABLET = hx("#101726");
export const DARK_OPEN = hx("#06080e");

/* ---- light: the site's rule (paintWorld.ts light()), sync ---- */
const LEVELS = [0.46, 0.3, 0.17, 0.07];
const LEVEL_LIGHT: readonly Tint[] = [
   LIGHT.cyan,
   LIGHT.violet,
   LIGHT.violet,
   LIGHT.peach,
];
export interface Lamp {
   x: number;
   y: number;
   r: number;
}
/** Lights every opaque pixel in the lamps' pools; pixels tagged `skip`
    (the lights themselves, text insets) keep their colour. */
export const light = (
   p: Px,
   lamps: readonly Lamp[],
   strength = 1,
   skip: readonly number[] = [TAG.light, TAG.inset],
) => {
   if (!lamps.length) return;
   const lv = new Uint8Array(p.w * p.h).fill(4);
   for (const l of lamps) {
      const y0 = Math.max(0, Math.floor(l.y - l.r * 0.7));
      const y1 = Math.min(p.h, Math.ceil(l.y + l.r * 1.6));
      const x0 = Math.max(0, Math.floor(l.x - l.r));
      const x1 = Math.min(p.w, Math.ceil(l.x + l.r));
      for (let y = y0; y < y1; y++) {
         const below = y - (l.y + l.r * 0.35);
         const dy = below < 0 ? below * 1.5 : below * 0.6;
         for (let x = x0; x < x1; x++) {
            const q = y * p.w + x;
            if (!p.data[q * 4 + 3]) continue;
            const v =
               Math.hypot(x - l.x, dy) / l.r + (bayer(x, y) - 0.5) * 0.18;
            const L =
               v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : v < 1.05 ? 3 : 4;
            if (L < lv[q]) lv[q] = L;
         }
      }
   }
   for (let q = 0; q < lv.length; q++) {
      const L = lv[q];
      if (L === 4 || skip.includes(p.tag[q])) continue;
      const i = q * 4;
      const [r, g, b] = relight(
         p.data[i],
         p.data[i + 1],
         p.data[i + 2],
         LEVELS[L] * strength,
         LEVEL_LIGHT[L],
      );
      p.data[i] = r;
      p.data[i + 1] = g;
      p.data[i + 2] = b;
   }
};

export const sky = (p: Px, y0 = 0, y1 = p.h) => {
   for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
         const t = clamp((y - y0) / (y1 - y0)) * (SKY.length - 1);
         const i = Math.floor(t);
         const f = t - i;
         set(
            p,
            x,
            y,
            bayer(x, y) < f ? SKY[Math.min(i + 1, SKY.length - 1)] : SKY[i],
         );
      }
};
/** Fades every opaque pixel toward the fog below y0, fully by y1 (x maxT). */
export const fog = (
   p: Px,
   y0: number,
   y1: number,
   maxT = 1,
   col: RGB = FOG,
   x0 = 0,
   x1 = p.w,
) => {
   for (let y = Math.max(0, y0); y < p.h; y++) {
      const t = clamp((y - y0) / (y1 - y0)) * maxT;
      if (t <= 0) continue;
      for (let x = x0; x < x1; x++) {
         const c = get(p, x, y);
         if (!c) continue;
         const q = Math.floor(t * 4 + bayer(x, y)) / 4;
         set(p, x, y, mix(c, col, Math.min(1, q)));
      }
   }
};

/* ---- masonry ---- */
export const ashlar = (
   s: Stone,
   x: number,
   y: number,
   seed = 1,
   bw = 16,
   bh = 8,
): RGB => {
   const course = Math.floor(y / bh);
   const off = (((course % 2) + 2) % 2) * (bw / 2);
   const lx = (((x + off) % bw) + bw) % bw;
   if (((y % bh) + bh) % bh === bh - 1 || lx === bw - 1) return s.joint;
   const n = noise(Math.floor((x + off) / bw) * 31 + course * 17, 0, seed);
   return s.stone[Math.floor(n * 3)];
};
export const rustic = (
   s: Stone,
   x: number,
   y: number,
   bw = 22,
   bh = 11,
): RGB => {
   const course = Math.floor(y / bh);
   const off = (((course % 2) + 2) % 2) * (bw / 2);
   const lx = (((x + off) % bw) + bw) % bw;
   const ly = ((y % bh) + bh) % bh;
   if (ly === bh - 1 || lx === bw - 1) return s.joint;
   if (ly === 0 || lx === 0) return s.blockTop;
   if (ly === bh - 2 || lx === bw - 2) return s.blockUnder;
   return noise(Math.floor((x + off) / bw), course, 3) < 0.5
      ? s.block
      : s.plinth;
};
export const stringcourse = (
   p: Px,
   s: Stone,
   x0: number,
   x1: number,
   y: number,
   deep = true,
) => {
   for (let x = x0; x < x1; x++) {
      set(p, x, y, s.blockTop, TAG.course);
      set(p, x, y + 1, s.block, TAG.course);
      set(p, x, y + 2, deep ? s.block : s.blockUnder, TAG.course);
      if (deep) set(p, x, y + 3, s.blockUnder, TAG.course);
      const yy = y + (deep ? 4 : 3);
      const c = get(p, x, yy);
      if (c) set(p, x, yy, sc(c, 0.72));
   }
};

/* ---- pointed arches: two arcs of radius R, half-span a ---- */
export const archW = (h: number, a: number, R: number) => {
   if (h <= 0) return a;
   const q = R * R - h * h;
   if (q <= 0) return -1;
   return Math.sqrt(q) - (R - a);
};
export const archRise = (a: number, R: number) =>
   Math.sqrt(R * R - (R - a) * (R - a));
export const lancetIn =
   (cx: number, spring: number, a: number, R: number, sill: number) =>
   (x: number, y: number) => {
      if (y > sill) return false;
      const dx = Math.abs(x - cx);
      if (y >= spring) return dx <= a;
      const w = archW(spring - y, a, R);
      return w >= 0 && dx <= w + 0.25;
   };

const glassAt = (
   x: number,
   y: number,
   top: number,
   sill: number,
   cx: number,
   a: number,
): RGB => {
   if (a >= 2 && x === cx) return GL.lead;
   const t = (y - top) / Math.max(1, sill - top) + (bayer(x, y) - 0.5) * 0.22;
   if (x === cx - a) return t < 0.5 ? GL.v0 : GL.c0;
   return t < 0.3 ? GL.v2 : t < 0.55 ? GL.v1 : t < 0.8 ? GL.c2 : GL.c1;
};
/** A lit lancet window cut into stone, with its dressed surround and sill. */
export const lancet = (
   p: Px,
   s: Stone,
   cx: number,
   spring: number,
   a: number,
   R: number,
   sill: number,
) => {
   const inO = lancetIn(cx, spring, a, R, sill);
   const inS = lancetIn(cx, spring, a + 1.6, R + 1.6, sill);
   const top = Math.floor(spring - archRise(a, R));
   for (let y = top - 3; y <= sill; y++)
      for (let x = cx - a - 3; x <= cx + a + 3; x++) {
         if (inO(x, y))
            set(p, x, y, glassAt(x, y, top, sill, cx, a), TAG.glass);
         else if (inS(x, y)) set(p, x, y, x <= cx ? s.ring[1] : s.ring[0]);
      }
   for (let x = cx - a - 2; x <= cx + a + 2; x++) {
      set(p, x, sill + 1, s.blockTop);
      set(p, x, sill + 2, s.blockUnder);
   }
};
/** Voussoirs round a pointed opening; `inside` fills the opening (or leaves it). */
export const ringArch = (
   p: Px,
   s: Stone,
   cx: number,
   spring: number,
   a: number,
   R: number,
   bottom: number,
   inside: ((x: number, y: number) => RGB | null) | null,
   thick = 3,
) => {
   const inO = lancetIn(cx, spring, a, R, bottom);
   const inR = lancetIn(cx, spring, a + thick, R + thick, bottom);
   const top = Math.floor(spring - archRise(a + thick, R + thick));
   for (let y = top; y <= bottom; y++)
      for (
         let x = Math.floor(cx - a - thick - 1);
         x <= cx + a + thick + 1;
         x++
      ) {
         if (inO(x, y)) {
            if (inside) {
               const c = inside(x, y);
               if (c) set(p, x, y, c);
            }
         } else if (inR(x, y)) {
            if (y >= spring) {
               set(p, x, y, Math.floor(y / 5) % 2 ? s.ring[0] : s.ring[1]);
               continue;
            }
            const ang = Math.atan2(spring - y, x - cx);
            const seg = Math.floor(ang / 0.2);
            const j = Math.abs(ang / 0.2 - Math.round(ang / 0.2)) < 0.12;
            set(p, x, y, j ? s.ringJoint : seg % 2 ? s.ring[0] : s.ring[1]);
         }
      }
};
export const oculus = (p: Px, s: Stone, cx: number, cy: number, r: number) => {
   for (let y = cy - r - 2; y <= cy + r + 2; y++)
      for (let x = cx - r - 2; x <= cx + r + 2; x++) {
         const d = Math.hypot(x - cx, y - cy);
         if (d <= r)
            set(
               p,
               x,
               y,
               x === cx || y === cy ? GL.lead : d < r * 0.5 ? GL.v2 : GL.v1,
               TAG.glass,
            );
         else if (d <= r + 1.6) set(p, x, y, s.ring[x <= cx ? 1 : 0]);
      }
};
const plain = (s: Stone, x: number, y: number) =>
   s.stone[Math.floor(noise(Math.floor(x / 16), Math.floor(y / 8), 9) * 3)];
/** n lit lancets (2 or 3) under a relieving arch; an oculus over a pair. */
export const relieving = (
   p: Px,
   s: Stone,
   cx: number,
   spring: number,
   sill: number,
   n: number,
   a: number,
) => {
   const gap = 3;
   const w = n * (2 * a + 1) + (n - 1) * gap;
   const A = Math.ceil(w / 2) + 2;
   const R = A * 1.35;
   const bigTop = spring - archRise(A, R);
   ringArch(
      p,
      s,
      cx,
      spring,
      A,
      R,
      sill,
      (x, y) => sc(plain(s, x, y), 0.78),
      3,
   );
   const lsp = spring + Math.round(A * 0.45);
   const lR = a * 2.4;
   for (let i = 0; i < n; i++) {
      const lcx = Math.round(cx - w / 2 + a + i * (2 * a + 1 + gap));
      const extra = n === 3 && i === 1 ? -Math.round(A * 0.3) : 0;
      lancet(p, s, lcx, lsp + extra, a, lR, sill);
   }
   if (n === 2) {
      const lTop = lsp - archRise(a, lR);
      const oy = Math.round((bigTop + lTop) / 2) + 1;
      const r = Math.max(2, Math.min(4, Math.floor((lTop - bigTop) / 2) - 2));
      oculus(p, s, cx, oy, r);
   }
};
/** A stepped buttress; side +1 builds to the right of x, -1 to the left. */
export const buttress = (
   p: Px,
   s: Stone,
   x: number,
   w: number,
   yTop: number,
   yBot: number,
   side: 1 | -1,
   steps = 3,
) => {
   const seg = (yBot - yTop) / steps;
   const stepIn = Math.round(w / (steps + 1));
   for (let k = 0; k < steps; k++) {
      const ww = w - k * stepIn;
      const y1 = yBot - k * seg;
      const y0 = y1 - seg;
      for (let y = Math.floor(y0); y < y1; y++)
         for (let i = 0; i < ww; i++) {
            const xx = side > 0 ? x + i : x - i;
            let c = ashlar(s, xx, y, 5, 10, 6);
            if (i === ww - 1) c = side > 0 ? s.shade : s.lit;
            if (y - y0 < 2 && i >= ww - stepIn - 1)
               c = y - y0 < 1 ? s.blockTop : s.block;
            set(p, xx, y, c);
         }
   }
};

/* ---- iron and lights ---- */
export const lantern = (p: Px, cx: number, cy: number) =>
   drawLanternBody(
      (x, y, c) => set(p, x, y, hx(c), TAG.light),
      cx,
      cy,
      "lit",
      0,
      "prism",
   );
export const LANTERN_H = LANTERN_MAP.length;
export const chain = (p: Px, x: number, y0: number, y1: number) => {
   for (let y = y0; y < y1; y++)
      set(p, x, y, y % 2 ? IRON.mid : IRON.dark, TAG.light);
};
/** An iron bracket out from a wall face; returns the hook's x. */
export const bracket = (
   p: Px,
   wallX: number,
   y: number,
   dir: 1 | -1,
   len: number,
) => {
   const L = TAG.light;
   for (let i = 0; i < len; i++) {
      set(p, wallX + dir * i, y, IRON.mid, L);
      set(p, wallX + dir * i, y + 1, IRON.dark, L);
   }
   for (let i = 0; i < len - 3; i++)
      set(
         p,
         wallX + dir * i,
         y + 2 + Math.round((len - 3 - i) * 0.55),
         IRON.dark,
         L,
      );
   set(p, wallX + dir * (len - 4), y - 1, IRON.edge, L);
   set(p, wallX + dir * (len - 3), y - 2, IRON.mid, L);
   set(p, wallX + dir * (len - 2), y - 2, IRON.mid, L);
   set(p, wallX + dir * (len - 1), y - 1, IRON.mid, L);
   for (let k = 0; k < 3; k++) set(p, wallX, y - 2 + k, IRON.dark, L);
   return wallX + dir * (len - 1);
};
/** Hangs a lantern under (x, top) on a chain; returns its glass centre. */
export const hang = (p: Px, x: number, top: number, drop = 4) => {
   chain(p, x, top, top + drop);
   const cy = top + drop + 13;
   lantern(p, x, cy);
   return { x, y: cy };
};

/** The lamp standard (L1): a stone post with a moulded plinth and banded
    shaft, a three-sided glass house (a centre panel under a cusped head,
    two side panels turned away) on an iron collar, a bell-cast iron cap
    and a plain ball. Returns the glass centre. */
export const lampStandard = (
   p: Px,
   s: Stone,
   cx: number,
   ground: number,
   shaftH: number,
   big = true,
) => {
   const pw = big ? 7 : 5;
   for (let y = ground - 6; y <= ground; y++)
      for (let x = cx - pw; x <= cx + pw; x++) {
         const ly = ground - y;
         set(
            p,
            x,
            y,
            ly >= 5
               ? s.blockTop
               : x === cx - pw
                 ? s.lit
                 : x === cx + pw
                   ? s.shade
                   : ly === 0
                     ? s.blockUnder
                     : s.block,
         );
      }
   for (let x = cx - pw + 1; x <= cx + pw - 1; x++) {
      set(p, x, ground - 7, s.blockTop);
      set(p, x, ground - 8, s.block);
   }
   const sTop = ground - 8 - shaftH;
   const cols = [s.lit, s.ring[1], s.ring[0], s.stone[0], s.shade];
   for (let y = sTop; y < ground - 8; y++)
      for (let i = -2; i <= 2; i++) set(p, cx + i, y, cols[i + 2]);
   for (const by of [
      ground - 8 - Math.round(shaftH * 0.35),
      ground - 8 - Math.round(shaftH * 0.75),
   ])
      if (by > sTop + 3)
         for (let i = -3; i <= 3; i++) {
            set(p, cx + i, by, s.blockTop);
            set(p, cx + i, by + 1, s.blockUnder);
         }
   for (let i = -3; i <= 3; i++) set(p, cx + i, sTop - 1, s.block);
   for (let i = -4; i <= 4; i++) {
      set(p, cx + i, sTop - 2, s.blockTop);
      set(p, cx + i, sTop - 3, s.blockUnder);
   }
   for (let i = -5; i <= 5; i++) set(p, cx + i, sTop - 4, s.blockTop);
   const L = TAG.light;
   const A = big ? 3 : 2;
   const side = big ? 2 : 1;
   const hw = A + side + 1;
   const h = big ? 12 : 9;
   const sill = sTop - 6;
   const topY = sill - h + 1;
   for (let i = -hw - 1; i <= hw + 1; i++)
      set(p, cx + i, sTop - 5, i < 0 ? IRON.mid : IRON.dark, L);
   const head = lancetIn(cx, topY + 3, A, A * 2, sill);
   for (let y = topY; y <= sill; y++)
      for (let dx = -hw; dx <= hw; dx++) {
         const x = cx + dx;
         const ad = Math.abs(dx);
         let c: RGB;
         if (ad === hw) c = dx < 0 ? IRON.mid : IRON.dark;
         else if (ad === A + 1) c = IRON.dark;
         else if (ad > A)
            c = y < topY + 2 ? IRON.mid : mix(FLAME.o, IRON.dark, 0.4);
         else if (!head(x, y)) c = IRON.mid;
         else {
            const rel = (y - topY) / (sill - topY);
            c = ad === A ? FLAME.o : FLAME.y;
            if (ad <= 1 && rel > 0.35 && rel < 0.85) c = FLAME.l;
            if (ad === 0 && rel > 0.45 && rel < 0.8) c = FLAME.w;
            if (rel > 0.88) c = ad <= 1 ? FLAME.l : FLAME.o;
         }
         set(p, x, y, c, L);
      }
   for (let i = -hw - 1; i <= hw + 1; i++) {
      set(p, cx + i, topY - 1, i < -hw ? IRON.edge : IRON.mid, L);
      set(p, cx + i, topY - 2, IRON.dark, L);
   }
   const H = big ? 7 : 5;
   for (let k = 0; k < H; k++) {
      const y = topY - 3 - k;
      const t = 1 - k / (H - 1);
      const half = Math.round(0.6 + hw * Math.pow(t, 1.9)) + (k === 0 ? 1 : 0);
      for (let dx = -half; dx <= half; dx++)
         set(
            p,
            cx + dx,
            y,
            dx === -half ? IRON.edge : dx < 0 ? IRON.mid : IRON.dark,
            L,
         );
   }
   const by = topY - 3 - H;
   set(p, cx, by, IRON.dark, L);
   set(p, cx - 1, by - 1, IRON.mid, L);
   set(p, cx, by - 1, IRON.edge, L);
   set(p, cx + 1, by - 1, IRON.dark, L);
   set(p, cx, by - 2, IRON.mid, L);
   return { x: cx, y: Math.round((topY + sill) / 2), top: by - 2 };
};
/** How far a lamp standard reaches above its ground. */
export const lampStandardHeight = (shaftH: number, big = true) =>
   8 + shaftH + 6 + (big ? 12 : 9) + 2 + (big ? 7 : 5) + 3;

/** Iron cresting along a ridge. */
export const crest = (
   p: Px,
   x0: number,
   x1: number,
   y: number,
   col: RGB = IRON_COOL.mid,
) => {
   for (let x = x0; x <= x1; x++) {
      set(p, x, y, col, TAG.light);
      if ((x - x0) % 4 === 0) {
         set(p, x, y - 1, col, TAG.light);
         set(p, x, y - 2, col, TAG.light);
      }
      if ((x - x0) % 4 === 2) set(p, x, y - 1, col, TAG.light);
   }
};
