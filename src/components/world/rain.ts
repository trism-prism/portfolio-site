/* The rain (Tristan, 2026-12-01, second pass): three sheets of streaks,
   each a small pre-drawn tile repeated over the screen and sliding down by
   one tile on a CSS transform loop. The compositor moves them at the
   display's own rate, with no frame of script work, so the fall is even
   (the old canvas redrew 30 times a second and the steps showed). Far:
   short, dim, slow; mid; near: long and bright, only in the flanks, beside
   the column. It thickens as the page descends (a scroll-driven opacity in
   lantern.css). Off in Reduced. Pure but for the canvas the tiles are drawn
   on, and deterministic. */

interface Sheet {
   w: number;
   h: number;
   drops: number;
   len: [number, number];
   colour: string;
   /** px per second */
   speed: number;
}

export const RAIN = {
   far: {
      w: 192,
      h: 256,
      drops: 16,
      len: [4, 6],
      colour: "rgb(52 68 100 / 0.75)",
      speed: 180,
   },
   mid: {
      w: 256,
      h: 384,
      drops: 9,
      len: [8, 11],
      colour: "rgb(80 100 142 / 0.7)",
      speed: 340,
   },
   near: {
      w: 128,
      h: 512,
      drops: 4,
      len: [14, 18],
      colour: "rgb(126 146 188 / 0.6)",
      speed: 600,
   },
} satisfies Record<string, Sheet>;

/** One sheet's tile as a data URL (the CSP allows data:, not blob:). */
export const rainTile = (sheet: Sheet, seed: number) => {
   const c = document.createElement("canvas");
   c.width = sheet.w;
   c.height = sheet.h;
   const ctx = c.getContext("2d");
   if (!ctx) return "";
   let s = seed;
   const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
   };
   ctx.fillStyle = sheet.colour;
   for (let i = 0; i < sheet.drops; i++) {
      const x = Math.floor(rnd() * sheet.w);
      const y = Math.floor(rnd() * sheet.h);
      const len = Math.round(
         sheet.len[0] + rnd() * (sheet.len[1] - sheet.len[0]),
      );
      const half = Math.ceil(len / 2);
      // a streak in two runs a pixel apart (the footer's slant), wrapped
      // round the tile so the sheet repeats without a seam
      for (let k = 0; k < len; k++) {
         const yy = (y + k) % sheet.h;
         const xx = (k < half ? x : x - 1 + sheet.w) % sheet.w;
         ctx.fillRect(xx, yy, 1, 1);
      }
   }
   return c.toDataURL("image/png");
};
