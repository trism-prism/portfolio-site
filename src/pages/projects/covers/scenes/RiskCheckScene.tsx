import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   COLUMNS,
   INK,
   NON_SCALING,
   W06,
   W10,
   W16,
   W25,
   W40,
   W55,
   clock,
   line,
   loopProps,
   ride,
   route,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Heart Disease Prediction, copied from upstream's AgentCoreScene (round
 * 72): its caller on the left, its gateway that permits (green) or denies
 * (amber), and what lies beyond. The README: "A binary classifier on the UCI
 * Heart Disease (Cleveland) data, tuned for recall first", served in a form
 * (vercel_app/). An educational demo, not a diagnostic tool.
 *   1. A patient's measurements are entered in the form.
 *   2. The API checks every field on the server (validate_inputs): it
 *      passes, green.
 *   3. The model turns them into a risk, which fills its bar past the
 *      threshold (set low, for recall), and it's flagged as elevated.
 *   4. The contrast: a value out of range is rejected by the API (amber)
 *      before the model sees it.
 * One 6 s loop, 9 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* the form: a field per measurement */
const FORM: Box = [26, 28, 66, 116];
const FIELD_ROWS = [44, 58, 72, 86, 100, 114, 128];
const BAD_ROW = FIELD_ROWS[2];
const FORM_OUT: Pt = [FORM[0] + FORM[2], 86];

/* the API: every field is checked at its centre */
const GATE: Box = [112, 54, 22, 64];
const GATE_IN: Pt = [GATE[0], 86];
const GATE_C: Pt = [GATE[0] + GATE[2] / 2, 86];
const GATE_OUT: Pt = [GATE[0] + GATE[2], 86];

/* the model */
const MODEL: Box = [156, 62, 40, 48];
const MODEL_C: Pt = [MODEL[0] + MODEL[2] / 2, 86];

/* the risk, against the threshold */
const RISK: Box = [214, 62, 80, 48];
const TRACK: Box = [222, 84, 64, 4];
const THRESHOLD = 0.31;
const THRESHOLD_X = TRACK[0] + TRACK[2] * THRESHOLD;
const PATIENT_RISK = 0.58;

const SUBMIT = route(
   line(FORM_OUT, GATE_IN),
   line(GATE_IN, GATE_C),
   line(GATE_C, GATE_OUT),
   line(GATE_OUT, [MODEL[0], 86]),
   line([MODEL[0], 86], MODEL_C),
   line(MODEL_C, [TRACK[0], 86]),
);
const SUBMIT_STOPS: Stop[] = [
   [0.18, 0],
   [0.24, SUBMIT.ends[1]],
   [0.29, SUBMIT.ends[1]],
   [0.35, SUBMIT.ends[4]],
   [0.39, SUBMIT.ends[4]],
   [0.46, 1],
];
const REJECTED_ROUTE = route(line(FORM_OUT, [GATE_IN[0] - 2, 86]));
const REJECTED_STOPS: Stop[] = [
   [0.7, 0],
   [0.76, 1],
   [0.8, 1],
];

/* ---------- timeline ---------- */

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });
const shownFor = (on: number, off: number) =>
   beat({
      times: [0, on, on + 0.02, off - 0.03, off, 1],
      opacity: [0, 0, 1, 1, 0, 0],
   });

/* the measurements are typed in */
const TYPED = beat({
   times: [0, 0.04, 0.16, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
   ease: "linear",
});
const SUBMITTED = beat(ride(SUBMIT, SUBMIT_STOPS));
const PERMIT = shownFor(0.24, 0.31);
const MODEL_PULSE = beat({
   times: [0, 0.35, 0.37, 0.42, 1],
   opacity: [0, 0, 1, 0, 0],
   scale: [1, 1, 1.6, 1, 1],
});
const RISK_FILL = beat({
   times: [0, 0.46, 0.58, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
   ease: "linear",
});
const FLAGGED = held(0.6, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });
/* the second entry: one value out of range */
const BAD_VALUE = shownFor(0.66, 0.9);
const REJECTED = beat(ride(REJECTED_ROUTE, REJECTED_STOPS));
const DENY = shownFor(0.76, 0.88);

/* ---------- parts ---------- */

const Form = ({ tint }: TintProps) => (
   <>
      <Panel box={FORM} rx={7} />
      {FIELD_ROWS.map((y) => (
         <g key={y}>
            <Bar box={[32, y - 1.5, 14, 3]} fill={W16} />
            <rect
               x={50}
               y={y - 3.5}
               width={36}
               height={7}
               rx={2}
               fill={W06}
               stroke={W10}
               vectorEffect={NON_SCALING}
            />
         </g>
      ))}
      <motion.g style={{ originX: 0 }} {...loopProps(TYPED)}>
         {FIELD_ROWS.map((y, i) => (
            <Bar
               key={y}
               box={[53, y - 1.5, 14 + ((i * 7) % 12), 3]}
               fill={`${tint}99`}
            />
         ))}
      </motion.g>
      <motion.g {...loopProps(BAD_VALUE)}>
         <rect
            x={50}
            y={BAD_ROW - 3.5}
            width={36}
            height={7}
            rx={2}
            fill={INK}
            stroke={AMBER}
            vectorEffect={NON_SCALING}
         />
         <Bar box={[53, BAD_ROW - 1.5, 30, 3]} fill={AMBER} />
      </motion.g>
   </>
);

const Api = () => (
   <>
      <Panel box={GATE} rx={5} fill={INK} stroke={W25} />
      <circle
         cx={GATE_C[0]}
         cy={GATE_C[1]}
         r={3}
         fill={INK}
         stroke={W55}
         vectorEffect={NON_SCALING}
      />
      <motion.g {...loopProps(PERMIT)}>
         <Panel box={GATE} rx={5} fill={`${GREEN}0d`} stroke={`${GREEN}b3`} />
         <circle cx={GATE_C[0]} cy={GATE_C[1]} r={3} fill={GREEN} />
      </motion.g>
      <motion.g {...loopProps(DENY)}>
         <Panel box={GATE} rx={5} fill="none" stroke={`${AMBER}b3`} />
         <rect
            x={GATE_IN[0] - 1.5}
            y={GATE_IN[1] - 9}
            width={3}
            height={18}
            rx={1.5}
            fill={AMBER}
         />
      </motion.g>
   </>
);

/* the model: a logistic regression, drawn as its curve */
const Model = ({ tint }: TintProps) => (
   <>
      <Panel box={MODEL} rx={7} stroke={`${tint}55`} />
      <path
         d={`M${MODEL[0] + 8},${MODEL[1] + 38} C${MODEL_C[0]},${MODEL[1] + 38} ${MODEL_C[0]},${MODEL[1] + 10} ${MODEL[0] + MODEL[2] - 8},${MODEL[1] + 10}`}
         fill="none"
         stroke={`${tint}99`}
         strokeWidth={1.2}
         vectorEffect={NON_SCALING}
      />
   </>
);

const Risk = ({ tint }: TintProps) => (
   <>
      <Panel box={RISK} rx={7} />
      <Bar box={TRACK} fill={W10} />
      <motion.g style={{ originX: 0 }} {...loopProps(RISK_FILL)}>
         <Bar
            box={[TRACK[0], TRACK[1], TRACK[2] * PATIENT_RISK, TRACK[3]]}
            fill={`${tint}cc`}
         />
      </motion.g>
      <Wire
         d={`M${THRESHOLD_X},${TRACK[1] - 6} V${TRACK[1] + TRACK[3] + 6}`}
         stroke={W55}
      />
      {/* elevated: the flag pops above the bar */}
      <motion.g {...loopProps(FLAGGED)}>
         <rect
            x={TRACK[0] + TRACK[2] * PATIENT_RISK - 10}
            y={68}
            width={20}
            height={8}
            rx={4}
            fill={`${tint}33`}
            stroke={tint}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Wire d={SUBMIT.d} stroke={W16} />
      <Form tint={tint} />
      <Api />
      <Model tint={tint} />
      <Risk tint={tint} />
   </>
);

const RiskCheckScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="40% 45%"
      texture={COLUMNS}
      stage={<Stage tint={tint} />}
   >
      <Packet color={tint} loop={SUBMITTED} />
      <Packet color={tint} loop={REJECTED} />
      <Pip at={MODEL_C} size={6} color={tint} loop={MODEL_PULSE} />
      <Label at={[FORM[0], 20]} color={W55}>
         PATIENT
      </Label>
      <Label at={[GATE_C[0], 46]} color={`${tint}cc`} centered>
         API
      </Label>
      <Label at={[MODEL_C[0], 54]} color={`${tint}cc`} centered>
         MODEL
      </Label>
      <Label at={[THRESHOLD_X, 100]} color={W40} centered>
         THRESHOLD
      </Label>
   </Shell>
);

export default RiskCheckScene;
