/* The cloister's stone (the footer's lantern scene, paint.ts): its unlit
   night palette, its stable hash noise and its 4 x 4 ordered dither, shared
   so the page's world (the ledges, the zones, the pilasters) is cut from the
   same stone pixel for pixel (answer 5). Pure. */

/* ---- colours (unlit night) ---- */
export const C = {
   sky: ["#0a0f1a", "#0d1424", "#101a2e"],
   balustrade: "#141c2c",
   railTop: "#1d2739",
   stone: ["#1a2233", "#192132", "#1c2537"],
   joint: "#131a27",
   ring: ["#1f293b", "#222c3f"],
   ringJoint: "#141b28",
   soffit: "#121927",
   reveal: "#151d2c",
   pierLit: "#26304a",
   pierShade: "#121826",
   block: "#222c40",
   blockTop: "#2c3850",
   blockUnder: "#111723",
   plinth: "#1e2738",
   slab: ["#18202e", "#1b2333"],
   slabJoint: "#0f141e",
   slabEdge: "#222c3e",
   wetSky: "#1c2a44",
} as const;

/* Parsed once per colour: the set paints every pixel of the stage, and
   parsing the same few dozen strings per pixel was most of its cost (unified
   direction, note 6). The picture is unchanged. */
const HEX = new Map<string, [number, number, number]>();
export const hex = (h: string): [number, number, number] => {
   let v = HEX.get(h);
   if (!v) {
      v = [
         parseInt(h.slice(1, 3), 16),
         parseInt(h.slice(3, 5), 16),
         parseInt(h.slice(5, 7), 16),
      ];
      HEX.set(h, v);
   }
   return v;
};

/** Small, stable hash noise in [0, 1). */
export const noise = (x: number, y: number, s = 0) => {
   const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
   return n - Math.floor(n);
};

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** 4x4 ordered-dither threshold in [0, 1). */
export const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/* ---- lantern light (the footer's rule, shared with the page's world) ---- */

/** A light's hue as 0 to 1 per channel. */
export type Tint = readonly [number, number, number];
export const tintOf = (h: string): Tint => {
   const [r, g, b] = hex(h);
   return [r / 255, g / 255, b / 255];
};
export const LIGHT = {
   cyan: tintOf("#04c6f3"),
   violet: tintOf("#ac67f4"),
   peach: tintOf("#fcb28e"),
} as const;

/** A night colour as lantern light of `light`'s hue lands on it: k = 0
    (none) to 1 (full). Mostly multiplied, so stone keeps its own texture
    and joints. */
export const relight = (
   r: number,
   g: number,
   b: number,
   k: number,
   light: Tint = LIGHT.cyan,
): [number, number, number] => [
   Math.min(255, r * (1 + 2.6 * k * light[0]) + 16 * k * light[0]),
   Math.min(255, g * (1 + 2.6 * k * light[1]) + 16 * k * light[1]),
   Math.min(255, b * (1 + 2.6 * k * light[2]) + 16 * k * light[2]),
];
