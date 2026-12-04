import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   INK,
   NON_SCALING,
   RAILS,
   W06,
   W10,
   W16,
   W25,
   W40,
   clock,
   curveD,
   line,
   loopProps,
   passAt,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * minivmm, copied from upstream's mcp/BedrockVariant (round 68): exits_run
 * enters the guest with KVM_RUN and handles each exit in user space, routed
 * to the device that claims it (src/exits.c).
 *   1. hello.asm writes "hello" to port 0x3F8 a byte at a time: five laps out
 *      of KVM_RUN to SERIAL, which buffers each byte (4 KiB), and back in.
 *   2. It writes its status to port 0xF4: DEBUG EXIT ends the run, the buffer
 *      is flushed to the output (serial_flush), and exit 0 lights green.
 *   3. The contrast: a write to a port no device owns (DEV_NONE). Nothing
 *      claims it, the registers are dumped (dump_regs), and exit 1 is amber.
 * One 6 s loop, 11 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const GUEST_OUT: Pt = [66, 86];
const HUB_IN: Pt = [73, 86];
const HUB_OUT: Pt = [87, 86];
const HUB: Pt = [80, 86];
const LANE_X = 124;
const LANE_W = 92;
const LANE_H = 34;
const TRACK_X = 131;
const TRACK_W = 78;
const OUT_BOX = [250, 34, 44, 104] as const;

interface Lane {
   name: string;
   top: number;
}

/* the devices handle_io tries in order, then the port nothing owns */
const SERIAL: Lane = { name: "SERIAL", top: 17 };
const DEBUG_EXIT: Lane = { name: "DEBUG EXIT", top: 69 };
const NO_DEVICE: Lane = { name: "", top: 121 };
const NAMED = [SERIAL, DEBUG_EXIT];
const center = (lane: Lane): number => lane.top + LANE_H / 2;

const TO_HUB = line(GUEST_OUT, HUB_IN);
const THROUGH_HUB = line(HUB_IN, HUB_OUT);
const fanOut = (lane: Lane) => sCurve(HUB_OUT, [LANE_X, center(lane)]);
const toLane = (lane: Lane) => route(TO_HUB, THROUGH_HUB, fanOut(lane));

/* ---------- 1. five laps, a byte each ---------- */

const LAP_ROUTE = toLane(SERIAL);
const LAP_STARTS = [0.05, 0.126, 0.202, 0.278, 0.354];
const LAP_OUT = 0.04;
const LAP_BACK = 0.072;
const LAPS: Stop[] = LAP_STARTS.flatMap((t): Stop[] => [
   [t, 0],
   [t + LAP_OUT, 1],
   [t + LAP_OUT + 0.006, 1],
   [t + LAP_BACK, 0],
]);
const ARRIVALS = LAP_STARTS.map((t) => t + LAP_OUT);
/* the exit reaches KVM_RUN's hub on its way out */
const AT_HUB = LAP_ROUTE.ends[1];
const HUB_TIMES = LAP_STARTS.map((t) =>
   passAt([t, 0], [t + LAP_OUT, 1], AT_HUB),
);

/* ---------- 2. the exit, the flush ---------- */

const EXIT_ROUTE = toLane(DEBUG_EXIT);
const EXIT_STOPS: Stop[] = [
   [0.46, 0],
   [0.53, 1],
];
const FLUSH = 0.56;

/* ---------- 3. the stray write ---------- */

const STRAY_ROUTE = toLane(NO_DEVICE);
const STRAY_STOPS: Stop[] = [
   [0.63, 0],
   [0.71, 1],
];
const UNCLAIMED = 0.715;

/* ---------- keyframes ---------- */

const LAP_DOT = beat(ride(LAP_ROUTE, LAPS));
const EXIT_DOT = beat(ride(EXIT_ROUTE, EXIT_STOPS));
const STRAY_DOT = beat(ride(STRAY_ROUTE, STRAY_STOPS));

/* the hub answers every exit: a ring that swells and settles */
const HUB_PULSE = beat({
   times: [0, ...HUB_TIMES.flatMap((t) => [t, t + 0.012, t + 0.04]), 1],
   opacity: [0, ...HUB_TIMES.flatMap(() => [0, 1, 0]), 0],
   scale: [1, ...HUB_TIMES.flatMap(() => [1, 1.6, 1]), 1],
});

/* the 4 KiB buffer gains a fifth per byte and empties on the flush */
const BUFFER = beat({
   times: [
      0,
      ...ARRIVALS.flatMap((t) => [t, t + 0.012]),
      FLUSH,
      FLUSH + 0.03,
      1,
   ],
   opacity: [0, ...ARRIVALS.flatMap(() => [1, 1]), 1, 0, 0],
   scaleX: [0, ...ARRIVALS.flatMap((_, i) => [i / 5, (i + 1) / 5]), 1, 1, 0],
   ease: "linear",
});

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.04, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });

/* DEBUG EXIT's lane activates as the exit arrives */
const EXIT_LANE = held(0.53);
/* serial_flush: the bytes land as the output's first line */
const OUTPUT_LINE = held(FLUSH, { y: [4, 4, 0, 0, 0, 4] });
const EXIT_OK = held(0.58, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });
const AMBER_PULSE = beat({
   times: [0, UNCLAIMED, UNCLAIMED + 0.02, UNCLAIMED + 0.08, 1],
   opacity: [0, 0, 1, 0, 0],
   scale: [1, 1, 1.6, 1, 1],
});
/* dump_regs: two lines of registers under the output */
const DUMP = held(0.73, { y: [4, 4, 0, 0, 0, 4] });
const EXIT_FAULT = held(0.75, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });

/* ---------- parts ---------- */

const LaneRow = ({ lane }: { lane: Lane }) => (
   <>
      <Panel box={[LANE_X, lane.top, LANE_W, LANE_H]} rx={7} />
      <Bar box={[TRACK_X, lane.top + 23, TRACK_W, 3]} fill={W10} />
      <Wire d={curveD(fanOut(lane))} />
   </>
);

/* the port no device claims: a lane with nothing in it */
const EmptyLane = () => (
   <>
      <rect
         x={LANE_X}
         y={NO_DEVICE.top}
         width={LANE_W}
         height={LANE_H}
         rx={7}
         fill="none"
         stroke={W16}
         strokeDasharray="2 3"
         vectorEffect={NON_SCALING}
      />
      <Wire d={curveD(fanOut(NO_DEVICE))} stroke={W06} />
   </>
);

/* the guest's code: a prompt mark and its instructions */
const Guest = ({ tint }: TintProps) => (
   <>
      <Panel box={[26, 64, 40, 44]} />
      <Wire d="M33,74 L38,79 L33,84" stroke={tint} />
      <Bar box={[42, 77.5, 17, 3]} fill={W40} />
      <Bar box={[33, 89, 26, 3]} fill={W16} />
      <Bar box={[33, 97, 18, 3]} fill={W10} />
   </>
);

/* stdout and stderr: the flushed line, then the register dump */
const Output = ({ tint }: TintProps) => (
   <>
      <Panel box={OUT_BOX} />
      <Bar box={[256, 45, 26, 4]} fill={W06} />
      <Bar box={[256, 104, 26, 3]} fill={W06} />
      <Bar box={[256, 111, 20, 3]} fill={W06} />
      <motion.g {...loopProps(OUTPUT_LINE)}>
         <Bar box={[256, 45, 26, 4]} fill={`${tint}99`} />
      </motion.g>
      <motion.g {...loopProps(DUMP)}>
         <Bar box={[256, 104, 26, 3]} fill={W25} />
         <Bar box={[256, 111, 20, 3]} fill={W16} />
      </motion.g>
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Guest tint={tint} />
      <Wire d={`M${GUEST_OUT} H${HUB_OUT[0]}`} />
      <circle
         cx={HUB[0]}
         cy={HUB[1]}
         r={7}
         fill={INK}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
      <circle cx={HUB[0]} cy={HUB[1]} r={2.2} fill={tint} />
      {NAMED.map((lane) => (
         <LaneRow key={lane.name} lane={lane} />
      ))}
      <EmptyLane />
      <motion.rect
         x={TRACK_X}
         y={SERIAL.top + 23}
         width={TRACK_W}
         height={3}
         rx={1.5}
         fill={`${tint}cc`}
         style={{ originX: 0 }}
         {...loopProps(BUFFER)}
      />
      <motion.g {...loopProps(EXIT_LANE)}>
         <Panel
            box={[LANE_X, DEBUG_EXIT.top, LANE_W, LANE_H]}
            rx={7}
            fill={`${tint}1a`}
            stroke={`${tint}80`}
         />
      </motion.g>
      <Output tint={tint} />
   </>
);

const ExitLoopScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="54% 43%"
      texture={RAILS}
      stage={<Stage tint={tint} />}
   >
      <Packet color={tint} loop={LAP_DOT} />
      <Packet color={tint} loop={EXIT_DOT} />
      <Packet color={tint} loop={STRAY_DOT} />
      <Pip at={HUB} size={6} color={tint} loop={HUB_PULSE} />
      <Pip
         at={[LANE_X, center(NO_DEVICE)]}
         size={6}
         color={AMBER}
         loop={AMBER_PULSE}
      />
      <Pip at={[288, 47]} color={GREEN} loop={EXIT_OK} />
      <Pip at={[288, 105.5]} color={AMBER} loop={EXIT_FAULT} />
      {NAMED.map((lane) => (
         <Label key={lane.name} at={[TRACK_X, lane.top + 12]}>
            {lane.name}
         </Label>
      ))}
      <Label at={[26, 56]}>GUEST</Label>
      <Label at={[HUB[0], 104]} color={`${tint}b3`} centered>
         KVM_RUN
      </Label>
   </Shell>
);

export default ExitLoopScene;
