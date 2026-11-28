import { motion } from "motion/react";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   NON_SCALING,
   W06,
   W10,
   W16,
   W25,
   W40,
   W55,
   clock,
   curveD,
   line,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Cubic, Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Predicting College Football Upsets, copied from upstream's PredictorScene
 * (round 72): its input panel, the transform in the middle and the results
 * on the right. The study asks whether game outcomes are predictable beyond
 * the closing spread (README): it pulls the games from the
 * CollegeFootballData API, keeps FBS-vs-FBS games (cfb/etl.py), turns each
 * spread into the favourite's win chance (fit_spread_logit), and replays
 * the seasons 10,000 times (cfb/simulate.py).
 *   1. The games land from the API; a game against an FCS team is dropped.
 *   2. One game's spread rides onto the curve and comes off as a win chance.
 *   3. The chances feed the Monte Carlo, whose histogram of upset counts
 *      builds up, and the real count lands among them.
 * One 6 s loop, 8 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* ---------- the games, left ---------- */

const GAMES: Box = [26, 30, 74, 112];
const ROWS = [46, 60, 74, 88, 102, 116, 130];
const FCS_ROW = 4;
const PICKED = ROWS[1];
const SPREAD_CHIP_X = 72;
const SPREAD_CHIP_W = 20;

/* ---------- the spread curve, centre ---------- */

const CURVE_PANEL: Box = [118, 30, 80, 84];
const X_AXIS_Y = 104;
const Y_AXIS_X = 126;
/* the logistic curve as one cubic, flat at both ends */
const CURVE: Cubic = [
   [Y_AXIS_X, 100],
   [162, 100],
   [162, 42],
   [190, 42],
];
const bezier = ([a, b, c, d]: Cubic, t: number): Pt => {
   const u = 1 - t;
   const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
   return [
      w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0],
      w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1],
   ];
};
/* the picked game's spread, and the favourite's chance it reads as */
const ON_CURVE = bezier(CURVE, 0.68);
const ON_X_AXIS: Pt = [ON_CURVE[0], X_AXIS_Y];
const ON_Y_AXIS: Pt = [Y_AXIS_X, ON_CURVE[1]];

/* ---------- the Monte Carlo, right ---------- */

const MC: Box = [214, 30, 80, 112];
const BIN_X = 220;
const BINS = [56, 67, 78, 89, 100, 111, 122, 133];
const BIN_W = [6, 16, 30, 44, 40, 26, 12, 4];
const REAL_BIN = 3;

/* ---------- routes ---------- */

/* only the feed onto the axis is wired; the read up and across is the
   packet alone */
const READ_FEED = sCurve([SPREAD_CHIP_X + SPREAD_CHIP_W, PICKED], ON_X_AXIS);
const READ = route(
   READ_FEED,
   line(ON_X_AXIS, ON_CURVE),
   line(ON_CURVE, ON_Y_AXIS),
);
const READ_STOPS: Stop[] = [
   [0.22, 0],
   [0.3, READ.ends[0]],
   [0.35, READ.ends[1]],
   [0.39, READ.ends[1]],
   [0.43, 1],
];
const FEED_MC = route(
   sCurve([CURVE_PANEL[0] + CURVE_PANEL[2], 72], [MC[0], 86]),
);

/* ---------- timeline ---------- */

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.04, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });

/* the games land from the API */
const GAMES_IN = held(0.04, { y: [4, 4, 0, 0, 0, 4] });
/* the FCS game lands with them, then is dropped */
const FCS_DROPPED = beat({
   times: [0, 0.04, 0.08, 0.14, 0.2, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   x: [0, 0, 0, 0, -8, 0],
});
const READ_DOT = beat(ride(READ, READ_STOPS));
const ON_CURVE_PULSE = beat({
   times: [0, 0.35, 0.37, 0.42, 1],
   opacity: [0, 0, 1, 0, 0],
   scale: [1, 1, 1.6, 1, 1],
});
const CHANCE = held(0.43, { scaleX: [0, 0, 1, 1, 1, 0] });
const TO_MC = beat(
   ride(FEED_MC, [
      [0.46, 0],
      [0.54, 1],
   ]),
);
/* 10,000 replays: the histogram builds up */
const TRIALS = beat({
   times: [0, 0.54, 0.8, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
   ease: "linear",
});
/* the real season's count lands among them */
const REAL = held(0.82, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });

/* ---------- parts ---------- */

const GameRow = ({
   tint,
   y,
   fcs,
}: Readonly<TintProps & { y: number; fcs?: boolean }>) => (
   <>
      <Bar box={[32, y - 2, 14, 4]} fill={W25} />
      {fcs ? (
         <rect
            x={50}
            y={y - 2}
            width={14}
            height={4}
            rx={2}
            fill="none"
            stroke={W40}
            strokeDasharray="2 1.5"
            vectorEffect={NON_SCALING}
         />
      ) : (
         <Bar box={[50, y - 2, 14, 4]} fill={W25} />
      )}
      <Bar
         box={[SPREAD_CHIP_X, y - 2.5, SPREAD_CHIP_W, 5]}
         fill={y === PICKED ? `${tint}cc` : `${tint}55`}
      />
   </>
);

const Games = ({ tint }: TintProps) => (
   <>
      <Panel box={GAMES} />
      <Wire d={`M${GAMES[0]},38 H${GAMES[0] + GAMES[2]}`} stroke={W06} />
      {ROWS.map((y) => (
         <Bar key={y} box={[32, y - 2, 60, 4]} fill={W06} />
      ))}
      <motion.g {...loopProps(GAMES_IN)}>
         {ROWS.filter((_, i) => i !== FCS_ROW).map((y) => (
            <GameRow key={y} tint={tint} y={y} />
         ))}
      </motion.g>
      <motion.g {...loopProps(FCS_DROPPED)}>
         <GameRow tint={tint} y={ROWS[FCS_ROW]} fcs />
      </motion.g>
   </>
);

const Curve = ({ tint }: TintProps) => (
   <>
      <Panel box={CURVE_PANEL} />
      <Wire
         d={`M${Y_AXIS_X},38 V${X_AXIS_Y} H${CURVE_PANEL[0] + CURVE_PANEL[2] - 6}`}
         stroke={W25}
      />
      <path
         d={`M${CURVE[0][0]},${CURVE[0][1]} C${CURVE[1][0]},${CURVE[1][1]} ${CURVE[2][0]},${CURVE[2][1]} ${CURVE[3][0]},${CURVE[3][1]}`}
         fill="none"
         stroke={`${tint}b3`}
         strokeWidth={1.4}
         vectorEffect={NON_SCALING}
      />
      {/* the win chance, read off the curve */}
      <motion.g style={{ originX: 0 }} {...loopProps(CHANCE)}>
         <Bar
            box={[Y_AXIS_X, ON_Y_AXIS[1] - 1.5, ON_CURVE[0] - Y_AXIS_X, 3]}
            fill={`${tint}55`}
         />
      </motion.g>
   </>
);

const MonteCarlo = ({ tint }: TintProps) => (
   <>
      <Panel box={MC} />
      <Wire d={`M${MC[0]},48 H${MC[0] + MC[2]}`} stroke={W06} />
      <Wire d={`M${BIN_X},52 V${BINS[BINS.length - 1] + 6}`} stroke={W25} />
      {BINS.map((y, i) => (
         <Bar key={y} box={[BIN_X + 1, y - 3, BIN_W[i], 6]} fill={W10} />
      ))}
      <motion.g style={{ originX: 0 }} {...loopProps(TRIALS)}>
         {BINS.map((y, i) => (
            <Bar
               key={y}
               box={[BIN_X + 1, y - 3, BIN_W[i], 6]}
               fill={`${tint}80`}
            />
         ))}
      </motion.g>
      <motion.g {...loopProps(REAL)}>
         <rect
            x={BIN_X - 3}
            y={BINS[REAL_BIN] - 5}
            width={MC[2] - 6}
            height={10}
            rx={3}
            fill="none"
            stroke={tint}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Wire d={curveD(READ_FEED)} stroke={W16} />
      <Wire d={FEED_MC.d} stroke={W16} />
      <Games tint={tint} />
      <Curve tint={tint} />
      <MonteCarlo tint={tint} />
   </>
);

const UpsetStudyScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="54% 43%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <Packet color={tint} loop={READ_DOT} />
      <Packet color={tint} size={4} loop={TO_MC} />
      <Pip at={ON_CURVE} size={6} color={tint} loop={ON_CURVE_PULSE} />
      <Label at={[GAMES[0], 22]} color={W55}>
         API
      </Label>
      <Label
         at={[CURVE_PANEL[0], CURVE_PANEL[1] + CURVE_PANEL[3] + 8]}
         color={W55}
      >
         SPREAD
      </Label>
      <Label at={[MC[0], 22]} color={W55}>
         MONTE CARLO
      </Label>
      <Label at={[MC[0] + 6, 40]} color={W40}>
         UPSETS
      </Label>
   </Shell>
);

export default UpsetStudyScene;
