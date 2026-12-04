import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import { Bar, Label, Panel, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W06,
   W10,
   W16,
   W55,
   W70,
   clock,
   loopProps,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, TintProps } from "../kit/sceneTokens";

/*
 * Crumble Rumble, on the kit in the grid-of-states kind (round 74): "Roblox
 * falling-tile survival game" (README). The server's scan cracks the hex tile
 * under each player ten times a second; the tile drops after its delay; a
 * player who falls below the floors is marked out (Round.luau, Arena.luau),
 * and the last one standing wins the round.
 *   1. The round goes LIVE on a floor of hex tiles, two players on it.
 *   2. Player one keeps moving: each tile CRACKS under it and drops once
 *      it has stepped off.
 *   3. Player two stands still; its tile cracks and drops, and it falls to
 *      the floor below: OUT. The count of players left drops to one.
 *   4. The last one standing is the WINNER.
 * One 6 s loop, 12 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* pointy-top hexes */
const R = 11;
const W = Math.sqrt(3) * R;
const COLS = 7;
const ROWS = 5;
const ORIGIN: Pt = [36, 30];
const at = (c: number, r: number): Pt => [
   ORIGIN[0] + c * W + (r % 2) * (W / 2),
   ORIGIN[1] + r * R * 1.5,
];
const hexD = ([x, y]: Pt, r = R - 1) =>
   Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${i ? "L" : "M"}${(x + r * Math.cos(a)).toFixed(2)},${(y + r * Math.sin(a)).toFixed(2)}`;
   }).join(" ") + " Z";
const CELLS: [number, number][] = Array.from({ length: ROWS }, (_, r) =>
   Array.from({ length: COLS }, (_, c): [number, number] => [c, r]),
).flat();

/* the players' tiles: one moves on, the other stands still */
const P1_PATH: [number, number][] = [
   [1, 2],
   [2, 2],
   [2, 1],
];
const P2_TILE: [number, number] = [5, 3];
const key = ([c, r]: [number, number]) => `${c}-${r}`;
const FALLING = [P1_PATH[0], P1_PATH[1], P2_TILE];

/* the round panel */
const ROUND: Box = [214, 18, 80, 124];

/* ---------- timeline ---------- */

const STEP_1 = 0.18;
const STEP_2 = 0.38;
const P1_X = P1_PATH.map((t) => at(...t)[0] - at(...P1_PATH[0])[0]);
const P1_Y = P1_PATH.map((t) => at(...t)[1] - at(...P1_PATH[0])[1]);

const P1 = beat({
   times: [
      0,
      0.04,
      STEP_1 - 0.04,
      STEP_1,
      STEP_2 - 0.04,
      STEP_2,
      HOLD,
      GONE,
      1,
   ],
   opacity: [0, 1, 1, 1, 1, 1, 1, 0, 0],
   x: [0, 0, 0, P1_X[1], P1_X[1], P1_X[2], P1_X[2], P1_X[2], 0],
   y: [0, 0, 0, P1_Y[1], P1_Y[1], P1_Y[2], P1_Y[2], P1_Y[2], 0],
});
/* player two stands still; its tile drops and it falls through */
const P2_FALLS = 0.62;
const P2 = beat({
   times: [0, 0.04, P2_FALLS, P2_FALLS + 0.06, 1],
   opacity: [0, 1, 1, 0, 0],
   y: [0, 0, 0, 16, 0],
   scale: [1, 1, 1, 0.6, 1],
});

/* a tile cracks (its crack shows), then drops a moment later */
const crackKeys = (on: number): Keys => ({
   times: [0, on, on + 0.02, on + 0.1, on + 0.12, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
const dropKeys = (on: number): Keys => ({
   times: [0, 0.04, on + 0.1, on + 0.16, GONE, 1],
   opacity: [1, 1, 1, 0, 0, 1],
   y: [0, 0, 0, 10, 10, 0],
});
/* each tile cracks while its player stands on it, and drops after they
   step off */
const CRACK_AT = [STEP_1 - 0.08, STEP_2 - 0.08, P2_FALLS - 0.1];
const CRACKS = CRACK_AT.map((t) => beat(crackKeys(t)));
const DROPS = CRACK_AT.map((t) => beat(dropKeys(t)));

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });
const OUT = held(P2_FALLS + 0.04);
const WINNER = held(0.76, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });
const CRACK_TAG = beat({
   times: [
      0,
      CRACK_AT[0],
      CRACK_AT[0] + 0.03,
      CRACK_AT[1] + 0.1,
      CRACK_AT[1] + 0.13,
      1,
   ],
   opacity: [0, 0, 1, 1, 0, 0],
});

/* ---------- parts ---------- */

const CRACK_LINES = ([x, y]: Pt) =>
   `M${x - 5},${y - 3} L${x - 1},${y} L${x - 3},${y + 4} M${x - 1},${y} L${x + 4},${y - 2} L${x + 6},${y + 3}`;

const Floors = ({ tint }: TintProps) => (
   <>
      {/* the floor below, glimpsed through the gaps */}
      <g transform="translate(5 12)">
         {CELLS.map((cell) => (
            <path key={key(cell)} d={hexD(at(...cell))} fill={W06} />
         ))}
      </g>
      {CELLS.filter((cell) => !FALLING.some((f) => key(f) === key(cell))).map(
         (cell) => (
            <path
               key={key(cell)}
               d={hexD(at(...cell))}
               fill={INK}
               stroke={W16}
               vectorEffect={NON_SCALING}
            />
         ),
      )}
      {FALLING.map((cell, i) => (
         <motion.g key={key(cell)} {...loopProps(DROPS[i])}>
            <path
               d={hexD(at(...cell))}
               fill={INK}
               stroke={W16}
               vectorEffect={NON_SCALING}
            />
         </motion.g>
      ))}
      {FALLING.map((cell, i) => (
         <motion.g key={`crack-${key(cell)}`} {...loopProps(CRACKS[i])}>
            <path
               d={hexD(at(...cell))}
               fill={`${tint}26`}
               stroke={tint}
               vectorEffect={NON_SCALING}
            />
            <Wire d={CRACK_LINES(at(...cell))} stroke={tint} />
         </motion.g>
      ))}
   </>
);

const Player = ({ cell, color }: { cell: [number, number]; color: string }) => {
   const [x, y] = at(...cell);
   return (
      <>
         <circle cx={x} cy={y - 4} r={2.6} fill={color} />
         <rect
            x={x - 2.5}
            y={y - 1}
            width={5}
            height={6}
            rx={1.5}
            fill={color}
         />
      </>
   );
};

const Round = ({ tint }: TintProps) => (
   <>
      <Panel box={ROUND} rx={8} />
      <Wire d={`M${ROUND[0]},38 H${ROUND[0] + ROUND[2]}`} stroke={W10} />
      {/* the round's players */}
      <circle cx={226} cy={54} r={3} fill={tint} />
      <Bar box={[234, 52.5, 30, 3]} fill={W55} />
      <circle cx={226} cy={70} r={3} fill={W70} />
      <Bar box={[234, 68.5, 30, 3]} fill={W55} />
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Floors tint={tint} />
      <motion.g {...loopProps(P1)}>
         <Player cell={P1_PATH[0]} color={tint} />
      </motion.g>
      <motion.g {...loopProps(P2)}>
         <Player cell={P2_TILE} color={W70} />
      </motion.g>
      <Round tint={tint} />
      {/* player two's row strikes through */}
      <motion.g {...loopProps(OUT)}>
         <Wire d="M232,70 H268" stroke={W70} />
      </motion.g>
   </>
);

const FallingFloorScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="40% 45%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <Label at={[ROUND[0] + 8, 28]} color={`${tint}cc`}>
         LIVE
      </Label>
      <Label
         at={[at(...P1_PATH[0])[0], at(...P1_PATH[0])[1] - 18]}
         color={`${tint}cc`}
         centered
         loop={CRACK_TAG}
      >
         CRACK
      </Label>
      <Label
         at={[at(...P2_TILE)[0], at(...P2_TILE)[1] + 22]}
         color={W55}
         centered
         loop={OUT}
      >
         OUT
      </Label>
      <Label at={[ROUND[0] + 8, 86]} color={GREEN} loop={WINNER}>
         WINNER
      </Label>
   </Shell>
);

export default FallingFloorScene;
