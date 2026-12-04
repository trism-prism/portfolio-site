import { useId } from "react";
import { motion } from "motion/react";
import {
   Bar,
   Label,
   Packet,
   Panel,
   Pip,
   Shell,
   Trace,
   Wire,
} from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W06,
   W10,
   W16,
   W25,
   W55,
   clock,
   line,
   lit,
   loopProps,
   ride,
   route,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";
import { held } from "../kit/beats";

/*
 * 2D Visibility & Lighting Engine (docs/redesign/covers/2d-visibility-engine.md),
 * drawn from the app itself: the floor with its walls and light, and the side
 * panel's Method toggle and One ray legend. The README's own pair of pictures:
 * "All walls: every ray tests every wall" and "Grid: each ray tests only walls
 * in the squares it crosses" (orange = tested, grey = skipped).
 * 1. All walls: every wall lights, and the ray rides out to its hit.
 * 2. The toggle steps to Grid: the same ray, and only the squares it crosses
 *    light, in order, with the walls in them. Same hit.
 * 3. The rays fan out from the light and the lit area draws, then fills.
 * The squares, the checked walls, the hit and the lit area are computed when
 * the module loads from the walls below (an Amanatides-Woo walk, a
 * segment-square clip and an angular sweep), so the drawing is real geometry.
 * One 6 s loop, 12 animated nodes; everything holds to 0.9, gone by 0.94.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* ---------------- the floor ---------------- */

const X0 = 26;
const Y0 = 20;
const CELL = 18;
const COLS = 11;
const ROWS = 7;
const X1 = X0 + COLS * CELL;
const Y1 = Y0 + ROWS * CELL;
const LIGHT: Pt = [107, 83];

type Seg = readonly [Pt, Pt];
const seg = (ax: number, ay: number, bx: number, by: number): Seg => [
   [ax, ay],
   [bx, by],
];
/* short walls spread out, like the engine's Forest scene */
const WALLS: Seg[] = [
   /* the one the ray hits */
   seg(200, 62, 204, 80),
   /* in squares the ray crosses, but missed */
   seg(138, 88, 148, 91),
   seg(174, 58, 184, 62),
   /* everywhere else */
   seg(40, 36, 52, 44),
   seg(70, 28, 84, 30),
   seg(118, 34, 124, 48),
   seg(150, 30, 164, 40),
   seg(196, 30, 212, 34),
   seg(64, 70, 70, 84),
   seg(44, 118, 56, 130),
   seg(80, 104, 82, 120),
   seg(118, 124, 132, 126),
   seg(160, 110, 170, 124),
   seg(198, 118, 214, 128),
];
const EDGES: Seg[] = [
   seg(X0, Y0, X1, Y0),
   seg(X1, Y0, X1, Y1),
   seg(X1, Y1, X0, Y1),
   seg(X0, Y1, X0, Y0),
];
const ALL = [...WALLS, ...EDGES];

/* ---------------- geometry ---------------- */

/* where a ray o + t d first meets segment [a, b], as t, or null */
const hit = (o: Pt, d: Pt, [a, b]: Seg): number | null => {
   const ex = b[0] - a[0];
   const ey = b[1] - a[1];
   const den = d[0] * ey - d[1] * ex;
   if (Math.abs(den) < 1e-9) return null;
   const wx = a[0] - o[0];
   const wy = a[1] - o[1];
   const t = (wx * ey - wy * ex) / den;
   const u = (wx * d[1] - wy * d[0]) / den;
   return t > 1e-6 && u >= -1e-9 && u <= 1 + 1e-9 ? t : null;
};

const nearest = (o: Pt, d: Pt) =>
   Math.min(...ALL.map((s) => hit(o, d, s) ?? Infinity));

const along = (o: Pt, d: Pt, t: number): Pt => [
   o[0] + d[0] * t,
   o[1] + d[1] * t,
];

/* a ray at every wall end and corner, and a hair either side of it, each to
   its nearest wall, in angle order */
const ENDS = ALL.flatMap(([a, b]) => [a, b]);
const toward = (a: number): Pt => {
   const d: Pt = [Math.cos(a), Math.sin(a)];
   return along(LIGHT, d, nearest(LIGHT, d));
};
const angleOf = ([x, y]: Pt) => Math.atan2(y - LIGHT[1], x - LIGHT[0]);
const fmt = (v: number) => Math.round(v * 100) / 100;
const pt = ([x, y]: Pt) => `${fmt(x)},${fmt(y)}`;
const REGION_D = `M${ENDS.map(angleOf)
   .flatMap((a) => [a - 1e-4, a, a + 1e-4])
   .sort((p, q) => p - q)
   .map((a) => pt(toward(a)))
   .join(" L")} Z`;
/* the app's All rays view: one ray to each wall end and corner */
const FAN_D = [...new Set(ENDS.map(angleOf))]
   .map((a) => `M${pt(LIGHT)} L${pt(toward(a))}`)
   .join(" ");

/* Amanatides-Woo: the squares a ray o + t d crosses for t in [0, end] */
const walk = (o: Pt, d: Pt, end: number): Pt[] => {
   let cx = Math.floor((o[0] - X0) / CELL);
   let cy = Math.floor((o[1] - Y0) / CELL);
   const sx = Math.sign(d[0]);
   const sy = Math.sign(d[1]);
   let tx = sx ? (X0 + (cx + (sx > 0 ? 1 : 0)) * CELL - o[0]) / d[0] : Infinity;
   let ty = sy ? (Y0 + (cy + (sy > 0 ? 1 : 0)) * CELL - o[1]) / d[1] : Infinity;
   const dx = sx ? CELL / Math.abs(d[0]) : Infinity;
   const dy = sy ? CELL / Math.abs(d[1]) : Infinity;
   const cells: Pt[] = [];
   let t = 0;
   while (t <= end) {
      cells.push([cx, cy]);
      if (tx < ty) {
         t = tx;
         tx += dx;
         cx += sx;
      } else {
         t = ty;
         ty += dy;
         cy += sy;
      }
   }
   return cells;
};

/* does wall [a, b] touch square (cx, cy)? (Liang-Barsky clip) */
const touches = ([a, b]: Seg, [cx, cy]: Pt) => {
   const lo: Pt = [X0 + cx * CELL, Y0 + cy * CELL];
   const d: Pt = [b[0] - a[0], b[1] - a[1]];
   let t0 = 0;
   let t1 = 1;
   for (const [p, q] of [
      [-d[0], a[0] - lo[0]],
      [d[0], lo[0] + CELL - a[0]],
      [-d[1], a[1] - lo[1]],
      [d[1], lo[1] + CELL - a[1]],
   ]) {
      if (p === 0) {
         if (q < 0) return false;
      } else {
         const r = q / p;
         if (p < 0) t0 = Math.max(t0, r);
         else t1 = Math.min(t1, r);
      }
   }
   return t0 <= t1;
};

/* ---------------- the ray ---------------- */

const AIM: Pt = [202, 72];
const DIR: Pt = [AIM[0] - LIGHT[0], AIM[1] - LIGHT[1]];
const REACH = nearest(LIGHT, DIR);
const HIT_AT = along(LIGHT, DIR, REACH);
const CROSSED = walk(LIGHT, DIR, REACH);
const CHECKED = WALLS.filter((w) => CROSSED.some((c) => touches(w, c)));
const RAY = route(line(LIGHT, HIT_AT));

/* the grid reveal runs from the light's square to the last square's edge */
const REVEAL_X0 = X0 + CROSSED[0][0] * CELL;
const REVEAL_X1 = X0 + (Math.max(...CROSSED.map(([cx]) => cx)) + 1) * CELL;

/* ---------------- timeline ---------------- */

const ALL_STOPS: Stop[] = [
   [0.08, 0],
   [0.19, 1],
];
const GRID_STOPS: Stop[] = [
   [0.37, 0],
   [0.48, 1],
];
const HEAD_ALL = beat(ride(RAY, ALL_STOPS));
const HEAD_GRID = ride(RAY, GRID_STOPS);
const LIT_ALL = beat(lit(ALL_STOPS, 0.28));
const LIT_GRID = beat(lit(GRID_STOPS, 0.58));

/* the toggle: ALL WALLS, then GRID; back while hidden */
const TOGGLE_STEP = 20;
const TOGGLE = beat({
   times: [0, 0.3, 0.34, HOLD, GONE, 0.95, 1],
   opacity: [1, 1, 1, 1, 0, 0, 1],
   y: [0, 0, TOGGLE_STEP, TOGGLE_STEP, TOGGLE_STEP, 0, 0],
});
/* All walls: every wall is checked */
const ALL_CHECKED = beat({
   times: [0, 0.04, 0.07, 0.28, 0.31, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
/* Grid: the reveal follows the ray's head, square by square */
const xOf = (v: number | string) => (parseFloat(String(v)) / 100) * 320;
const headXs = (HEAD_GRID.x ?? []).map(xOf);
const revealAt = (x: number) =>
   Math.min(1, Math.max(0, (x + 4 - REVEAL_X0) / (REVEAL_X1 - REVEAL_X0)));
const lastHead = HEAD_GRID.times.length - 1;
const REVEAL: Keys = {
   times: [...HEAD_GRID.times.slice(0, lastHead), 0.61, 0.62, 1],
   scaleX: [
      ...headXs
         .slice(0, lastHead)
         .map((x, i) => (i >= lastHead - 1 ? 1 : revealAt(x))),
      1,
      0,
      0,
   ],
   ease: "linear",
};
const GRID_SHOWN = beat({
   times: [0, 0.36, 0.37, 0.58, 0.61, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
/* where it hits, once per method */
const HIT = beat({
   times: [0, 0.19, 0.21, 0.28, 0.31, 0.48, 0.5, 0.58, 0.61, 1],
   opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 0.4, 0.4, 1, 1, 0.4, 0.4],
});
/* every ray: the fan, the outline drawing round, then the fill */
const FANNED = beat(held(0.62, HOLD, GONE));
const OUTLINE = beat({
   times: [0, 0.64, 0.76, HOLD, GONE, 1],
   pathLength: [0, 0, 1, 1, 1, 0],
   opacity: [0, 1, 1, 1, 0, 0],
   ease: "linear",
});
const FILLED = beat(held(0.72, HOLD, GONE));

/* ---------------- parts ---------------- */

const GRID_D = [
   ...Array.from(
      { length: COLS - 1 },
      (_, i) => `M${X0 + (i + 1) * CELL},${Y0} V${Y1}`,
   ),
   ...Array.from(
      { length: ROWS - 1 },
      (_, i) => `M${X0},${Y0 + (i + 1) * CELL} H${X1}`,
   ),
].join(" ");

const wallD = ([a, b]: Seg) => `M${pt(a)} L${pt(b)}`;
const Walls = ({ walls, stroke }: { walls: Seg[]; stroke: string }) => (
   <path
      d={walls.map(wallD).join(" ")}
      fill="none"
      stroke={stroke}
      strokeWidth={2.2}
      strokeLinecap="round"
   />
);

const Floor = ({ tint }: TintProps) => {
   const clipId = useId();
   return (
      <>
         <Panel box={[X0, Y0, COLS * CELL, ROWS * CELL]} rx={4} />
         <motion.g {...loopProps(FILLED)}>
            <path d={REGION_D} fill={`${tint}1a`} />
         </motion.g>
         <Wire d={GRID_D} stroke={W06} />
         <motion.g {...loopProps(FANNED)}>
            <path
               d={FAN_D}
               fill="none"
               stroke={`${tint}40`}
               strokeWidth={0.6}
            />
         </motion.g>
         <Trace d={REGION_D} color={`${tint}b3`} width={1.2} loop={OUTLINE} />
         <defs>
            <clipPath id={clipId}>
               <motion.rect
                  x={REVEAL_X0}
                  y={Y0}
                  width={REVEAL_X1 - REVEAL_X0}
                  height={ROWS * CELL}
                  style={{ originX: 0 }}
                  {...loopProps(beat(REVEAL))}
               />
            </clipPath>
         </defs>
         <Trace d={RAY.d} color={`${tint}66`} width={1.2} loop={LIT_ALL} />
         <Trace d={RAY.d} color={`${tint}66`} width={1.2} loop={LIT_GRID} />
         <Walls walls={WALLS} stroke={W25} />
         <motion.g {...loopProps(ALL_CHECKED)}>
            <Walls walls={WALLS} stroke={tint} />
         </motion.g>
         {/* Grid: the squares the ray crosses and the walls in them */}
         <motion.g clipPath={`url(#${clipId})`} {...loopProps(GRID_SHOWN)}>
            {CROSSED.map(([cx, cy]) => (
               <rect
                  key={`${cx},${cy}`}
                  x={X0 + cx * CELL + 1}
                  y={Y0 + cy * CELL + 1}
                  width={CELL - 2}
                  height={CELL - 2}
                  rx={2}
                  fill={`${tint}14`}
                  stroke={`${tint}40`}
                  vectorEffect={NON_SCALING}
               />
            ))}
            <Walls walls={CHECKED} stroke={tint} />
         </motion.g>
         <circle
            cx={LIGHT[0]}
            cy={LIGHT[1]}
            r={5}
            fill={INK}
            stroke={`${tint}80`}
            vectorEffect={NON_SCALING}
         />
         <circle cx={LIGHT[0]} cy={LIGHT[1]} r={2.5} fill={tint} />
      </>
   );
};

/* the app's side panel: Method, Show, the legend */
const SIDE: Box = [232, Y0, 62, ROWS * CELL];
const PILL_X = 236;
const PILL_W = 54;
const PILL_Y = [32, 52];
const LEGEND_Y = [118, 132];

const Side = ({ tint }: TintProps) => (
   <>
      <Panel box={SIDE} rx={6} />
      {PILL_Y.map((y) => (
         <rect
            key={y}
            x={PILL_X}
            y={y - 7}
            width={PILL_W}
            height={14}
            rx={4}
            fill={W06}
            stroke={W10}
            vectorEffect={NON_SCALING}
         />
      ))}
      <motion.g {...loopProps(TOGGLE)}>
         <rect
            x={PILL_X}
            y={PILL_Y[0] - 7}
            width={PILL_W}
            height={14}
            rx={4}
            fill={`${tint}1a`}
            stroke={`${tint}99`}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
      {/* Show: light only, squares, one ray, all rays */}
      <Wire d={`M${SIDE[0]},70 H${SIDE[0] + SIDE[2]}`} stroke={W06} />
      {[80, 90, 100].map((y, i) => (
         <g key={y}>
            <Bar box={[PILL_X + 2, y - 2, 4, 4]} fill={i === 1 ? W25 : W16} />
            <Bar box={[PILL_X + 10, y - 1.5, 30 - i * 6, 3]} fill={W16} />
         </g>
      ))}
      <Wire d={`M${SIDE[0]},108 H${SIDE[0] + SIDE[2]}`} stroke={W06} />
      <Bar box={[PILL_X + 2, LEGEND_Y[0] - 1.2, 10, 2.4]} fill={tint} />
      <Bar box={[PILL_X + 2, LEGEND_Y[1] - 1.2, 10, 2.4]} fill={W25} />
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Floor tint={tint} />
      <Side tint={tint} />
   </>
);

export default function RayWalkScene({ tint }: Readonly<TintProps>) {
   return (
      <Shell
         tint={tint}
         focus="44% 46%"
         texture={DOTS}
         stage={<Stage tint={tint} />}
      >
         <Packet color={tint} loop={HEAD_ALL} />
         <Packet color={tint} loop={beat(HEAD_GRID)} />
         <Pip at={HIT_AT} size={5} color={tint} loop={HIT} />
         <Label at={[PILL_X + 5, PILL_Y[0]]} color={W55}>
            ALL WALLS
         </Label>
         <Label at={[PILL_X + 5, PILL_Y[1]]} color={W55}>
            GRID
         </Label>
         <Label at={[PILL_X + 16, LEGEND_Y[0]]} color={W55}>
            CHECKED
         </Label>
         <Label at={[PILL_X + 16, LEGEND_Y[1]]} color={W55}>
            SKIPPED
         </Label>
      </Shell>
   );
}
