import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { AMBER } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Shell, Wire } from "../kit/primitives";
import {
   GRID,
   INK,
   NON_SCALING,
   PANEL_SOLID,
   W06,
   W10,
   W16,
   W25,
   W40,
   W55,
   W70,
   clock,
   label,
   line,
   loopProps,
   pctX,
   pctY,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Keys, Loop, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * retro-room, copied from upstream's LedgerScene: rows read on the left hold
 * at a check and slide into a log, the last one is refused, and a refresh
 * rides out to the right. From the repository: every op goes through
 * run_op, one transaction under the board row lock that bumps a gap-free
 * seq and checks the phase; each commit is a board_ops row, delivered to
 * every tab in seq order and rendered per viewer (present_note), so another
 * person's note has no text until the phase moves to group.
 *   1. A's note.create holds at RUN_OP and lands as the next log row; tab B
 *      gets it as a placeholder.
 *   2. A moves the phase: phase.set lands as the row after it.
 *   3. A note sent too late is refused at RUN_OP (phase_closed), amber, and
 *      its pending card in tab A rolls back.
 *   4. The log delivers the phase change to tab B: the stepper moves on and
 *      every placeholder slides off its note.
 * One 6 s loop, 12 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const TOP = 22;
const PANEL_H = 106;
const HEAD_Y = 38;
const STRIP_Y = 42;

/* ---------------- tab A ---------------- */

const A_X = 26;
const A_W = 62;
const A_RIGHT = A_X + A_W;
const A_COLS = [30, 49, 68];
const A_CARD_W = 16;
const A_CARD_H = 11;

/* [column, top, text width, own note] */
type Note = readonly [number, number, number, boolean];
const A_NOTES: Note[] = [
   [0, 48, 10, true],
   [0, 63, 8, false],
   [0, 78, 11, true],
   [1, 48, 9, false],
   [1, 63, 10, true],
   [1, 78, 9, false],
   [2, 48, 8, false],
];

/* A's new note, the late one, and the phase button, all in column 3 */
const NEW_TOP = 63;
const LATE_TOP = 78;
const BUTTON_TOP = 106;
const aBox = (top: number): Box => [A_COLS[2], top, A_CARD_W, A_CARD_H];

/* ---------------- op log ---------------- */

const LOG_X = 130;
const LOG_W = 68;
const LOG_RIGHT = LOG_X + LOG_W;
const LOG_ROWS = [46, 60, 74, 88];
const SLOT_A = 102;
const SLOT_B = 116;

/* [kind width, seq width, kind dot alpha] */
type Row = readonly [number, number, string];
const ROWS: Row[] = [
   [24, 8, "66"],
   [18, 8, "66"],
   [28, 8, "99"],
   [20, 8, "66"],
];
const NEW_A: Row = [26, 8, "cc"];
const NEW_B: Row = [22, 8, "cc"];

/* ---------------- the RUN_OP gate ---------------- */

const GATE: Pt = [(A_RIGHT + LOG_X) / 2, 90];
const outOf = (top: number): Pt => [A_RIGHT, top + A_CARD_H / 2];

const saveRoute = (top: number, slot: number) =>
   route(sCurve(outOf(top), GATE), sCurve(GATE, [LOG_X, slot]));

const ROUTE_A = saveRoute(NEW_TOP, SLOT_A);
const ROUTE_B = saveRoute(BUTTON_TOP, SLOT_B);
const ROUTE_LATE = route(sCurve(outOf(LATE_TOP), GATE));
const AT_GATE_A = ROUTE_A.ends[0];
const AT_GATE_B = ROUTE_B.ends[0];

/* each op holds at the lock while it takes its seq */
const STOPS_A: Stop[] = [
   [0.08, 0],
   [0.15, AT_GATE_A],
   [0.18, AT_GATE_A],
   [0.25, 1],
];
const STOPS_B: Stop[] = [
   [0.22, 0],
   [0.29, AT_GATE_B],
   [0.31, AT_GATE_B],
   [0.38, 1],
];
/* the late note reaches the lock after the phase moved on, and stops there */
const STOPS_LATE: Stop[] = [
   [0.38, 0],
   [0.45, 1],
   [0.48, 1],
];

/* ---------------- tab B ---------------- */

const B_X = 208;
const B_W = 86;
const B_COLS = [212, 239, 266];
const B_CARD_W = 24;
const B_CARD_H = 12;
const B_NOTES: Note[] = [
   [0, 48, 15, true],
   [0, 64, 12, false],
   [0, 80, 16, true],
   [1, 48, 13, false],
   [1, 64, 15, true],
   [1, 80, 11, false],
   [2, 48, 14, false],
   [0, 96, 13, false],
   [1, 96, 14, true],
];
/* where A's new note lands in tab B */
const ARRIVAL: Box = [B_COLS[2], 64, B_CARD_W, B_CARD_H];
const STEPS_X = [262, 270, 278, 286];
const STEP_Y = 28.5;
const PRESENCE: Pt[] = [
   [278, 118],
   [287, 118],
];

/* the log delivers the phase change from its row to tab B */
const DELIVER = route(line([LOG_RIGHT, SLOT_B], [B_X + 6, SLOT_B]));

/* ---------------- timeline ---------------- */

/* the send cursor stops on each thing A sends */
const CURSOR_DY = [0, BUTTON_TOP - NEW_TOP, LATE_TOP - NEW_TOP];
const CURSOR = beat({
   times: [0, 0.02, 0.04, 0.2, 0.22, 0.36, 0.38, 0.46, 0.49, 1],
   opacity: [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
   y: [
      0,
      0,
      0,
      0,
      CURSOR_DY[1],
      CURSOR_DY[1],
      CURSOR_DY[2],
      CURSOR_DY[2],
      CURSOR_DY[2],
      0,
   ],
});

const PACKET_A = beat(ride(ROUTE_A, STOPS_A));
const PACKET_B = beat(ride(ROUTE_B, STOPS_B));
const PACKET_LATE = beat(ride(ROUTE_LATE, STOPS_LATE));
const PACKET_DELIVER = beat(
   ride(DELIVER, [
      [0.55, 0],
      [0.62, 1],
   ]),
);

const landed = (at: number): Loop =>
   beat({
      times: [0, at, at + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      x: [-4, -4, 0, 0, 0, -4],
   });
const LANDED_A = landed(0.25);
const LANDED_B = landed(0.38);

const REFUSED = beat({
   times: [0, 0.45, 0.47, 0.53, 0.56, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});

/* the late note's optimistic card pops in, then rolls back */
const LATE_CARD = beat({
   times: [0, 0.33, 0.36, 0.5, 0.54, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 0.4, 0.4],
});

/* A's note reaches tab B as a placeholder, and slides off at the reveal */
const REVEAL = 0.62;
const ARRIVED = beat({
   times: [0, 0.27, 0.3, REVEAL, REVEAL + 0.04, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   y: [4, 4, 0, 0, -4, 4],
});

/* every placeholder slides off at the reveal and returns in the clear */
const COVERS = beat({
   times: [0, REVEAL, REVEAL + 0.04, GONE, 1],
   opacity: [1, 1, 0, 0, 1],
   y: [0, 0, -4, -4, 0],
});

/* the stepper moves on and the arrived note's text lands */
const revealed: Keys = {
   times: [0, REVEAL, REVEAL + 0.04, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   y: [4, 4, 0, 0, 0, 4],
};
const REVEALED = beat(revealed);

/* ---------------- notes ---------------- */

const card = (fill: string, stroke: string, dashed = false) => ({
   rx: 2,
   fill,
   stroke,
   strokeWidth: 1,
   strokeDasharray: dashed ? "2 2" : undefined,
   vectorEffect: NON_SCALING,
});

const NoteCard = ({ box, text }: Readonly<{ box: Box; text: number }>) => {
   const [x, y, w, h] = box;
   return (
      <>
         <rect x={x} y={y} width={w} height={h} {...card(W06, W10)} />
         <Bar box={[x + 2.5, y + h / 2 - 1.5, text, 3]} fill={W25} />
      </>
   );
};

/* "Someone is writing…": an opaque card over the note, three dots */
const Placeholder = ({ box }: Readonly<{ box: Box }>) => {
   const [x, y, w, h] = box;
   const cy = y + h / 2;
   return (
      <>
         <rect x={x} y={y} width={w} height={h} {...card(PANEL_SOLID, W10)} />
         {[-3.5, 0, 3.5].map((dx) => (
            <circle key={dx} cx={x + w / 2 + dx} cy={cy} r={1} fill={W25} />
         ))}
      </>
   );
};

const notesOf = (cols: number[], w: number, h: number, notes: Note[]) =>
   notes.map(([c, top, text, own]) => ({
      box: [cols[c], top, w, h] as Box,
      text,
      own,
   }));

const A_CARDS = notesOf(A_COLS, A_CARD_W, A_CARD_H, A_NOTES);
const B_CARDS = notesOf(B_COLS, B_CARD_W, B_CARD_H, B_NOTES);

const Strips = ({ tint, cols, w }: TintProps & { cols: number[]; w: number }) =>
   ["cc", "66", "99"].map((alpha, i) => (
      <Bar
         key={alpha}
         box={[cols[i], STRIP_Y, w, 2]}
         fill={`${tint}${alpha}`}
      />
   ));

/* ---------------- tab A ---------------- */

const TabA = ({ tint }: TintProps) => (
   <>
      <Panel box={[A_X, TOP, A_W, PANEL_H]} rx={6} />
      <rect x={32} y={27} width={6} height={6} rx={1.5} fill={`${tint}66`} />
      <Wire d={`M${A_X},${HEAD_Y} H${A_RIGHT}`} />
      <Strips tint={tint} cols={A_COLS} w={A_CARD_W} />
      {A_CARDS.map(({ box, text }) => (
         <NoteCard key={`${box[0]}-${box[1]}`} box={box} text={text} />
      ))}
      <NoteCard box={aBox(NEW_TOP)} text={11} />
      {/* the phase button */}
      <rect
         x={A_COLS[2]}
         y={BUTTON_TOP}
         width={A_CARD_W}
         height={A_CARD_H}
         {...card(`${tint}14`, `${tint}66`)}
      />
      <Bar
         box={[A_COLS[2] + 3, BUTTON_TOP + 4, A_CARD_W - 6, 3]}
         fill={`${tint}99`}
      />
      {/* presence: the facilitator and two teammates */}
      {[33, 41, 49].map((x) => (
         <circle key={x} cx={x} cy={118} r={2.5} fill={W16} />
      ))}
      <motion.g {...loopProps(LATE_CARD)}>
         <rect
            x={A_COLS[2]}
            y={LATE_TOP}
            width={A_CARD_W}
            height={A_CARD_H}
            {...card(W06, `${tint}80`, true)}
         />
         <Bar box={[A_COLS[2] + 2.5, LATE_TOP + 4, 9, 3]} fill={W25} />
      </motion.g>
      <motion.g {...loopProps(CURSOR)}>
         <rect
            x={A_COLS[2] - 1}
            y={NEW_TOP - 1}
            width={A_CARD_W + 2}
            height={A_CARD_H + 2}
            rx={2.5}
            fill={`${tint}1f`}
            stroke={`${tint}80`}
            strokeWidth={0.6}
         />
      </motion.g>
   </>
);

/* ---------------- op log ---------------- */

const LogRow = ({
   tint,
   y,
   row,
}: Readonly<TintProps & { y: number; row: Row }>) => {
   const [kind, seq, alpha] = row;
   return (
      <>
         <circle cx={LOG_X + 7} cy={y} r={2} fill={`${tint}${alpha}`} />
         <Bar box={[LOG_X + 13, y - 1.5, kind, 3]} fill={W16} />
         <Bar box={[LOG_RIGHT - 6 - seq, y - 1.5, seq, 3]} fill={W40} />
      </>
   );
};

const Landed = ({
   tint,
   y,
   row,
   loop,
}: Readonly<TintProps & { y: number; row: Row; loop: Loop }>) => (
   <motion.g {...loopProps(loop)}>
      <rect
         x={LOG_X + 2}
         y={y - 6}
         width={LOG_W - 4}
         height={12}
         rx={3}
         fill={`${tint}14`}
      />
      <LogRow tint={tint} y={y} row={row} />
   </motion.g>
);

const OpLog = ({ tint }: TintProps) => (
   <>
      <Panel box={[LOG_X, TOP, LOG_W, PANEL_H]} rx={6} />
      <Wire d={`M${LOG_X},${HEAD_Y} H${LOG_RIGHT}`} />
      {LOG_ROWS.map((y, i) => (
         <LogRow key={y} tint={tint} y={y} row={ROWS[i]} />
      ))}
      <Landed tint={tint} y={SLOT_A} row={NEW_A} loop={LANDED_A} />
      <Landed tint={tint} y={SLOT_B} row={NEW_B} loop={LANDED_B} />
   </>
);

/* ---------------- tab B ---------------- */

const TabB = ({ tint }: TintProps) => (
   <>
      <Panel box={[B_X, TOP, B_W, PANEL_H]} rx={6} />
      <Wire d={`M${B_X},${HEAD_Y} H${B_X + B_W}`} />
      {/* the phase stepper: write, group, vote, discuss */}
      {STEPS_X.map((x, i) => (
         <Bar
            key={x}
            box={[x, STEP_Y, 6, 3]}
            fill={i === 0 ? `${tint}cc` : W16}
         />
      ))}
      <Strips tint={tint} cols={B_COLS} w={B_CARD_W} />
      {B_CARDS.map(({ box, text }) => (
         <NoteCard key={`${box[0]}-${box[1]}`} box={box} text={text} />
      ))}
      {PRESENCE.map(([x, y]) => (
         <circle key={x} cx={x} cy={y} r={2.5} fill={W16} />
      ))}
      <motion.g {...loopProps(REVEALED)}>
         <NoteCard box={ARRIVAL} text={12} />
         <Bar box={[STEPS_X[1], STEP_Y, 6, 3]} fill={`${tint}cc`} />
      </motion.g>
      <motion.g {...loopProps(ARRIVED)}>
         <Placeholder box={ARRIVAL} />
      </motion.g>
   </>
);

/* teammates' notes in both tabs, hidden until the reveal */
const Covers = () => (
   <motion.g {...loopProps(COVERS)}>
      {[...A_CARDS, ...B_CARDS]
         .filter(({ own }) => !own)
         .map(({ box }) => (
            <Placeholder key={`${box[0]}-${box[1]}`} box={box} />
         ))}
   </motion.g>
);

const Stage = ({ tint }: TintProps) => (
   <>
      {[ROUTE_A, ROUTE_B, ROUTE_LATE, DELIVER].map((r) => (
         <Wire key={r.d} d={r.d} />
      ))}
      <TabA tint={tint} />
      <OpLog tint={tint} />
      <TabB tint={tint} />
      <Covers />
   </>
);

/* ---------------- the RUN_OP chip ---------------- */

const chip = (border: string, color: string): CSSProperties => ({
   ...label,
   left: pctX(GATE[0]),
   top: pctY(GATE[1]),
   transform: "translate(-50%, -50%)",
   padding: "2px 3px",
   borderRadius: 3,
   border: `1px solid ${border}`,
   background: INK,
   color,
});

const RUN_OP = "RUN_OP";

export default function RetroRoomScene({ tint }: Readonly<TintProps>) {
   return (
      <Shell
         tint={tint}
         focus="50% 50%"
         texture={GRID}
         stage={<Stage tint={tint} />}
      >
         <Packet color={tint} loop={PACKET_A} />
         <Packet color={tint} loop={PACKET_B} />
         <Packet color={tint} loop={PACKET_LATE} />
         <Packet color={tint} size={4} loop={PACKET_DELIVER} />
         <span style={chip(`${tint}80`, W70)}>{RUN_OP}</span>
         <motion.span style={chip(AMBER, AMBER)} {...loopProps(REFUSED)}>
            {RUN_OP}
         </motion.span>
         <Label at={[42, 30]} color={`${tint}cc`}>
            TAB A
         </Label>
         <Label at={[LOG_X + 6, 30]} color={W55}>
            BOARD_OPS
         </Label>
         <Label at={[B_X + 7, 30]} color={W55}>
            TAB B
         </Label>
      </Shell>
   );
}
