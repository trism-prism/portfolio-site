/* The About tower's clock (Tristan, round 6, 2026-12-04): a plain analog
   clock on the city's 1 px grid. A white face, black Roman numerals (IV,
   not IIII), ticks and hands, a dark iron bezel. An hour and a minute hand,
   no seconds hand, both moving continuously, so it reads right to the
   second. It shows the visitor's own local time from their computer's
   clock; where the browser won't say which zone it is in (no Intl, or a
   privacy mode reporting plain UTC), Eastern Time. No readout: the dial is
   the only display. Pure. */

import type { RGB } from "./kit";
import { bayer, hex } from "../stone";

const FACE = hex("#f2eee4") as RGB;
const FACE_SH = hex("#dcd6c8") as RGB;
const INK = hex("#14151b") as RGB;
const BZ = {
   dark: hex("#0d0e16") as RGB,
   mid: hex("#23263a") as RGB,
   edge: hex("#5d6284") as RGB,
};

type Glyphs = Record<"I" | "V" | "X", string[]>;
const BIG: Glyphs = {
   I: ["1", "1", "1", "1", "1", "1", "1"],
   V: ["10001", "10001", "10001", "01010", "01010", "01010", "00100"],
   X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
};
const SMALL: Glyphs = {
   I: ["1", "1", "1", "1", "1"],
   V: ["101", "101", "101", "010", "010"],
   X: ["101", "101", "010", "101", "101"],
};
const ROMAN = [
   "XII",
   "I",
   "II",
   "III",
   "IV",
   "V",
   "VI",
   "VII",
   "VIII",
   "IX",
   "X",
   "XI",
] as const;

export type Put = (x: number, y: number, c: RGB) => void;
export interface ClockTime {
   h: number;
   m: number;
   s: number;
   ms: number;
}

/** The dial's radius from its centre: the face R and the 3 px bezel. */
export const dialOuter = (R: number) => R + 3;

const big = (R: number) => R >= 36;
const chapter = (R: number) => (big(R) ? 15 : 11);

/** The face, bezel, chapter ring, ticks and numerals: everything but the
    hands. */
export const drawFace = (put: Put, cx: number, cy: number, R: number) => {
   const G = big(R) ? BIG : SMALL;
   const gh = big(R) ? 7 : 5;
   const chap = chapter(R);
   const outer = dialOuter(R);
   for (let y = Math.floor(cy - outer - 1); y <= cy + outer + 1; y++)
      for (let x = Math.floor(cx - outer - 1); x <= cx + outer + 1; x++) {
         const dx = x - cx;
         const dy = y - cy;
         const d = Math.hypot(dx, dy);
         if (d > outer) continue;
         let c: RGB;
         if (d > R) c = d > R + 2 ? BZ.dark : dx + dy < 0 ? BZ.edge : BZ.mid;
         else {
            // a touch of shade dithered in at the rim
            const t = (d - (R - 4)) / 4 + (bayer(x, y) - 0.5) * 0.8;
            c = t > 0.5 ? FACE_SH : FACE;
         }
         put(x, y, c);
      }
   for (let k = 0; k < 360; k++) {
      const a = (k / 360) * Math.PI * 2;
      put(
         Math.round(cx + Math.cos(a) * (R - chap)),
         Math.round(cy + Math.sin(a) * (R - chap)),
         INK,
      );
   }
   for (let m = 0; m < 60; m++) {
      const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
      const n = m % 5 ? 1 : big(R) ? 3 : 2;
      for (let k = 0; k < n; k++) {
         const r = R - 2 - k;
         put(
            Math.round(cx + Math.cos(a) * r),
            Math.round(cy + Math.sin(a) * r),
            INK,
         );
      }
   }
   ROMAN.forEach((txt, h) => {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const r = R - (big(R) ? 10 : 7.5);
      const chars = [...txt] as (keyof Glyphs)[];
      const wd =
         chars.reduce((w, ch) => w + G[ch][0].length, 0) + chars.length - 1;
      let gx = Math.round(cx + Math.cos(a) * r - wd / 2);
      const gy = Math.round(cy + Math.sin(a) * r - gh / 2);
      for (const ch of chars) {
         G[ch].forEach((row, ry) =>
            [...row].forEach((v, rx) => {
               if (v === "1") put(gx + rx, gy + ry, INK);
            }),
         );
         gx += G[ch][0].length + 1;
      }
   });
};

/** The hands and the boss, rasterised by distance to each hand's centre
    line so they keep their shape at every angle: the hour short and broad
    with a spade, the minute long and fine, both tapering. */
export const drawHands = (
   put: Put,
   cx: number,
   cy: number,
   R: number,
   t: ClockTime,
) => {
   const B = big(R);
   const sec = t.s + t.ms / 1000;
   const hours = (t.h % 12) + t.m / 60 + sec / 3600;
   const mins = t.m + sec / 60;
   const hand = (
      frac: number,
      len: number,
      tail: number,
      w0: number,
      w1: number,
      spade: { at: number; l: number; w: number } | null,
   ) => {
      const a = frac * Math.PI * 2 - Math.PI / 2;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const reach = len + 4;
      for (let y = Math.floor(cy - reach); y <= cy + reach; y++)
         for (let x = Math.floor(cx - reach); x <= cx + reach; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const u = dx * ux + dy * uy;
            const v = -dx * uy + dy * ux;
            let on = false;
            if (u >= -tail && u <= len)
               on = Math.abs(v) <= w0 + (w1 - w0) * (Math.max(0, u) / len);
            if (
               spade &&
               Math.abs(u - spade.at) / spade.l + Math.abs(v) / spade.w <= 1
            )
               on = true;
            if (on) put(x, y, INK);
         }
   };
   const hl = (R - chapter(R)) * 0.72;
   hand(hours / 12, hl, B ? 5 : 3, B ? 1.6 : 1.1, B ? 1 : 0.6, {
      at: hl - (B ? 2 : 1),
      l: B ? 4.5 : 3,
      w: B ? 3.2 : 2.2,
   });
   hand(mins / 60, R - 4, B ? 7 : 4, B ? 1.1 : 0.7, B ? 0.6 : 0.5, null);
   const b = B ? 2 : 1;
   for (let j = -b; j <= b; j++)
      for (let i = -b; i <= b; i++)
         if (Math.abs(i) + Math.abs(j) <= b)
            put(Math.round(cx + i), Math.round(cy + j), INK);
};

export const EASTERN = "America/New_York";
const PLAIN_UTC = /^(Etc\/)?(UTC|GMT|Universal|Zulu)$/i;

/** The visitor's own time zone, or Eastern where the browser won't say. */
export const zoneOf = (): string => {
   try {
      const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return z && !PLAIN_UTC.test(z) ? z : EASTERN;
   } catch {
      return EASTERN;
   }
};

const formats = new Map<string, Intl.DateTimeFormat>();
/** The wall time in `zone` at `ms`, to the millisecond. */
export const clockTime = (ms: number, zone: string): ClockTime => {
   let fmt = formats.get(zone);
   if (!fmt) {
      try {
         fmt = new Intl.DateTimeFormat("en-US", {
            timeZone: zone,
            hourCycle: "h23",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
         });
      } catch {
         fmt = new Intl.DateTimeFormat("en-US", {
            timeZone: EASTERN,
            hourCycle: "h23",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
         });
      }
      formats.set(zone, fmt);
   }
   const p: Record<string, string> = {};
   for (const { type, value } of fmt.formatToParts(new Date(ms)))
      p[type] = value;
   return {
      h: Number(p.hour) % 24,
      m: Number(p.minute),
      s: Number(p.second),
      ms: ((ms % 1000) + 1000) % 1000,
   };
};
