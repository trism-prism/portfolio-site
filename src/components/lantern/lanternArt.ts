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
export const IRON = { dark: "#1d1915", mid: "#3d342b", edge: "#7a6650" } as const;

export type LanternState = "lit" | "dim" | "off";

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

/** Draws the lantern with its glass centred on (cx, cy). `fade` (0 to 1)
    dissolves it in ordered-dither steps: at 1 nothing is drawn. */
export const drawLanternBody = (
   put: (x: number, y: number, c: string) => void,
   cx: number,
   cy: number,
   state: LanternState = "lit",
   fade = 0,
) => {
   const pick = state === "lit" ? 0 : state === "dim" ? 1 : 2;
   const top = cy - LANTERN_OY;
   const left = cx - LANTERN_OX;
   LANTERN_MAP.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
         const ch = row[x];
         if (ch === "." || bayer(left + x, top + y) < fade) continue;
         put(left + x, top + y, COLOURS[ch][pick]);
      }
   });
};
