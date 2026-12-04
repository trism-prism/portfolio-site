import { IRON } from "@components/lantern/lanternArt";
import { make, mod, put, type Canvas } from "./pixels";
import { hex } from "./stone";

/* A hanging banner, Shadow Keep's: dark violet cloth with a lilac border,
   a diamond device, a swallowtail foot. */
const CLOTH = hex("#24183a");
const CLOTH_LIT = hex("#2f2150");
const TRIM = hex("#4b3a73");
const DEVICE = hex("#7e68b8");
export type BannerCut = "swallow" | "point" | "fringe";
export type BannerDevice = "diamond" | "ring" | "cross";

export const banner = (
   c: Canvas,
   cx: number,
   top: number,
   len: number,
   half: number,
   cut: BannerCut = "swallow",
   device: BannerDevice = "diamond",
) => {
   const rod = hex(IRON.mid);
   for (let x = cx - half - 3; x <= cx + half + 3; x++) put(c, x, top, rod);
   for (let y = top + 1; y < top + len; y++) {
      const fromFoot = y - (top + len - half);
      for (let x = cx - half; x <= cx + half; x++) {
         const d = Math.abs(x - cx);
         if (cut === "swallow" && fromFoot > 0 && d < fromFoot) continue;
         if (cut === "point" && fromFoot > 0 && d > half - fromFoot) continue;
         const edge = d >= half - 1 || y < top + 3;
         let col = edge ? TRIM : x < cx - 1 ? CLOTH_LIT : CLOTH;
         if (cut === "fringe" && y >= top + len - 4) {
            if (mod(x - cx, 2) === 1) continue;
            col = TRIM;
         }
         put(c, x, y, col);
      }
   }
   const dy = top + Math.round(len * 0.42);
   const r = Math.max(3, Math.round(half * 0.5));
   for (let k = -r; k <= r; k++)
      for (let x = cx - r; x <= cx + r; x++) {
         const dx = Math.abs(x - cx);
         const ad = Math.abs(k);
         const on =
            device === "diamond"
               ? dx + ad === r
               : device === "ring"
                 ? Math.abs(Math.round(Math.hypot(dx, ad)) - r) === 0
                 : dx === 0 || ad === 0;
         const fill = device === "diamond" && dx + ad < r;
         if (on) put(c, x, dy + k, DEVICE);
         else if (fill) put(c, x, dy + k, TRIM);
      }
};

/** A banner on its own, as a sprite (the footer's lantern scene sways it
    in a breeze). */
export const BANNER_VARIANTS: [BannerCut, BannerDevice][] = [
   ["swallow", "diamond"],
   ["point", "ring"],
   ["fringe", "cross"],
];
export const paintBanner = (variant: number, len: number, half: number) => {
   const [cut, device] = BANNER_VARIANTS[variant % BANNER_VARIANTS.length];
   const c = make(half * 2 + 7, len + 1);
   banner(c, half + 3, 0, len, half, cut, device);
   return c;
};
