import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Shell, Wire } from "../kit/primitives";
import {
   GRID,
   INK,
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
import type { Box, Loop, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Formwork's QA scene, the agent scene's alternative (brief in
 * docs/redesign/covers/formwork-qa.md). Copied from LedgerScene: test cases
 * are run one by one on the build, and what's there is compared with what the
 * case expects, shown under the build in the build's own columns.
 * 1. A case runs and matches (green): it's ticked.
 * 2. The next doesn't match (amber): the build shows less than expected.
 * 3. A screenshot of that row is filed as a ticket, and the case is marked.
 * 4. The run goes on: the next case matches and is ticked.
 * One 6 s loop, 12 animated nodes, all of it fading out together.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const TOP = 22;
const PANEL_H = 110;
const BOTTOM = TOP + PANEL_H;
const HEAD_Y = 38;

/* ---------------- test cases ---------------- */

const CASES_X = 26;
const CASES_W = 62;
const CASES_RIGHT = CASES_X + CASES_W;
const ROW_H = 14;
const caseY = (i: number) => 46 + i * ROW_H;
/* [title width, priority dot alpha] */
const CASES: [number, string][] = [
   [28, "cc"],
   [22, "66"],
   [30, "66"],
   [24, "cc"],
   [18, "99"],
   [28, "66"],
];
/* ticked in an earlier run; then the three this loop runs */
const DONE = [0, 1];
const PASS_A = 2;
const FAIL = 3;
const PASS_B = 4;
const MARK_X = 78;

/* ---------------- the build ---------------- */

const BUILD: Box = [112, TOP, 74, 72];
const BUILD_X = BUILD[0];
const NAME_X = BUILD_X + 6;
const NAME_W = 26;
const VALUE_X = 166;
const VALUE_W = 14;
/* the value the build gets wrong: shorter than it should be */
const SHORT_W = 6;
const CHECKED_Y = [59, 71, 83];
const BAD_Y = CHECKED_Y[1];
const BAND: Box = [BUILD_X + 3, CHECKED_Y[0] - 5.5, BUILD[2] - 6, 11];

/* ---------------- expected ---------------- */

const EXPECT: Box = [BUILD_X, 102, BUILD[2], BOTTOM - 102];
const EXPECT_Y = 122;
const VERDICT: Pt = [177, 110];

/* ---------------- tickets ---------------- */

const TICKETS_X = 208;
const TICKETS_W = 86;
const FILED_Y = [43, 62];
const SLOT: Box = [213, 81, 76, 46];
const SHOT: Box = [218, 94, 30, 26];
const SHOT_MID: Pt = [SHOT[0] + SHOT[2] / 2, SHOT[1] + SHOT[3] / 2];

/* ---------------- routes ---------------- */

/* a case runs: out of the list, into the build, along to the value it reads */
const runRoute = (row: number, y: number) =>
   route(
      sCurve([CASES_RIGHT, caseY(row)], [BUILD_X, y]),
      line([BUILD_X, y], [VALUE_X - 5, y]),
   );
const RUN_A = runRoute(PASS_A, CHECKED_Y[0]);
const RUN_FAIL = runRoute(FAIL, BAD_Y);
const RUN_B = runRoute(PASS_B, CHECKED_Y[2]);

const RUN_WIRES = [
   [PASS_A, CHECKED_Y[0]],
   [FAIL, BAD_Y],
   [PASS_B, CHECKED_Y[2]],
].map(([row, y]) => curveD(sCurve([CASES_RIGHT, caseY(row)], [BUILD_X, y])));

/* each packet holds on the value while it's compared */
const STOPS_A: Stop[] = [
   [0.05, 0],
   [0.13, 1],
   [0.2, 1],
];
const STOPS_FAIL: Stop[] = [
   [0.32, 0],
   [0.4, 1],
   [0.47, 1],
];
const STOPS_B: Stop[] = [
   [0.69, 0],
   [0.77, 1],
   [0.81, 1],
];

/* ---------------- timeline ---------------- */

const PACKET_A = beat(ride(RUN_A, STOPS_A));
const PACKET_FAIL = beat(ride(RUN_FAIL, STOPS_FAIL));
const PACKET_B = beat(ride(RUN_B, STOPS_B));

/* the list's cursor steps down the three cases as they run */
const CURSOR = beat({
   times: [0, 0.02, 0.05, 0.28, 0.32, 0.65, 0.69, 0.86, 0.89, 1],
   opacity: [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
   y: [0, 0, 0, 0, ROW_H, ROW_H, ROW_H * 2, ROW_H * 2, ROW_H * 2, 0],
});

const STEP = CHECKED_Y[1] - CHECKED_Y[0];
/* the row being checked; it moves to the next while hidden */
const READING = beat({
   times: [
      0, 0.1, 0.13, 0.25, 0.28, 0.37, 0.4, 0.62, 0.65, 0.74, 0.77, 0.86, 0.89,
      1,
   ],
   opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
   y: [
      0,
      0,
      0,
      0,
      0,
      STEP,
      STEP,
      STEP,
      STEP,
      STEP * 2,
      STEP * 2,
      STEP * 2,
      0,
      0,
   ],
});

/* the expected value is written for each case, cut and rewritten for the next */
const WRITTEN = beat({
   times: [
      0,
      0.12,
      0.16,
      0.27,
      0.29,
      0.39,
      0.43,
      0.64,
      0.66,
      0.76,
      0.8,
      HOLD,
      GONE,
      1,
   ],
   opacity: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0],
});

const MATCH = beat({
   times: [0, 0.17, 0.2, 0.26, 0.29, 0.81, 0.84, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
});
const MISMATCH = beat({
   times: [0, 0.44, 0.47, 0.62, 0.65, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});

/* the screenshot leaves the bad row and lands in the ticket */
const FROM_X = NAME_X + VALUE_W + 22 - SHOT_MID[0];
const FROM_Y = BAD_Y - SHOT_MID[1];
const FILING = beat({
   times: [0, 0.48, 0.5, 0.51, 0.6, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 1, 0, 0],
   x: [FROM_X, FROM_X, FROM_X, FROM_X, 0, 0, 0, FROM_X],
   y: [FROM_Y, FROM_Y, FROM_Y, FROM_Y, 0, 0, 0, FROM_Y],
});

/* the ticket rises into its place, and the case is marked with it */
const FILED = beat({
   times: [0, 0.59, 0.62, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   y: [4, 4, 0, 0, 0, 4],
});

const ticked = (at: number): Loop =>
   beat({
      times: [0, at, at + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      scale: [0.4, 0.4, 1, 1, 0.4, 0.4],
   });
const TICK_A = ticked(0.21);
const TICK_B = ticked(0.82);

/* ---------------- marks ---------------- */

const check = (x: number, y: number) =>
   `M${x - 3},${y} L${x - 1},${y + 2.2} L${x + 3},${y - 2.4}`;

const Check = ({ at: [x, y] }: Readonly<{ at: Pt }>) => (
   <Wire d={check(x, y)} stroke={GREEN} width={1.6} />
);

const Bang = ({ at: [x, y] }: Readonly<{ at: Pt }>) => (
   <>
      <Wire d={`M${x},${y - 3} V${y + 0.5}`} stroke={AMBER} width={1.6} />
      <circle cx={x} cy={y + 3} r={0.9} fill={AMBER} />
   </>
);

const markBox = (row: number) => ({
   x: MARK_X - 4.5,
   y: caseY(row) - 4.5,
   width: 9,
   height: 9,
   rx: 2,
});

const Passed = ({ row }: Readonly<{ row: number }>) => (
   <>
      <rect
         {...markBox(row)}
         fill={`${GREEN}1a`}
         stroke={GREEN}
         vectorEffect={NON_SCALING}
      />
      <Check at={[MARK_X, caseY(row)]} />
   </>
);

/* ---------------- test cases ---------------- */

const Cases = ({ tint }: TintProps) => (
   <>
      <Panel box={[CASES_X, TOP, CASES_W, PANEL_H]} rx={6} />
      <rect x={32} y={27} width={6} height={6} rx={1.5} fill={`${tint}66`} />
      <Wire d={`M${CASES_X},${HEAD_Y} H${CASES_RIGHT}`} />
      <motion.g {...loopProps(CURSOR)}>
         <rect
            x={CASES_X + 3}
            y={caseY(PASS_A) - 6}
            width={CASES_W - 6}
            height={12}
            rx={3}
            fill={`${tint}1f`}
            stroke={`${tint}80`}
            strokeWidth={0.6}
         />
      </motion.g>
      {CASES.map(([w, alpha], i) => (
         <g key={caseY(i)}>
            <circle
               cx={CASES_X + 8}
               cy={caseY(i)}
               r={2}
               fill={`${tint}${alpha}`}
            />
            <Bar box={[CASES_X + 13, caseY(i) - 1.5, w, 3]} fill={W16} />
            <rect
               {...markBox(i)}
               fill="none"
               stroke={W16}
               vectorEffect={NON_SCALING}
            />
         </g>
      ))}
      {DONE.map((i) => (
         <Passed key={i} row={i} />
      ))}
      <motion.g {...loopProps(TICK_A)}>
         <Passed row={PASS_A} />
      </motion.g>
      <motion.g {...loopProps(TICK_B)}>
         <Passed row={PASS_B} />
      </motion.g>
   </>
);

/* ---------------- the build under test ---------------- */

const Build = ({ tint }: TintProps) => (
   <>
      <Panel box={BUILD} rx={6} />
      <Wire d={`M${BUILD_X},${HEAD_Y} H${BUILD_X + BUILD[2]}`} />
      {[0, 1, 2].map((i) => (
         <circle key={i} cx={170 + i * 5} cy={30} r={1.6} fill={W25} />
      ))}
      {/* the screen's title row and its button */}
      <Bar box={[NAME_X, 44.5, 30, 4]} fill={W25} />
      <rect
         x={164}
         y={42}
         width={16}
         height={8}
         rx={2}
         fill={`${tint}33`}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
      {CHECKED_Y.map((y) => (
         <g key={y}>
            <Wire d={`M${NAME_X},${y - 6} H180`} stroke={W06} />
            <Bar box={[NAME_X, y - 1.5, NAME_W, 3]} fill={W16} />
            <Bar
               box={[VALUE_X, y - 1.5, y === BAD_Y ? SHORT_W : VALUE_W, 3]}
               fill={W40}
            />
         </g>
      ))}
      <motion.g {...loopProps(READING)}>
         <rect
            x={BAND[0]}
            y={BAND[1]}
            width={BAND[2]}
            height={BAND[3]}
            rx={3}
            fill={`${tint}1f`}
            stroke={`${tint}80`}
            strokeWidth={0.6}
         />
      </motion.g>
   </>
);

/* ---------------- expected ---------------- */

const expectBox = {
   x: EXPECT[0],
   y: EXPECT[1],
   width: EXPECT[2],
   height: EXPECT[3],
   rx: 6,
};

const Expected = ({ tint }: TintProps) => (
   <>
      <Panel box={EXPECT} rx={6} stroke={`${tint}55`} />
      {/* the row it expects, a ghost until a case writes it */}
      <Bar box={[NAME_X, EXPECT_Y - 1.5, NAME_W, 3]} fill={W10} />
      <Bar box={[VALUE_X, EXPECT_Y - 1.5, VALUE_W, 3]} fill={W10} />
      <motion.g style={{ originX: 0 }} {...loopProps(WRITTEN)}>
         <Bar box={[NAME_X, EXPECT_Y - 1.5, NAME_W, 3]} fill={W40} />
         <Bar box={[VALUE_X, EXPECT_Y - 1.5, VALUE_W, 3]} fill={tint} />
      </motion.g>
   </>
);

/* ---------------- the verdicts ---------------- */

const Verdicts = () => (
   <>
      <motion.g {...loopProps(MATCH)}>
         <rect
            {...expectBox}
            fill={`${GREEN}0d`}
            stroke={GREEN}
            vectorEffect={NON_SCALING}
         />
         <Check at={VERDICT} />
      </motion.g>
      <motion.g {...loopProps(MISMATCH)}>
         <rect
            {...expectBox}
            fill={`${AMBER}0d`}
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
         <Bang at={VERDICT} />
         {/* the build's row, and how far its value should reach */}
         <rect
            x={BAND[0]}
            y={BAND[1] + STEP}
            width={BAND[2]}
            height={BAND[3]}
            rx={3}
            fill={`${AMBER}14`}
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
         <Bar box={[VALUE_X, BAD_Y - 1.5, SHORT_W, 3]} fill={AMBER} />
         <rect
            x={VALUE_X + SHORT_W + 1}
            y={BAD_Y - 2}
            width={VALUE_W - SHORT_W - 1}
            height={4}
            rx={2}
            fill="none"
            stroke={W55}
            strokeDasharray="2 1.5"
            vectorEffect={NON_SCALING}
         />
      </motion.g>
   </>
);

/* ---------------- tickets ---------------- */

const Tickets = ({ tint }: TintProps) => (
   <>
      <Panel box={[TICKETS_X, TOP, TICKETS_W, PANEL_H]} rx={6} />
      <Wire d={`M${TICKETS_X},${HEAD_Y} H${TICKETS_X + TICKETS_W}`} />
      {FILED_Y.map((y, i) => (
         <g key={y}>
            <Panel box={[SLOT[0], y, SLOT[2], 16]} rx={3} fill={INK} />
            <circle cx={SLOT[0] + 7} cy={y + 8} r={2} fill={W40} />
            <Bar box={[SLOT[0] + 13, y + 4, 52 - i * 12, 3]} fill={W16} />
            <Bar box={[SLOT[0] + 13, y + 10, 36 - i * 10, 2.5]} fill={W10} />
         </g>
      ))}
      <rect
         x={SLOT[0]}
         y={SLOT[1]}
         width={SLOT[2]}
         height={SLOT[3]}
         rx={4}
         fill="none"
         stroke={W25}
         strokeDasharray="3 2"
         vectorEffect={NON_SCALING}
      />
      {/* the new ticket: severity, title, expected against actual */}
      <motion.g {...loopProps(FILED)}>
         {/* opaque under the wash, so the slot's dashes don't show through */}
         <rect
            x={SLOT[0]}
            y={SLOT[1]}
            width={SLOT[2]}
            height={SLOT[3]}
            rx={4}
            fill={INK}
            stroke={INK}
            vectorEffect={NON_SCALING}
         />
         <rect
            x={SLOT[0]}
            y={SLOT[1]}
            width={SLOT[2]}
            height={SLOT[3]}
            rx={4}
            fill={`${tint}14`}
            stroke={`${tint}b3`}
            vectorEffect={NON_SCALING}
         />
         <circle cx={SLOT[0] + 6} cy={SLOT[1] + 6} r={2} fill={AMBER} />
         <Bar box={[SLOT[0] + 11, SLOT[1] + 4.5, 46, 3]} fill={W55} />
         <Check at={[257, 101]} />
         <Bar box={[263, 99.5, 20, 3]} fill={W40} />
         <Bang at={[257, 113]} />
         <Bar box={[263, 111.5, 9, 3]} fill={W40} />
         <rect
            {...markBox(FAIL)}
            fill={`${AMBER}1a`}
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
         <Bang at={[MARK_X, caseY(FAIL)]} />
      </motion.g>
      {/* the screenshot of the row, with what was wrong on it */}
      <motion.g {...loopProps(FILING)}>
         <rect
            x={SHOT[0]}
            y={SHOT[1]}
            width={SHOT[2]}
            height={SHOT[3]}
            rx={2}
            fill={INK}
            stroke={W25}
            vectorEffect={NON_SCALING}
         />
         <Bar box={[SHOT[0] + 4, SHOT[1] + 4, 14, 2]} fill={W16} />
         <rect
            x={SHOT[0] + 2}
            y={SHOT[1] + 9}
            width={26}
            height={8}
            rx={1.5}
            fill={`${AMBER}14`}
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
         <Bar box={[SHOT[0] + 4, SHOT[1] + 12, 11, 2]} fill={W25} />
         <Bar box={[SHOT[0] + 19, SHOT[1] + 12, 5, 2]} fill={AMBER} />
         <Bar box={[SHOT[0] + 4, SHOT[1] + 20, 18, 2]} fill={W16} />
      </motion.g>
   </>
);

/* The drawing, for the cover's Shell and the Experience frame alike. */
export const QaRunStage = ({ tint }: TintProps) => (
   <>
      {RUN_WIRES.map((d) => (
         <Wire key={d} d={d} stroke={W16} />
      ))}
      {/* the build's row held against the expected one */}
      <Wire
         d={`M${BUILD_X + BUILD[2] / 2},${TOP + BUILD[3]} V${EXPECT[1]}`}
         stroke={W25}
      />
      <Cases tint={tint} />
      <Build tint={tint} />
      <Expected tint={tint} />
      <Verdicts />
      <Tickets tint={tint} />
   </>
);

/* The front layer: labels and packets. */
export const QaRunFront = ({ tint }: TintProps) => (
   <>
      <Label at={[42, 30]} color={`${tint}cc`}>
         CASES
      </Label>
      <Label at={[NAME_X, 30]} color={W55}>
         BUILD
      </Label>
      <Label at={[NAME_X, VERDICT[1]]} color={W55}>
         EXPECTED
      </Label>
      <Label at={[TICKETS_X + 7, 30]} color={W55}>
         TICKETS
      </Label>
      <Packet color={tint} loop={PACKET_A} />
      <Packet color={tint} loop={PACKET_FAIL} />
      <Packet color={tint} loop={PACKET_B} />
   </>
);

const QaRunScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="50% 50%"
      texture={GRID}
      stage={<QaRunStage tint={tint} />}
   >
      <QaRunFront tint={tint} />
   </Shell>
);

export default QaRunScene;
