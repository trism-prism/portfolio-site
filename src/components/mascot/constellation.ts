/* Facet's constellation at Focus Areas (Tristan, 2026-12-01): drawn live,
   on the sprite's own pixel grid, over the seated figure whose fingertip
   is raised. Pure but for the shape picker's randomness.

   - Rest (loops, never completes): a new shape's stars fade in; Facet draws
     its lines one by one, but only about two thirds of them; the half-drawn
     shape holds a moment, fades, and the next shape's stars appear. A thin
     thread runs from the fingertip to the line being drawn.
   - Hover (the gesture): the remaining lines sweep in, the finished shape
     flares in the prism's colours, then fades; the next shape follows.
   - Reduced: the current shape complete and still.
   The shapes come at random, never the same one twice in a row. */

type Pt = readonly [number, number];
interface Shape {
   pts: Pt[];
   edges: [number, number][];
}

/* Each shape in a 30 x 26 box, y down. */
const SHAPES: Shape[] = [
   // a sword
   {
      pts: [
         [15, 0],
         [15, 15],
         [8, 15],
         [22, 15],
         [15, 19],
         [15, 25],
      ],
      edges: [
         [0, 1],
         [2, 3],
         [1, 4],
         [4, 5],
      ],
   },
   // a lantern
   {
      pts: [
         [15, 0],
         [9, 6],
         [21, 6],
         [9, 18],
         [21, 18],
         [15, 24],
      ],
      edges: [
         [0, 1],
         [0, 2],
         [1, 3],
         [2, 4],
         [3, 5],
         [4, 5],
         [1, 2],
      ],
   },
   // a key
   {
      pts: [
         [5, 4],
         [11, 0],
         [11, 9],
         [17, 4],
         [29, 4],
         [29, 9],
         [24, 4],
         [24, 8],
      ],
      edges: [
         [0, 1],
         [1, 3],
         [3, 2],
         [2, 0],
         [3, 4],
         [4, 5],
         [6, 7],
      ],
   },
   // a crown
   {
      pts: [
         [2, 22],
         [28, 22],
         [2, 6],
         [9, 14],
         [15, 2],
         [21, 14],
         [28, 6],
      ],
      edges: [
         [0, 1],
         [0, 2],
         [2, 3],
         [3, 4],
         [4, 5],
         [5, 6],
         [6, 1],
      ],
   },
   // a crescent
   {
      pts: [
         [18, 0],
         [8, 4],
         [3, 13],
         [8, 22],
         [18, 25],
         [12, 19],
         [10, 13],
         [12, 6],
      ],
      edges: [
         [0, 1],
         [1, 2],
         [2, 3],
         [3, 4],
         [4, 5],
         [5, 6],
         [6, 7],
         [7, 0],
      ],
   },
   // the prism, splitting light
   {
      pts: [
         [12, 2],
         [2, 22],
         [22, 22],
         [0, 12],
         [28, 8],
         [29, 14],
         [27, 20],
      ],
      edges: [
         [0, 1],
         [1, 2],
         [2, 0],
         [3, 0],
         [0, 4],
         [0, 5],
         [0, 6],
      ],
   },
   // a star
   {
      pts: [
         [15, 0],
         [19, 10],
         [29, 10],
         [21, 16],
         [24, 25],
         [15, 20],
         [6, 25],
         [9, 16],
         [1, 10],
         [11, 10],
      ],
      edges: [
         [0, 1],
         [1, 2],
         [2, 3],
         [3, 4],
         [4, 5],
         [5, 6],
         [6, 7],
         [7, 8],
         [8, 9],
         [9, 0],
      ],
   },
   // a bird in flight
   {
      pts: [
         [0, 8],
         [8, 4],
         [15, 10],
         [22, 4],
         [30, 8],
         [15, 16],
         [12, 20],
         [18, 20],
      ],
      edges: [
         [0, 1],
         [1, 2],
         [2, 3],
         [3, 4],
         [2, 5],
         [5, 6],
         [5, 7],
      ],
   },
];

const IDLE_MS = 5600;
const FADE_IN = 600;
const DRAW_TO = 3600;
const FADE_FROM = 4600;
const SWEEP = 0.35; // share of the gesture spent finishing the lines

const STAR = [235, 248, 251] as const;
const LINE = [4, 198, 243] as const;
const DIM = [11, 98, 126] as const;
const PRISM = [
   [4, 198, 243],
   [172, 103, 244],
   [252, 178, 142],
   [241, 248, 251],
] as const;

type Put = (x: number, y: number, rgb: readonly number[], a: number) => void;

const line = (
   put: Put,
   a: Pt,
   b: Pt,
   t: number,
   rgb: readonly number[],
   alpha: number,
) => {
   const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
   const k = Math.round(n * t);
   for (let i = 0; i <= k; i++) {
      const f = n ? i / n : 0;
      put(
         Math.round(a[0] + (b[0] - a[0]) * f),
         Math.round(a[1] + (b[1] - a[1]) * f),
         rgb,
         alpha,
      );
   }
};

export const createConstellation = () => {
   let shape = Math.floor(Math.random() * SHAPES.length);
   let cycleAt = -1;
   let wasGesture = false;
   const next = () => {
      let n = shape;
      while (n === shape) n = Math.floor(Math.random() * SHAPES.length);
      shape = n;
   };

   /**
    * Draws onto the figure's stage. `tip` is the fingertip in stage px;
    * `gesture` the gesture's progress (0 to 1) or -1 at rest.
    */
   const draw = (
      put: Put,
      tip: Pt,
      now: number,
      gesture: number,
      reduced: boolean,
   ) => {
      const s = SHAPES[shape];
      // the shape sits up and to the left of the fingertip (Facet faces
      // left, the hand raised out over the ledge)
      const o: Pt = [tip[0] - 24, tip[1] - 30];
      const at = (i: number): Pt => [o[0] + s.pts[i][0], o[1] + s.pts[i][1]];
      const all = s.edges.length;
      const shown = Math.ceil((all * 2) / 3);

      if (reduced) {
         s.edges.forEach(([i, j]) => line(put, at(i), at(j), 1, LINE, 0.7));
         s.pts.forEach((_, i) => put(...at(i), STAR, 1));
         return;
      }

      if (gesture >= 0) {
         wasGesture = true;
         const sweep = Math.min(1, gesture / SWEEP);
         const flare = gesture > SWEEP ? (gesture - SWEEP) / (1 - SWEEP) : 0;
         const fade = flare > 0.75 ? 1 - (flare - 0.75) / 0.25 : 1;
         s.edges.forEach(([i, j], e) => {
            if (e < shown) return line(put, at(i), at(j), 1, LINE, 0.8 * fade);
            const k = (e - shown) / Math.max(1, all - shown);
            const t = Math.max(0, Math.min(1, (sweep - k) * (all - shown)));
            const rgb =
               flare > 0 ? PRISM[(e + Math.floor(now / 120)) % 4] : LINE;
            if (t > 0) line(put, at(i), at(j), t, rgb, 0.9 * fade);
         });
         s.pts.forEach((_, i) => {
            const [x, y] = at(i);
            const rgb =
               flare > 0 ? PRISM[(i + Math.floor(now / 90)) % 4] : STAR;
            put(x, y, rgb, fade);
            if (flare > 0 && flare < 0.75)
               for (const [dx, dy] of [
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1],
               ])
                  put(x + dx, y + dy, rgb, 0.6 * fade);
         });
         return;
      }
      if (wasGesture) {
         // after a flare: a new shape, from the start
         wasGesture = false;
         next();
         cycleAt = now;
         return;
      }
      if (cycleAt < 0) cycleAt = now;
      let t = now - cycleAt;
      if (t >= IDLE_MS) {
         next();
         cycleAt = now;
         t = 0;
      }
      const alpha =
         t < FADE_IN
            ? t / FADE_IN
            : t > FADE_FROM
              ? 1 - (t - FADE_FROM) / (IDLE_MS - FADE_FROM)
              : 1;
      const drawing =
         Math.max(0, Math.min(1, (t - FADE_IN) / (DRAW_TO - FADE_IN))) * shown;
      s.edges.forEach(([i, j], e) => {
         if (e >= shown) return;
         const k = Math.max(0, Math.min(1, drawing - e));
         if (k > 0) line(put, at(i), at(j), k, LINE, 0.75 * alpha);
         // the thread from the fingertip to the line being drawn
         if (k > 0 && k < 1) {
            const a = at(i);
            const b = at(j);
            const end: Pt = [
               a[0] + (b[0] - a[0]) * k,
               a[1] + (b[1] - a[1]) * k,
            ];
            line(
               put,
               tip,
               [Math.round(end[0]), Math.round(end[1])],
               1,
               DIM,
               0.5 * alpha,
            );
         }
      });
      s.pts.forEach((_, i) => {
         const twinkle = 0.75 + 0.25 * Math.sin(now / 300 + i * 1.7);
         put(...at(i), STAR, alpha * twinkle);
      });
   };

   return { draw };
};

/** Where the constellation reaches above the figure, for the stage's room. */
export const CONSTELLATION_ROOM = 32;
