/* The Lantern Hours lantern: one hand-placed pixel map, approved in the
   footer scene review (round 2). The footer scene and the intro both draw
   this exact lantern, so it can never drift between them.

   The glass centre is (LANTERN_OX, LANTERN_OY) in the map. Coordinates are
   art pixels; callers supply `put` on their own grid. */

export const LANTERN_MAP = [
   ".......k.......",
   "......khk......",
   ".......k.......",
   "......kik......",
   ".....kiihk.....",
   "....kiihiik....",
   "...kiiihiiik...",
   "..kkkkkkkkkkk..",
   "..khiiiiiiiik..",
   "...kkkkkkkkk...",
   "...kyyykyyyk...",
   "...kyllklllk...",
   "...koywkwyok...",
   "...koywkwwok...",
   "...kolwkwlok...",
   "...hkkkkkkkh...",
   "...koywkwyok...",
   "...koyykyyok...",
   "...kooykyook...",
   "...kkkkkkkkk...",
   "....khiiiik....",
   ".....kiiik.....",
   "......kik......",
   ".......k.......",
];
export const LANTERN_OX = 7;
export const LANTERN_OY = 13;

// [lit, dimmed by a draught, unlit]
const COLOURS: Record<string, [string, string, string]> = {
   k: ["#1d1915", "#1d1915", "#1d1915"],
   i: ["#3d342b", "#3d342b", "#3d342b"],
   h: ["#7a6650", "#6a5946", "#4a3f33"],
   o: ["#d9802a", "#b86a22", "#2a2018"],
   y: ["#f0a43a", "#d68f30", "#33271b"],
   l: ["#ffd98a", "#f0b85c", "#3a2d1f"],
   w: ["#fff1c8", "#ffd98a", "#40311f"],
};
export const IRON = {
   dark: "#1d1915",
   mid: "#3d342b",
   edge: "#7a6650",
} as const;

export type LanternState = "lit" | "dim" | "off";

/** The glass struck by the mascot's spark (intro, round 3): a white flash,
    then the spark's own three colours in turn before the flame catches.
    `prism` is the hero's lantern once lit (D-28): the spell's light, violet
    rim, cyan flame, lilac and white core; the footer scene's lantern takes
    it too (round 21). */
export type GlassFlash = "flash" | "cyan" | "violet" | "amber" | "prism";
const GLASS: Record<GlassFlash, Record<string, string>> = {
   flash: { o: "#f1f8fb", y: "#f1f8fb", l: "#f1f8fb", w: "#f1f8fb" },
   cyan: { o: "#008ac4", y: "#04c6f3", l: "#04c6f3", w: "#f1f8fb" },
   violet: { o: "#726bf6", y: "#ac67f4", l: "#d1befb", w: "#f1f8fb" },
   amber: { o: "#d9802a", y: "#fcb28e", l: "#fdc9c2", w: "#fff1c8" },
   prism: { o: "#726bf6", y: "#04c6f3", l: "#d1befb", w: "#f1f8fb" },
};

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** Draws the lantern with its glass centred on (cx, cy). `fade` (0 to 1)
    dissolves it in ordered-dither steps: at 1 nothing is drawn. `glass`
    recolours the glass while the spark strikes it. */
export const drawLanternBody = (
   put: (x: number, y: number, c: string) => void,
   cx: number,
   cy: number,
   state: LanternState = "lit",
   fade = 0,
   glass?: GlassFlash,
) => {
   const pick = state === "lit" ? 0 : state === "dim" ? 1 : 2;
   const top = cy - LANTERN_OY;
   const left = cx - LANTERN_OX;
   LANTERN_MAP.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
         const ch = row[x];
         if (ch === "." || bayer(left + x, top + y) < fade) continue;
         put(
            left + x,
            top + y,
            (glass && GLASS[glass][ch]) || COLOURS[ch][pick],
         );
      }
   });
};
