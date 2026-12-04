import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import type { Pt } from "@pages/projects/covers/kit/sceneTokens";
import {
   CANVAS,
   CHROME_FILL,
   CHROME_GHOST,
   CHROME_HAIR,
   CHROME_LINE,
   looping,
} from "./canvasKit";
import StepStrip from "./StepStrip";

interface DataAnalysisAnimProps {
   color: string;
}

type ColorProps = Readonly<DataAnalysisAnimProps>;

/*
 * Data Analysis & Statistics: the analysis loop (round 65, approved). Gather
 * the data, clean out what's wrong, fit a model to what's left, and check it
 * against a point it hasn't seen. The strip across the top names each step.
 *   COLLECT: points drop onto the chart one at a time.
 *   CLEAN: two points far from the rest turn amber and fade out.
 *   FIT: a line draws through the points.
 *   PREDICT: the line runs on, dashed, past the data with a shaded range
 *   around it, and a new point lands inside the range in green. It holds,
 *   then fades.
 * One 9 s loop, one thing moving at a time; every moving node rests at
 * opacity 0 at the loop seam.
 */

const animate = looping(9);

const COLLECT = [0.055, 0.28] as const;
const CLEAN = [0.28, 0.44] as const;
const FIT = [0.44, 0.62] as const;
const PREDICT = [0.62, 0.96] as const;
const END = [0.96, 0.99] as const;

const STEPS = [
   {
      name: "Collect",
      zone: { left: 3, top: 2, width: 22, height: 8 },
      on: [COLLECT],
   },
   {
      name: "Clean",
      zone: { left: 25, top: 2, width: 17, height: 8 },
      on: [CLEAN],
   },
   { name: "Fit", zone: { left: 42, top: 2, width: 12, height: 8 }, on: [FIT] },
   {
      name: "Predict",
      zone: { left: 54, top: 2, width: 23, height: 8 },
      on: [PREDICT],
   },
];

/* The chart's axes */
const AXIS_X = 7;
const AXIS_TOP = 15;
const AXIS_Y = 74;
const AXIS_RIGHT = 77;

/* The trend the data follows, y = 67 - 0.47 (x - 10): the points sit on it
   with a little scatter, the fit is drawn on it, and the forecast runs on
   along it */
const trend = (x: number) => 67 - 0.47 * (x - 10);
const FIT_FROM = 9;
const FIT_TO = 53;
const FORECAST_TO = 75;

const POINTS: Pt[] = [
   [11, 68],
   [16, 63.2],
   [21, 63],
   [26, 58.1],
   [31, 57.9],
   [36, 53.6],
   [41, 53.8],
   [46, 49.2],
   [51, 48.3],
];
const OUTLIERS: Pt[] = [
   [24, 31],
   [44, 70],
];
const NEW_POINT: Pt = [66, 42];

/* all eleven drop in order along the x axis, outliers among them */
const DROP_ORDER = [...POINTS, ...OUTLIERS].sort(([a], [b]) => a - b);
const dropAt = ([x]: Pt) =>
   COLLECT[0] + 0.015 + DROP_ORDER.findIndex(([px]) => px === x) * 0.018;

/* the shaded range: 2 either side of the line where the data ends, widening
   to 6 at the forecast's end */
const BAND = [
   `M${FIT_TO} ${trend(FIT_TO) - 2}`,
   `L${FORECAST_TO} ${trend(FORECAST_TO) - 6}`,
   `L${FORECAST_TO} ${trend(FORECAST_TO) + 6}`,
   `L${FIT_TO} ${trend(FIT_TO) + 2} Z`,
].join(" ");

/* A point dropping onto the chart at `on`; it holds to the end unless `off`
   says when it goes */
const drop = (on: number, off: readonly [number, number] = END) => ({
   times: [0, on, on + 0.035, off[0], off[1], 1],
   y: [-5, -5, 0, 0, 0, -5],
   opacity: [0, 0, 1, 1, 0, 0],
});

const Chart = () => (
   <svg
      aria-hidden="true"
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{ position: "absolute", inset: 0 }}
   >
      {[29, 44, 59].map((y) => (
         <line
            key={y}
            x1={AXIS_X}
            y1={y}
            x2={AXIS_RIGHT}
            y2={y}
            stroke={CHROME_FILL}
            strokeWidth={0.8}
         />
      ))}
      <line
         x1={FIT_FROM}
         y1={trend(FIT_FROM)}
         x2={FORECAST_TO}
         y2={trend(FORECAST_TO)}
         stroke={CHROME_LINE}
         strokeOpacity={0.35}
         strokeWidth={0.8}
         strokeDasharray="1.5 2"
      />
      {POINTS.map(([cx, cy]) => (
         <circle
            key={`base-${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={1.1}
            fill="none"
            stroke={CHROME_LINE}
            strokeOpacity={0.55}
            strokeWidth={0.65}
         />
      ))}
      <path
         d={`M${AXIS_X} ${AXIS_TOP} V${AXIS_Y} H${AXIS_RIGHT}`}
         stroke={CHROME_HAIR}
         strokeWidth={1}
         fill="none"
      />
   </svg>
);

/* The fit, drawn from its first point (pathLength, as the covers' traces);
   the dashed forecast and its range fade in, since pathLength would
   overwrite the dashes */
const Lines = ({ color }: ColorProps) => (
   <svg
      aria-hidden="true"
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{ position: "absolute", inset: 0 }}
   >
      <motion.path
         d={BAND}
         fill={`${color}1f`}
         {...animate({
            times: [0, PREDICT[0] + 0.01, PREDICT[0] + 0.06, END[0], END[1], 1],
            opacity: [0, 0, 1, 1, 0, 0],
         })}
      />
      <motion.path
         d={`M${FIT_TO} ${trend(FIT_TO)} L${FORECAST_TO} ${trend(FORECAST_TO)}`}
         stroke={CHROME_GHOST}
         strokeWidth={1}
         strokeDasharray="2 1.5"
         fill="none"
         {...animate({
            times: [0, PREDICT[0] + 0.01, PREDICT[0] + 0.06, END[0], END[1], 1],
            opacity: [0, 0, 1, 1, 0, 0],
         })}
      />
      <motion.path
         d={`M${FIT_FROM} ${trend(FIT_FROM)} L${FIT_TO} ${trend(FIT_TO)}`}
         stroke={color}
         strokeWidth={1.2}
         strokeLinecap="round"
         fill="none"
         {...animate({
            /* hidden until it starts drawing: a round cap shows a dot even
               at zero length */
            times: [
               0,
               FIT[0] + 0.02,
               FIT[0] + 0.03,
               FIT[1] - 0.02,
               END[0],
               END[1],
               1,
            ],
            pathLength: [0, 0, 0.02, 1, 1, 1, 0],
            opacity: [0, 0, 1, 1, 1, 0, 0],
         })}
      />
   </svg>
);

/* The data: nine points on the trend, two far off it that CLEAN marks in
   amber and removes, and the new point PREDICT lands in the range.
   They're SVG circles, not HTML dots: a moving 2.5 px HTML dot gets its own
   layer, rasterised at its unscaled size and stretched by the canvas's 2.3x
   scale, which drew some points as ovals. */
const Points = ({ color }: ColorProps) => (
   <svg
      aria-hidden="true"
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
   >
      {POINTS.map(([cx, cy]) => (
         <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={1.25}
            fill={color}
            {...animate(drop(dropAt([cx, cy])))}
         />
      ))}
      {OUTLIERS.map(([cx, cy]) => (
         <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={1.25}
            fill={color}
            {...animate(
               drop(dropAt([cx, cy]), [CLEAN[0] + 0.02, CLEAN[0] + 0.04]),
            )}
         />
      ))}
      {OUTLIERS.map(([cx, cy]) => (
         <motion.g
            key={`flag-${cx}-${cy}`}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            {...animate({
               times: [
                  0,
                  CLEAN[0] + 0.02,
                  CLEAN[0] + 0.04,
                  CLEAN[1] - 0.06,
                  CLEAN[1] - 0.02,
                  1,
               ],
               opacity: [0, 0, 1, 1, 0, 0],
               scale: [1, 1, 1, 1, 0.4, 1],
            })}
         >
            <circle
               cx={cx}
               cy={cy}
               r={2.5}
               fill="none"
               stroke={AMBER}
               strokeWidth={1}
            />
            <circle cx={cx} cy={cy} r={1.25} fill={AMBER} />
         </motion.g>
      ))}
      <motion.circle
         cx={NEW_POINT[0]}
         cy={NEW_POINT[1]}
         r={1.75}
         fill={GREEN}
         {...animate(drop(PREDICT[0] + 0.1))}
      />
   </svg>
);

const DataAnalysisAnim = ({ color }: ColorProps) => (
   <div style={CANVAS}>
      <Chart />
      <StepStrip steps={STEPS} color={color} animate={animate} />
      <Lines color={color} />
      <Points color={color} />
   </div>
);

export default DataAnalysisAnim;
