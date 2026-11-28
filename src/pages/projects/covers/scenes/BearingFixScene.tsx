import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Panel, Pip, Shell, Trace, Wire } from "../kit/primitives";
import {
   GRID,
   NON_SCALING,
   W10,
   W16,
   W25,
   W40,
   W55,
   W70,
   clock,
   loopProps,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, TintProps } from "../kit/sceneTokens";

/*
 * The Last Signal, on upstream's PredictorScene layout (round 74): the
 * instrument on the left, what it produces in the middle and right, and the
 * record below. The README: "You keep its last watch: one night, one desk, a
 * gale coming in. You listen on the distress frequency, tune and take
 * bearings, write the log and decide, minute by minute, who you can reach in
 * time."
 *   1. A distress call comes in: the receiver's lamp.
 *   2. You turn the direction-finder loop. Read short of the null, and the
 *      reading doesn't count (amber). At the null the meter is full, and
 *      within 3 degrees (DF_TOLERANCE) it counts (green).
 *   3. The bearing draws on the chart from Corrow; Scar Rock's bearing
 *      crosses it (intersect): the fix, where the boat is.
 *   4. The fix is written into the log.
 * One 6 s loop, 9 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* the receiver: the call lamp, the DF loop's bearing scale, the null meter */
const RECEIVER: Box = [26, 18, 92, 110];
const LAMP: Pt = [37, 35];
const SCALE: Box = [34, 60, 76, 4];
const MARK_FROM = 40;
const MARK_SHORT = 70;
const MARK_NULL = 92;
const METER: Box = [34, 100, 76, 6];

/* the chart: the coast, the two stations, the boat at sea */
const CHART: Box = [134, 18, 160, 110];
const CORROW: Pt = [160, 98];
const SCAR_ROCK: Pt = [214, 106];
const BOAT: Pt = [196, 52];
/* each bearing runs from its station through the boat to the chart's top */
const towards = (from: Pt, to: Pt, y: number): Pt => {
   const t = (from[1] - y) / (from[1] - to[1]);
   return [from[0] + (to[0] - from[0]) * t, y];
};
const CORROW_LINE = `M${CORROW[0]},${CORROW[1]} L${towards(CORROW, BOAT, 30).join(",")}`;
const SCAR_LINE = `M${SCAR_ROCK[0]},${SCAR_ROCK[1]} L${towards(SCAR_ROCK, BOAT, 30).join(",")}`;
const COAST =
   "M134,128 V96 C148,92 154,104 172,100 C192,95 202,112 226,110 C244,108 254,118 268,128 Z";

/* the log */
const LOG: Box = [26, 140, 268, 22];

/* ---------- timeline ---------- */

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });

const CALL = beat({
   times: [0, 0.03, 0.05, 0.07, 0.09, 0.11, 0.13, HOLD, GONE, 1],
   opacity: [0, 0, 1, 0.2, 1, 0.2, 1, 1, 0, 0],
   scale: [1, 1, 1.4, 1, 1.4, 1, 1, 1, 1, 1],
});
/* the loop turns: short of the null, a pause, then on to the null */
const MARKER = beat({
   times: [0, 0.1, 0.18, 0.26, 0.33, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 1, 1, 0, 0],
   x: [
      0,
      0,
      MARK_SHORT - MARK_FROM,
      MARK_SHORT - MARK_FROM,
      MARK_NULL - MARK_FROM,
      MARK_NULL - MARK_FROM,
      MARK_NULL - MARK_FROM,
      0,
   ],
});
const METER_FILL = beat({
   times: [0, 0.1, 0.18, 0.26, 0.33, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 0.55, 0.55, 1, 1, 1, 0],
});
const SHORT_READ = beat({
   times: [0, 0.19, 0.21, 0.24, 0.26, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
const COUNTS = held(0.34, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });
const drawOn = (on: number, done: number): Keys => ({
   times: [0, on, done, HOLD, GONE, 1],
   pathLength: [0, 0, 1, 1, 1, 0],
   opacity: [0, 1, 1, 1, 0, 0],
});
const CORROW_BEARING = beat(drawOn(0.37, 0.47));
const SCAR_BEARING = beat(drawOn(0.47, 0.55));
const FIX = held(0.56, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });
const WRITTEN = beat({
   times: [0, 0.62, 0.7, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
});

/* ---------- parts ---------- */

const Receiver = ({ tint }: TintProps) => (
   <>
      <Panel box={RECEIVER} rx={7} />
      <circle cx={LAMP[0]} cy={LAMP[1]} r={3} fill={W16} />
      <Bar box={[46, 33.5, 30, 3]} fill={W25} />
      <Wire
         d={`M${RECEIVER[0]},46 H${RECEIVER[0] + RECEIVER[2]}`}
         stroke={W10}
      />
      {/* the DF loop's bearing scale, ticked */}
      <Bar box={SCALE} fill={W10} />
      <Wire
         d={[40, 52, 64, 76, 88, 100].map((x) => `M${x},68 V71`).join(" ")}
         stroke={W25}
      />
      <motion.g {...loopProps(MARKER)}>
         <Bar box={[MARK_FROM - 1.5, 54, 3, 16]} fill={W70} />
      </motion.g>
      {/* the null meter: full at the true bearing */}
      <Bar box={METER} fill={W10} />
      <motion.g style={{ originX: 0 }} {...loopProps(METER_FILL)}>
         <Bar box={METER} fill={`${tint}cc`} />
      </motion.g>
      <motion.g {...loopProps(SHORT_READ)}>
         <rect
            x={METER[0] - 2}
            y={METER[1] - 2}
            width={METER[2] + 4}
            height={METER[3] + 4}
            rx={4}
            fill="none"
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
   </>
);

const Chart = ({ tint }: TintProps) => (
   <>
      <Panel box={CHART} rx={8} />
      <path
         d={COAST}
         fill={`${tint}1f`}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
      {/* the boat at sea */}
      <path
         d={`M${BOAT[0] - 5},${BOAT[1] + 1} H${BOAT[0] + 5} L${BOAT[0] + 3},${BOAT[1] + 4} H${BOAT[0] - 3} Z`}
         fill={W40}
      />
      <Trace
         d={CORROW_LINE}
         color={`${tint}b3`}
         width={1.5}
         loop={CORROW_BEARING}
      />
      <Trace
         d={SCAR_LINE}
         color={`${tint}80`}
         width={1.5}
         loop={SCAR_BEARING}
      />
      <circle cx={CORROW[0]} cy={CORROW[1]} r={3} fill={tint} />
      <circle cx={SCAR_ROCK[0]} cy={SCAR_ROCK[1]} r={2.5} fill={W55} />
   </>
);

const Log = ({ tint }: TintProps) => (
   <>
      <Panel box={LOG} rx={5} />
      <Bar box={[60, 149, 40, 3]} fill={W16} />
      <Bar box={[106, 149, 26, 3]} fill={W10} />
      <motion.g style={{ originX: 0 }} {...loopProps(WRITTEN)}>
         <Bar box={[140, 148.5, 70, 4]} fill={`${tint}99`} />
      </motion.g>
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Receiver tint={tint} />
      <Chart tint={tint} />
      <Log tint={tint} />
   </>
);

const BearingFixScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="60% 40%"
      texture={GRID}
      stage={<Stage tint={tint} />}
   >
      <Pip at={LAMP} size={6} color={tint} loop={CALL} />
      <Pip
         at={[METER[0] + METER[2] + 3, METER[1] - 8]}
         color={GREEN}
         loop={COUNTS}
      />
      <Pip at={BOAT} size={6} color={tint} loop={FIX} />
      <Label at={[METER[0], 90]} color={W55}>
         NULL
      </Label>
      <Label at={[CORROW[0], CORROW[1] + 14]} color={`${tint}cc`} centered>
         CORROW
      </Label>
      <Label at={[SCAR_ROCK[0] + 22, SCAR_ROCK[1] + 12]} color={W55} centered>
         SCAR ROCK
      </Label>
      <Label at={[34, 151]} color={W55}>
         LOG
      </Label>
   </Shell>
);

export default BearingFixScene;
