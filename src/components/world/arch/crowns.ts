/* The city's roofs (architecture spec, round 5): the common roofs carry
   the skyline (gable, mansard, stepped gable, nave, plain spire, ogee,
   bell, dome); one-off crowns rise out of it here and there (belfry, clock
   stage, open lantern stage, helm, tiered); twin spires and twin turrets
   are rare. Pure. */

import {
   WIN,
   archRise,
   archW,
   clearPx,
   lancetIn,
   mix,
   sc,
   set,
   type Px,
   type RGB,
   type Silhouette,
} from "./kit";
import { rng } from "@utils/noise";

type CrownType =
   | "spire"
   | "pinnacled"
   | "gable"
   | "stepgable"
   | "mansard"
   | "needles"
   | "bell"
   | "dome"
   | "ogee"
   | "belfry"
   | "clock"
   | "octlantern"
   | "helm"
   | "tiered"
   | "turrets"
   | "nave"
   | "crenel";

const triangle = (
   p: Px,
   cx: number,
   apex: number,
   base: number,
   half: number,
   col: RGB,
   lit: RGB,
) => {
   for (let y = apex; y <= base; y++) {
      const hw = (half * (y - apex)) / Math.max(1, base - apex);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
         set(p, x, y, x < cx ? lit : col);
   }
};
const profile = (
   p: Px,
   cx: number,
   top: number,
   H: number,
   f: (s: number) => number,
   col: RGB,
   lit: RGB,
) => {
   for (let y = top - H; y <= top; y++) {
      const hw = f((y - (top - H)) / H);
      if (hw < 0) continue;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
         set(p, x, y, x < cx ? lit : col);
   }
};
const spike = (p: Px, x: number, y: number, h: number, c: RGB) => {
   for (let k = 0; k < h; k++) set(p, x, y - k, c);
};
export const needle = (
   p: Px,
   x: number,
   base: number,
   h: number,
   col: RGB,
   lit: RGB,
) => {
   for (let y = base - h; y <= base; y++) {
      set(p, x, y, col);
      if (y > base - h + 2) set(p, x - 1, y, lit);
      if (y > base - h * 0.5) set(p, x + 1, y, col);
   }
   set(p, x, base - h - 1, lit);
};
const crestRow = (p: Px, x0: number, x1: number, y: number, col: RGB) => {
   for (let x = x0; x <= x1; x++) {
      set(p, x, y, col);
      if ((x - x0) % 4 === 0) {
         set(p, x, y - 1, col);
         set(p, x, y - 2, col);
      }
      if ((x - x0) % 4 === 2) set(p, x, y - 1, col);
   }
};

/** A crown on a tower whose top is at `top`, x0..x0+w. `glow` is the odd
    lit window's colour. */
export const crown = (
   p: Px,
   type: CrownType,
   x0: number,
   w: number,
   top: number,
   col: RGB,
   lit: RGB,
   glow: RGB = WIN.cyan,
) => {
   const cx = x0 + w / 2;
   const rc = Math.round(cx - 0.5);
   const W2 = w / 2;
   switch (type) {
      case "spire": {
         const H = Math.round(w * 2.1);
         triangle(p, cx - 0.5, top - H, top, W2, col, lit);
         spike(p, rc, top - H, 5, lit);
         for (let x = x0; x < x0 + w; x++) set(p, x, top, lit);
         break;
      }
      case "pinnacled": {
         const H = Math.round(w * 2.1);
         triangle(p, cx - 0.5, top - H, top, W2 - 2, col, lit);
         spike(p, rc, top - H, 5, lit);
         needle(p, x0 + 1, top, 8, col, lit);
         needle(p, x0 + w - 2, top, 8, col, lit);
         break;
      }
      case "gable": {
         const H = Math.round(w * 1.2);
         triangle(p, cx - 0.5, top - H, top, W2 + 1, col, lit);
         spike(p, rc, top - H - 1, 3, lit);
         break;
      }
      case "stepgable": {
         const H = Math.round(w * 0.95);
         const st = Math.max(2, Math.round(w / 8));
         for (let y = top - H; y <= top; y++) {
            const s = (y - (top - H)) / H;
            const q = Math.min(W2, Math.ceil((s * W2) / st) * st);
            for (let x = Math.floor(cx - q); x < Math.ceil(cx + q); x++)
               set(p, x, y, x < cx ? lit : col);
         }
         spike(p, rc, top - H, 3, lit);
         break;
      }
      case "mansard": {
         const H = Math.round(w * 0.7);
         profile(
            p,
            cx - 0.5,
            top,
            H,
            (s) =>
               s < 0.3
                  ? W2 - 5 + (s / 0.3) * 2
                  : W2 - 3 + ((s - 0.3) / 0.7) * 3 + (s > 0.88 ? 1.5 : 0),
            col,
            lit,
         );
         crestRow(
            p,
            Math.floor(cx - W2 + 5),
            Math.ceil(cx + W2 - 6),
            top - H - 1,
            col,
         );
         for (const k of [-1, 1]) {
            const dx = Math.round(cx + k * W2 * 0.45);
            const d0 = top - Math.round(H * 0.55);
            for (let y = d0; y < top - 2; y++) {
               set(p, dx - 1, y, col);
               set(p, dx, y, y > top - Math.round(H * 0.45) ? glow : col);
               set(p, dx + 1, y, col);
            }
            triangle(p, dx, d0 - 3, d0, 2, col, lit);
         }
         break;
      }
      case "needles": {
         for (let x = x0; x < x0 + w; x++) {
            set(p, x, top, col);
            if ((x - x0) % 3 === 0) set(p, x, top - 1, col);
         }
         needle(p, x0 + 2, top, 14, col, lit);
         needle(p, rc, top, 24, col, lit);
         needle(p, x0 + w - 3, top, 14, col, lit);
         break;
      }
      case "bell": {
         const H = Math.round(w * 1.5);
         profile(
            p,
            cx - 0.5,
            top,
            H,
            (s) =>
               W2 * Math.pow(s, 0.75) +
               (s > 0.82 ? ((s - 0.82) / 0.18) * 2.5 : 0),
            col,
            lit,
         );
         spike(p, rc, top - H, 6, lit);
         break;
      }
      case "dome": {
         const a = W2 - 1;
         const R = a * 1.3;
         const rise = archRise(a, R);
         const base = top - 6;
         for (let y = base; y <= top; y++)
            for (let x = x0 + 1; x < x0 + w - 1; x++)
               set(p, x, y, x < cx ? lit : col);
         for (let x = x0 + 3; x < x0 + w - 3; x += 4)
            for (let y = base + 2; y < top - 1; y++) set(p, x, y, glow);
         for (let y = Math.floor(base - rise); y < base; y++) {
            const hw = archW(base - y, a, R);
            if (hw < 0) continue;
            for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
               set(p, x, y, x < cx ? lit : col);
            if (y > base - rise + 2) {
               set(p, Math.round(cx - hw * 0.5), y, lit);
               set(p, Math.round(cx + hw * 0.45), y, lit);
            }
         }
         const lt = Math.floor(base - rise);
         for (let y = lt - 5; y < lt; y++) {
            set(p, rc - 1, y, col);
            set(p, rc, y, y === lt - 3 ? glow : col);
            set(p, rc + 1, y, col);
         }
         set(p, rc - 2, lt - 5, lit);
         set(p, rc + 2, lt - 5, col);
         spike(p, rc, lt - 6, 4, lit);
         break;
      }
      case "ogee": {
         const H = Math.round(w * 1.45);
         profile(
            p,
            cx - 0.5,
            top,
            H,
            (s) =>
               s < 0.45
                  ? W2 * 0.6 * Math.sqrt(s / 0.45)
                  : W2 * (0.6 + 0.4 * Math.pow((s - 0.45) / 0.55, 1.8)) +
                    (s > 0.9 ? 1 : 0),
            col,
            lit,
         );
         spike(p, rc, top - H, 5, lit);
         break;
      }
      case "belfry": {
         const bw = Math.max(7, Math.round(w * 0.62));
         const bx = Math.round(cx - bw / 2);
         const bh = Math.round(w * 0.95);
         for (let x = x0 - 1; x <= x0 + w; x++) set(p, x, top, lit);
         for (let y = top - bh; y < top; y++)
            for (let x = bx; x < bx + bw; x++)
               set(p, x, y, x === bx ? lit : col);
         const n = bw >= 12 ? 2 : 1;
         const oa = Math.max(1, Math.round(bw / 10));
         for (let k = 0; k < n; k++) {
            const ox = Math.round(bx + (bw * (k + 1)) / (n + 1));
            const inO = lancetIn(
               ox,
               top - bh + Math.round(bh * 0.35),
               oa,
               oa * 2.4,
               top - 3,
            );
            for (let y = top - bh + 3; y < top - 2; y++)
               for (let x = ox - oa - 1; x <= ox + oa + 1; x++)
                  if (inO(x, y)) set(p, x, y, glow);
         }
         const H = Math.round(bw * 1.25);
         profile(
            p,
            cx - 0.5,
            top - bh,
            H,
            (s) => (bw / 2 + 1) * Math.pow(s, 1.7) + (s > 0.85 ? 1 : 0),
            col,
            lit,
         );
         spike(p, rc, top - bh - H, 5, lit);
         break;
      }
      case "clock": {
         const bw = Math.max(8, Math.round(w * 0.7));
         const bx = Math.round(cx - bw / 2);
         const bh = Math.round(w * 0.8);
         for (let x = x0 - 1; x <= x0 + w; x++) set(p, x, top, lit);
         for (let y = top - bh; y < top; y++)
            for (let x = bx; x < bx + bw; x++)
               set(p, x, y, x === bx ? lit : col);
         const cy = top - Math.round(bh * 0.55);
         const r = Math.max(2, Math.floor(bw / 2) - 2);
         for (let y = cy - r - 1; y <= cy + r + 1; y++)
            for (let x = rc - r - 1; x <= rc + r + 1; x++) {
               const d = Math.hypot(x - rc, y - cy);
               if (d <= r)
                  set(
                     p,
                     x,
                     y,
                     (x === rc && y <= cy) ||
                        (y === cy && x >= rc && x <= rc + r - 1)
                        ? col
                        : glow,
                  );
               else if (d <= r + 1) set(p, x, y, lit);
            }
         const ch = Math.round(bw * 1.1);
         triangle(p, cx - 0.5, top - bh - ch, top - bh, bw / 2 + 1, col, lit);
         spike(p, rc, top - bh - ch - 1, 2, lit);
         break;
      }
      case "octlantern": {
         const dw = Math.max(7, Math.round(w * 0.5));
         const dx0 = Math.round(cx - dw / 2);
         const dh = Math.round(w * 0.75);
         for (let x = x0; x < x0 + w; x++) {
            set(p, x, top, lit);
            set(p, x, top - 1, col);
         }
         for (let y = top - dh; y < top - 1; y++)
            for (let x = dx0; x < dx0 + dw; x++) {
               const lx = x - dx0;
               set(
                  p,
                  x,
                  y,
                  lx === 0
                     ? lit
                     : lx % 3 === 0 || lx === dw - 1
                       ? col
                       : y > top - dh + 2
                         ? glow
                         : col,
               );
            }
         for (let x = dx0 - 1; x <= dx0 + dw; x++) set(p, x, top - dh - 1, lit);
         const a2 = dw / 2;
         const R2 = a2 * 1.3;
         const base = top - dh - 1;
         for (let y = Math.floor(base - archRise(a2, R2)); y < base; y++) {
            const hw = archW(base - y, a2, R2);
            if (hw < 0) continue;
            for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
               set(p, x, y, x < cx ? lit : col);
         }
         spike(p, rc, Math.floor(base - archRise(a2, R2)), 4, lit);
         break;
      }
      case "helm": {
         const gh = Math.round(w * 0.45);
         const H = Math.round(w * 1.7);
         // the pyramid behind, from the gables' peaks
         for (let y = top - H; y <= top - gh; y++) {
            const t = (y - (top - H)) / Math.max(1, H - gh);
            const hw = W2 * t;
            for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++)
               set(p, x, y, x < cx ? lit : col);
         }
         // the front gable
         for (let y = top - gh; y <= top; y++) {
            const hw = (W2 * (y - (top - gh))) / gh;
            for (let x = Math.floor(cx - W2); x <= Math.ceil(cx + W2); x++) {
               const ad = Math.abs(x - cx + 0.5);
               set(p, x, y, ad <= hw ? (x < cx ? lit : col) : col);
            }
         }
         spike(p, rc, top - H, 4, lit);
         break;
      }
      case "tiered": {
         let tw = w;
         let tx = x0;
         let ty = top;
         for (let k = 0; k < 2; k++) {
            const nw = tw - 4;
            const th = Math.round(w * 0.45);
            for (let x = tx - 1; x <= tx + tw; x++) set(p, x, ty, lit);
            for (let y = ty - th; y < ty; y++)
               for (let x = tx + 2; x < tx + 2 + nw; x++)
                  set(p, x, y, x === tx + 2 ? lit : col);
            for (let y = ty - th + 3; y < ty - 2; y++)
               set(p, Math.round(tx + 2 + nw / 2), y, glow);
            tx += 2;
            tw = nw;
            ty -= th;
         }
         const H = Math.round(tw * 1.2);
         const tcx = tx + tw / 2 - 0.5;
         profile(
            p,
            tcx,
            ty,
            H,
            (s) =>
               s < 0.45
                  ? (tw / 2) * 0.6 * Math.sqrt(s / 0.45)
                  : (tw / 2) * (0.6 + 0.4 * Math.pow((s - 0.45) / 0.55, 1.8)),
            col,
            lit,
         );
         spike(p, Math.round(tcx), ty - H, 4, lit);
         break;
      }
      case "turrets": {
         const H = Math.round(w * 0.85);
         profile(
            p,
            cx - 0.5,
            top,
            H,
            (s) => W2 * 0.3 + s * W2 * 0.62 + (s > 0.9 ? 1 : 0),
            col,
            lit,
         );
         crestRow(
            p,
            Math.floor(cx - W2 * 0.3),
            Math.ceil(cx + W2 * 0.3),
            top - H - 1,
            col,
         );
         const tw = Math.max(5, Math.round(w / 7));
         for (const tx of [x0 - 2, x0 + w - tw + 2]) {
            for (let y = top - H - 4; y < top + 10; y++)
               for (let x = tx; x < tx + tw; x++)
                  set(p, x, y, x === tx ? lit : col);
            for (let k = 0; k < 3; k++)
               set(p, tx + 1 + (k % 2), top + 10 + k, col);
            const ch = Math.round(tw * 2.4);
            profile(
               p,
               tx + tw / 2 - 0.5,
               top - H - 4,
               ch,
               (s) => (tw / 2) * Math.pow(s, 1.3) + (s > 0.8 ? 0.8 : 0),
               col,
               lit,
            );
            spike(p, Math.round(tx + tw / 2 - 0.5), top - H - 4 - ch, 3, lit);
            set(p, Math.round(tx + tw / 2), top - H + 2, glow);
         }
         break;
      }
      case "nave": {
         const H = Math.round(w * 0.32);
         profile(
            p,
            cx - 0.5,
            top,
            H,
            (s) => W2 * 0.25 + W2 * 0.75 * s,
            col,
            lit,
         );
         crestRow(
            p,
            Math.floor(cx - W2 * 0.25),
            Math.ceil(cx + W2 * 0.25),
            top - H - 1,
            col,
         );
         for (let gx = x0 + 4; gx < x0 + w - 4; gx += 8)
            triangle(p, gx, top - 5, top, 2, col, lit);
         needle(p, rc, top - H, 20, col, lit);
         break;
      }
      case "crenel": {
         for (let x = x0; x < x0 + w; x++) {
            set(p, x, top, lit);
            if ((x - x0) % 4 < 2) {
               set(p, x, top - 1, col);
               set(p, x, top - 2, col);
            }
         }
         needle(p, x0 + 1, top, 10, col, lit);
         needle(p, x0 + w - 2, top, 10, col, lit);
         break;
      }
   }
};

/* Common roofs weigh more; the one-offs and the twins come up rarely. */
const TYPES: CrownType[] = [
   "dome",
   "dome",
   "ogee",
   "ogee",
   "belfry",
   "clock",
   "octlantern",
   "helm",
   "helm",
   "tiered",
   "nave",
   "nave",
   "stepgable",
   "stepgable",
   "mansard",
   "mansard",
   "spire",
   "spire",
   "bell",
   "bell",
   "gable",
   "gable",
   "gable",
   "turrets",
   "crenel",
   "needles",
   "pinnacled",
];
const TW: Record<CrownType, [number, number]> = {
   pinnacled: [12, 16],
   clock: [12, 18],
   octlantern: [12, 18],
   helm: [10, 16],
   tiered: [16, 22],
   dome: [14, 22],
   ogee: [10, 16],
   belfry: [12, 20],
   turrets: [22, 34],
   nave: [30, 48],
   crenel: [10, 18],
   stepgable: [14, 22],
   mansard: [18, 28],
   spire: [10, 16],
   bell: [10, 16],
   needles: [12, 18],
   gable: [10, 18],
};

/** One tower's face in a rank (Tristan, 2026-12-04: "less like a gray
    rectangle"): storeys marked by string courses, regular columns of small
    pointed windows with now and then a whole floor lit, a corbel table
    under the cornice, and on some a tall belfry opening under the crown.
    Tones a step either side of the silhouette's own, so the fog still
    carries the rank back. `r` is the tower's own random stream, so the
    detail never moves the skyline's shapes. */
const facade = (
   p: Px,
   x: number,
   w: number,
   top: number,
   base: number,
   pal: Silhouette,
   scale: number,
   win: number,
   r: () => number,
   step: { sb: number; bx: number; bw: number } | null,
) => {
   if (w < 8) return;
   const dark = sc(pal.body, 0.68);
   const shade = sc(pal.body, 0.84);
   const course = mix(pal.body, pal.rim, 0.75);
   // x range of the tower's face at row y (narrower where it steps back)
   const span = (y: number): [number, number] =>
      step && y < top + step.sb
         ? [step.bx + 1, step.bx + step.bw - 1]
         : [x + 1, x + w - 1];
   const paint = (y: number, x0: number, x1: number, c: RGB) => {
      const [a, b] = span(y);
      for (let i = Math.max(a, x0); i < Math.min(b, x1); i++) set(p, i, y, c);
   };
   // a corbel table under the cornice: a lit course, little brackets under
   const ct = top + Math.max(2, Math.round(scale));
   paint(ct, x, x + w, course);
   for (let i = x + 2; i < x + w - 1; i += 3) paint(ct + 1, i, i + 1, shade);
   // the storeys
   const sh = Math.max(8, Math.round((7 + r() * 4) * scale));
   const gap = Math.max(4, Math.round(2.6 * scale + r() * 1.5));
   const ww = scale >= 2.4 && r() < 0.6 ? 2 : 1;
   const [fa, fb] = span(top + sh + 4);
   const cols = Math.max(1, Math.floor((fb - fa - 2) / gap));
   const c0 = Math.round((fa + fb) / 2 - ((cols - 1) * gap + ww) / 2);
   const wh = Math.max(3, Math.round(sh * 0.45));
   // some faces group their windows in pairs, a pilaster between pairs
   const paired = cols >= 5 && r() < 0.45;
   // a tall opening under the crown on about a third of the towers
   let first = ct + 4;
   if (w >= 14 && r() < 0.35) {
      const bh = Math.round(sh * 1.4);
      const bw2 = Math.max(2, Math.round(scale * 1.2));
      const cx = Math.round((fa + fb) / 2 - bw2 / 2);
      const lit = r() < 0.5;
      for (let y = first + 1; y < first + bh && y < base; y++) {
         const pointed = y === first + 1 && bw2 > 1;
         for (let i = 0; i < bw2; i++) {
            if (pointed && i !== Math.floor((bw2 - 1) / 2)) continue;
            const c =
               lit && y > first + 2
                  ? y - first < bh * 0.5
                     ? WIN.violet
                     : WIN.cyan
                  : dark;
            set(p, cx + i, y, c);
         }
      }
      first += bh + 3;
   }
   for (let y = first + sh; y < base; y += sh) {
      paint(y, x, x + w, course);
      paint(y + 1, x, x + w, shade);
   }
   if (paired)
      for (let k = 2; k < cols; k += 3) {
         const px0 = c0 + k * gap + Math.floor(ww / 2);
         for (let y = first; y < base; y++) paint(y, px0, px0 + 1, course);
      }
   // windows, a column per bay of every storey; a floor lit now and then
   for (let s0 = first; s0 + wh + 2 < base; s0 += sh) {
      const floorLit = r() < win * 4;
      for (let k = 0; k < cols; k++) {
         if (paired && k % 3 === 2) continue;
         const wx = c0 + k * gap;
         const [a, b] = span(s0 + 2);
         if (wx < a || wx + ww > b) continue;
         const lit = floorLit ? r() < 0.75 : r() < win * 0.6;
         const c = lit ? (r() < 0.55 ? WIN.cyan : WIN.violet) : dark;
         for (let y = s0 + 3; y < s0 + 3 + wh; y++)
            for (let i = 0; i < ww; i++) {
               // a pointed head on the two-pixel windows
               if (ww === 2 && y === s0 + 3 && i === 1) continue;
               set(p, wx + i, y, c);
            }
      }
   }
};

/** Arcaded bridges between two tall towers over a lower one between them
    (connected buildings): a deck with a parapet line, a row of small
    arches under it. Painted only where this rank shows sky or the rank
    behind (`behind`), so the towers stay in front of it. */
const bridges = (
   p: Px,
   towers: { x: number; w: number; top: number }[],
   behind: Uint8ClampedArray,
   pal: Silhouette,
   scale: number,
   r: () => number,
) => {
   const free = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= p.w || y >= p.h) return false;
      const i = (y * p.w + x) * 4;
      return (
         p.data[i] === behind[i] &&
         p.data[i + 1] === behind[i + 1] &&
         p.data[i + 2] === behind[i + 2]
      );
   };
   for (let i = 0; i + 2 < towers.length; i++) {
      const a = towers[i];
      const m = towers[i + 1];
      const b = towers[i + 2];
      const hi = Math.max(a.top, b.top);
      if (m.top - hi < 26 * scale * 0.5 || r() > 0.55) continue;
      const deck = Math.round(hi + 8 + r() * Math.min(40, (m.top - hi) * 0.35));
      const x0 = a.x + a.w;
      const x1 = b.x;
      const h = Math.max(5, Math.round(3 * scale));
      const bay = Math.max(5, Math.round(4 * scale));
      for (let x = x0 - 2; x < x1 + 2; x++) {
         const lx = (x - x0 + bay * 4) % bay;
         const ah = Math.round(h * 0.6);
         for (let y = deck - 2; y < deck + h; y++) {
            if (!free(x, y)) continue;
            let c: RGB | null = pal.body;
            if (y === deck - 2) c = (x - x0) % 3 === 0 ? pal.rim : null;
            else if (y === deck - 1) c = pal.rim;
            else if (y > deck + h - ah) {
               // the arch's opening, pointed: open below its springing
               const d = Math.abs(lx - bay / 2);
               const open =
                  d < bay / 2 - 1 - Math.max(0, deck + h - ah + 2 - y);
               if (open) c = null;
            }
            if (c) set(p, x, y, c);
         }
      }
      i++;
   }
};

/** A rank of towers on `base`, x0 to x1: silhouettes with a lit rim, some
    stepping back as they rise, a crown each, a storeyed face with windows
    (facade), and bridges between the tall ones. `under` (the sky) shows
    through where a tower steps back. */
export const skyline = (
   p: Px,
   base: number,
   pal: Silhouette,
   seed: number,
   minH: number,
   maxH: number,
   win: number,
   x0 = -8,
   x1 = p.w + 8,
   scale = 1,
) => {
   const r = rng(seed);
   const behind = p.data.slice();
   const towers: { x: number; w: number; top: number }[] = [];
   let x = x0;
   let last: CrownType | "" = "";
   while (x < x1) {
      let type: CrownType;
      do type = TYPES[Math.floor(r() * TYPES.length)];
      while (type === last);
      last = type;
      const [a, b] = TW[type];
      const w = Math.round((a + r() * (b - a)) * scale);
      let h = Math.round(minH + r() * (maxH - minH));
      if (type === "nave") h = Math.round(h * 0.5);
      const top = base - h;
      let bx = x;
      let bw = w;
      for (let y = top; y < p.h; y++)
         for (let i = 0; i < w; i++)
            set(p, x + i, y, i === 0 ? pal.rim : pal.body);
      let step: { sb: number; bx: number; bw: number } | null = null;
      if (h > 40 && type !== "nave" && r() < 0.45) {
         const sb = Math.round(h * 0.35);
         bx = x + 2;
         bw = w - 4;
         step = { sb, bx, bw };
         for (let i = 0; i < w; i++) set(p, x + i, top + sb, pal.rim);
         for (let y = top; y < top + sb; y++) {
            for (let i = 0; i < 2; i++) {
               clearPx(p, x + i, y);
               clearPx(p, x + w - 1 - i, y);
            }
            set(p, bx, y, pal.rim);
         }
      }
      facade(
         p,
         x,
         w,
         top,
         Math.min(p.h, base + 40),
         pal,
         scale,
         win,
         rng(seed * 7919 + towers.length * 104729 + 17),
         step,
      );
      towers.push({ x, w, top });
      crown(
         p,
         type,
         bx,
         bw,
         top,
         pal.body,
         pal.rim,
         win ? (r() < 0.5 ? WIN.cyan : WIN.violet) : pal.body,
      );
      // the old scattered windows' draws, kept so the stream (and with it
      // every tower's shape and crown) stays as it was
      if (win)
         for (let y = top + 5; y < base; y += 7)
            for (let i = 2; i < w - 2; i += 4) if (r() < win) r();
      x += w + Math.round(-3 + r() * 8);
   }
   bridges(p, towers, behind, pal, scale, rng(seed * 31 + 5));
};

/** A distant arched viaduct line (silhouette), deck at `deck`. */
export const farViaduct = (
   p: Px,
   x0: number,
   x1: number,
   deck: number,
   pal: Silhouette,
   bay = 14,
) => {
   for (let x = x0; x < x1; x++) {
      set(p, x, deck, pal.rim);
      set(p, x, deck + 1, pal.body);
      set(p, x, deck + 2, pal.body);
      const lx = (x - x0) % bay;
      if (lx < 3) {
         for (let y = deck + 3; y < Math.min(p.h, deck + 220); y++)
            set(p, x, y, pal.body);
      } else {
         const a = (bay - 3) / 2;
         const cx = x0 + Math.floor((x - x0) / bay) * bay + 3 + a - 0.5;
         const hh = archRise(a, a * 1.3);
         const d = Math.abs(x - cx);
         for (let y = deck + 3; y < deck + 3 + hh; y++) {
            const ww = archW(deck + 3 + hh - y, a, a * 1.3);
            if (d > ww) set(p, x, y, pal.body);
         }
      }
   }
};
