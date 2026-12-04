import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Panel, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W06,
   W16,
   W25,
   W40,
   W55,
   backAtFor,
   clock,
   loopProps,
   shown,
} from "../kit/sceneTokens";
import type { Keys, Loop, TintProps } from "../kit/sceneTokens";

/*
 * Kiln, copied from upstream's LibraryScene (round 68): schedule() places a
 * plan's tasks into days within each weekday's budget, and when the plan
 * misses its deadline, withDeferral sends tasks to the backlog, "optional
 * tasks first, then recommended, latest in plan order first, never core"
 * (src/domain/scheduler/schedule.ts).
 *   1. Monday, Tuesday, then Wednesday fill up to their budgets.
 *   2. The last core task won't fit before the deadline: its slot shows past
 *      Wednesday's budget, and the deadline lights amber.
 *   3. The optional task moves to the backlog, the core task slides from the
 *      task list into the freed time, and the deadline turns green.
 * The loop opens on the finished week, as Library opens on the published
 * chapter, so the frozen Reduced frame is the schedule after the deferral.
 * One 6 s loop, 10 animated nodes.
 */

const beat = clock(6);
/* the finished week fades out here at the top of every loop */
const CLEAR = [0.03, 0.07];
const RAMP = 0.03;

/* shown at rest, gone during CLEAR, back from `at` */
const backAt = backAtFor(CLEAR);

/* ---------- the week ---------- */

type Priority = "core" | "recommended" | "optional";

const ROW_X = 30;
const BLOCK_H = 10;
const GAP = 2;

interface Day {
   top: number;
   /* the weekday's minutes, as track length */
   budget: number;
   /* [width, priority] in placement order */
   blocks: [number, Priority][];
}

const MON: Day = {
   top: 28,
   budget: 112,
   blocks: [
      [40, "core"],
      [30, "recommended"],
      [38, "core"],
   ],
};
const TUE: Day = {
   top: 52,
   budget: 112,
   blocks: [
      [34, "recommended"],
      [44, "core"],
      [30, "core"],
   ],
};
/* Wednesday's budget is short; its second slot is the one the deferral frees */
const WED: Day = { top: 76, budget: 80, blocks: [[42, "core"]] };
const THU: Day = { top: 104, budget: 112, blocks: [] };
const FILLED = [MON, TUE, WED];
const DAYS = [...FILLED, THU];

const SLOT_X = ROW_X + 42 + GAP;
const SLOT_W = 36;
const DEADLINE_Y = 95;
const DEADLINE_END = 118;

const TRAY = [26, 140, 124, 22] as const;
const TRAY_X = 32;
const TRAY_Y = 146;

/* ---------- the task list ---------- */

const PLATE_X = 178;
const PLATE_Y = 20;
const PLATE_W = 116;
const PLATE_H = 118;
const CHIP_X = 190;
const TASK_X = 200;
/* [row top, priority, bar width]; the last row is the core task still to place */
const TASKS: [number, Priority, number][] = [
   [52, "core", 58],
   [64, "recommended", 44],
   [76, "core", 66],
   [88, "core", 50],
   [100, "optional", 40],
   [112, "core", 54],
];
const PENDING_Y = 112;

/* ---------- timeline ---------- */

const FILL_START = 0.1;
const FILL_STEP = 0.08;
const FILL_RUN = 0.08;
const fillAt = (i: number) => FILL_START + i * FILL_STEP;

/* a day drawn at rest, wiped in CLEAR, filled again left to right */
const fillKeys = (i: number): Keys => {
   const s = fillAt(i);
   return {
      times: [0, ...CLEAR, s - 0.005, s, s + FILL_RUN, 1],
      opacity: [1, 1, 0, 0, 1, 1, 1],
      scaleX: [1, 1, 1, 0, 0, 1, 1],
   };
};
const FILLS = FILLED.map((_, i) => beat(fillKeys(i)));

/* the optional task: placed in Wednesday's second slot, then deferred to the
   backlog, where the finished week shows it */
const OPT_DX = SLOT_X - TRAY_X;
const OPT_DY = WED.top - TRAY_Y;
const WED_FULL = fillAt(2) + FILL_RUN - 0.03;
const OPTIONAL_BLOCK = beat({
   times: [0, ...CLEAR, WED_FULL, WED_FULL + RAMP, 0.56, 0.66, 1],
   opacity: [1, 1, 0, 0, 1, 1, 1, 1],
   x: [0, 0, 0, OPT_DX, OPT_DX, OPT_DX, 0, 0],
   y: [0, 0, 0, OPT_DY, OPT_DY, OPT_DY, 0, 0],
});
const OPTIONAL_TAG = beat(backAt(0.66, RAMP));

/* the core task: leaves its row on the list, rises to Wednesday's line inside
   the list, then slides left into the freed slot (clear of the labels) */
const CORE_DX = TASK_X - SLOT_X;
const CORE_DY = PENDING_Y - WED.top;
const CORE_BLOCK = beat({
   times: [0, ...CLEAR, 0.62, 0.645, 0.675, 0.75, 1],
   opacity: [1, 1, 0, 0, 1, 1, 1, 1],
   x: [0, 0, 0, CORE_DX, CORE_DX, CORE_DX, 0, 0],
   y: [0, 0, 0, CORE_DY, CORE_DY, 0, 0, 0],
});
const PENDING = beat(shown(0.38, 0.64));
const MISS_SLOT = beat(shown(0.4, 0.64));
const DEADLINE_MISS = beat(shown(0.42, 0.66));
const DEADLINE_MET = beat(backAt(0.76, RAMP));

/* ---------- parts ---------- */

const fillOf = (tint: string, p: Priority) =>
   ({ core: `${tint}80`, recommended: W40, optional: W25 })[p];

const Reveal = ({
   loop,
   origin,
   children,
}: Readonly<{ loop: Loop; origin?: boolean; children: ReactNode }>) => (
   <motion.g style={origin ? { originX: 0 } : undefined} {...loopProps(loop)}>
      {children}
   </motion.g>
);

/* A day's placed work, left to right from the row's start. */
const Blocks = ({ tint, day }: Readonly<TintProps & { day: Day }>) => (
   <>
      {day.blocks.map(([w, p], i) => {
         const x =
            ROW_X + day.blocks.slice(0, i).reduce((s, [bw]) => s + bw + GAP, 0);
         return (
            <Bar
               key={x}
               box={[x, day.top, w, BLOCK_H]}
               fill={fillOf(tint, p)}
            />
         );
      })}
   </>
);

const Week = ({ tint }: TintProps) => (
   <>
      {DAYS.map((day) => (
         <Bar
            key={day.top}
            box={[ROW_X, day.top, day.budget, BLOCK_H]}
            fill={W06}
         />
      ))}
      {FILLED.map((day, i) => (
         <Reveal key={day.top} loop={FILLS[i]} origin>
            <Blocks tint={tint} day={day} />
         </Reveal>
      ))}
      {/* where the core task would have to go: past Wednesday's budget */}
      <Reveal loop={MISS_SLOT}>
         <rect
            x={ROW_X + WED.budget + GAP}
            y={WED.top}
            width={SLOT_W}
            height={BLOCK_H}
            rx={BLOCK_H / 2}
            fill="none"
            stroke={AMBER}
            strokeDasharray="2 2"
            vectorEffect={NON_SCALING}
         />
      </Reveal>
      <path
         d={`M26,${DEADLINE_Y} H${DEADLINE_END}`}
         fill="none"
         stroke={W25}
         strokeDasharray="3 3"
         vectorEffect={NON_SCALING}
      />
      <Reveal loop={DEADLINE_MISS}>
         <Wire
            d={`M26,${DEADLINE_Y} H${DEADLINE_END}`}
            stroke={AMBER}
            width={1.4}
         />
      </Reveal>
      <Reveal loop={DEADLINE_MET}>
         <Wire
            d={`M26,${DEADLINE_Y} H${DEADLINE_END}`}
            stroke={GREEN}
            width={1.4}
         />
      </Reveal>
      <rect
         x={TRAY[0]}
         y={TRAY[1]}
         width={TRAY[2]}
         height={TRAY[3]}
         rx={5}
         fill="none"
         stroke={W16}
         strokeDasharray="2 3"
         vectorEffect={NON_SCALING}
      />
      <Reveal loop={OPTIONAL_BLOCK}>
         <Bar box={[TRAY_X, TRAY_Y, SLOT_W, BLOCK_H]} fill={W25} />
      </Reveal>
   </>
);

/* drawn over the task list, which it leaves from */
const CoreBlock = ({ tint }: TintProps) => (
   <Reveal loop={CORE_BLOCK}>
      <Bar box={[SLOT_X, WED.top, SLOT_W, BLOCK_H]} fill={`${tint}80`} />
   </Reveal>
);

/* The plan's task list: a chip per priority and a title stand-in. */
const TaskList = ({ tint }: TintProps) => (
   <>
      <Panel
         box={[PLATE_X, PLATE_Y, PLATE_W, PLATE_H]}
         rx={8}
         fill={INK}
         stroke="none"
      />
      <Panel box={[PLATE_X, PLATE_Y, PLATE_W, PLATE_H]} rx={8} />
      <Wire d={`M${PLATE_X},40 H${PLATE_X + PLATE_W}`} />
      <Reveal loop={PENDING}>
         <rect
            x={PLATE_X + 4}
            y={PENDING_Y - 4}
            width={PLATE_W - 8}
            height={14}
            rx={3}
            fill={`${tint}1a`}
         />
      </Reveal>
      {TASKS.map(([top, p, w]) => (
         <g key={top}>
            <rect
               x={CHIP_X}
               y={top}
               width={6}
               height={6}
               rx={1.5}
               fill={fillOf(tint, p)}
            />
            <Bar box={[TASK_X, top + 1, w, 4]} fill={W16} />
         </g>
      ))}
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Week tint={tint} />
      <TaskList tint={tint} />
      <CoreBlock tint={tint} />
   </>
);

const DeferralScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="72% 40%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <Label at={[CHIP_X, 30]} color={W55}>
         TASKS
      </Label>
      <Label at={[DEADLINE_END + 4, DEADLINE_Y]} color={W40}>
         DEADLINE
      </Label>
      {/* at the tray's right, clear of the optional task's way down */}
      <Label at={[104, 132]} color={W40}>
         BACKLOG
      </Label>
      <Label
         at={[TRAY_X + SLOT_W + 6, TRAY_Y + BLOCK_H / 2]}
         loop={OPTIONAL_TAG}
      >
         OPTIONAL
      </Label>
   </Shell>
);

export default DeferralScene;
