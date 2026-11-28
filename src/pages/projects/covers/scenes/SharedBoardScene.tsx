import { motion } from "motion/react";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W06,
   W10,
   W16,
   W25,
   W55,
   W70,
   clock,
   line,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * syncboard, copied from upstream's mcp/MemoryVariant (round 74): two
 * clients on the left, the hub, and the store on the right. The README: "A
 * multiplayer whiteboard. Open the link, draw, and a second tab sees every
 * shape, edit and cursor move instantly." A small Node server speaks the Yjs
 * sync and awareness protocols, keeps one document per room and snapshots it
 * to disk; undo is scoped to the local user (Y.UndoManager).
 *   1. Tab A draws a rectangle; the change rides through the sync server to
 *      tab B, where it appears.
 *   2. B's cursor moves; A sees it live (awareness, never stored).
 *   3. The room is snapshotted to disk: a new snapshot slides in.
 *   4. A undoes: only A's own rectangle goes, in both tabs. B's circle stays.
 * One 6 s loop, 12 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* the two tabs, the sync server, the disk */
const TAB_A: Box = [26, 18, 76, 62];
const TAB_B: Box = [26, 106, 76, 62];
const A_OUT: Pt = [102, 48];
const B_OUT: Pt = [102, 140];
const HUB: Box = [136, 78, 32, 32];
const HUB_IN: Pt = [136, 94];
const HUB_OUT: Pt = [168, 94];
const HUB_C: Pt = [152, 94];
const DISK: Box = [196, 34, 98, 108];
const DISK_IN: Pt = [196, 68.5];
const ROW_TOPS = [64, 84, 104];
const ROW_STEP = 20;

/* each tab's canvas: A's rectangle, B's circle */
const RECT = { x: 34, w: 24, h: 14 };
const rectTop = (tab: Box) => tab[1] + 24;
const circleAt = (tab: Box): Pt => [80, tab[1] + 36];

const A_LINK = sCurve(A_OUT, HUB_IN);
const B_LINK = sCurve(B_OUT, HUB_IN);
const reversed = ([a, b, c, d]: typeof A_LINK) => [d, c, b, a] as typeof A_LINK;

/* A to the room and on to B, and back the other way */
const A_TO_B = route(A_LINK, reversed(B_LINK));
const B_TO_A = route(B_LINK, reversed(A_LINK));
const TO_DISK = route(line(HUB_IN, HUB_OUT), sCurve(HUB_OUT, DISK_IN));
const AT_HUB = A_TO_B.ends[0];

/* ---------- timeline ---------- */

/* A's rectangle: drawn, then undone */
const UNDO = 0.72;
const A_RECT = beat({
   times: [0, 0.04, 0.1, UNDO, UNDO + 0.03, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
});
const UPDATE_STOPS: Stop[] = [
   [0.1, 0],
   [0.18, AT_HUB],
   [0.2, AT_HUB],
   [0.28, 1],
];
const UPDATE = beat(ride(A_TO_B, UPDATE_STOPS));
/* B receives it, and later the undo takes it away again */
const B_RECT = beat({
   times: [0, 0.28, 0.31, 0.8, 0.83, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.6, 0.6, 1, 1, 1, 0.6],
});
const HUB_RING = beat({
   times: [0, 0.18, 0.2, 0.26, 0.44, 0.46, 0.52, 0.76, 0.78, 0.84, 1],
   opacity: [0, 0, 0.8, 0, 0, 0.8, 0, 0, 0.8, 0, 0],
   scale: [1, 1, 1.08, 1.4, 1, 1.08, 1.4, 1, 1.08, 1.4, 1],
});

/* B's cursor moves; A sees it, named, a moment later */
const B_CURSOR = beat({
   times: [0, 0.32, 0.34, 0.42, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   x: [0, 0, 0, 16, 16, 16, 0],
   y: [0, 0, 0, -10, -10, -10, 0],
});
const AWARENESS = beat(
   ride(B_TO_A, [
      [0.36, 0],
      [0.44, B_TO_A.ends[0]],
      [0.52, 1],
   ]),
);
const A_SEES = beat({
   times: [0, 0.5, 0.52, 0.58, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   x: [0, 0, 0, 16, 16, 16, 0],
   y: [0, 0, 0, -10, -10, -10, 0],
});

/* the room's document is snapshotted to disk */
const SNAPSHOT = beat(
   ride(TO_DISK, [
      [0.56, 0],
      [0.64, 1],
   ]),
);
const INSERT_TIMES = [0, 0.64, 0.7, HOLD, GONE, 1];
const NEW_ROW = beat({
   times: INSERT_TIMES,
   opacity: [0, 0, 1, 1, 0, 0],
   x: [-8, -8, 0, 0, 0, -8],
});
const PUSH_DOWN = beat({
   times: INSERT_TIMES,
   y: [0, 0, ROW_STEP, ROW_STEP, 0, 0],
});

/* A undoes: the undo mark, then the change rides to B */
const UNDO_MARK = beat({
   times: [0, UNDO - 0.03, UNDO, UNDO + 0.06, UNDO + 0.09, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 0.4, 0.4],
});
const UNDONE = beat(
   ride(A_TO_B, [
      [UNDO, 0],
      [0.76, AT_HUB],
      [0.8, 1],
   ]),
);

/* ---------- parts ---------- */

/* a pointer, its tip at the origin */
const POINTER = "M0,0 V9 L2.5,6.8 L4.5,10.5 L6,9.8 L4,6 H7.5 Z";

const Tab = ({ box, own }: Readonly<{ box: Box; own: "rect" | "circle" }>) => {
   const [cx, cy] = circleAt(box);
   return (
      <>
         <Panel box={box} rx={6} />
         <Wire
            d={`M${box[0]},${box[1] + 14} H${box[0] + box[2]}`}
            stroke={W10}
         />
         <circle cx={box[0] + 7} cy={box[1] + 7} r={1.6} fill={W25} />
         {/* B's own circle is on both boards */}
         <circle
            cx={cx}
            cy={cy}
            r={8}
            fill="none"
            stroke={own === "circle" ? W55 : W25}
            vectorEffect={NON_SCALING}
         />
         {/* where A's rectangle goes */}
         <rect
            x={RECT.x}
            y={rectTop(box)}
            width={RECT.w}
            height={RECT.h}
            rx={2}
            fill="none"
            stroke={W06}
            vectorEffect={NON_SCALING}
         />
      </>
   );
};

const Shape = ({ tint, box }: Readonly<TintProps & { box: Box }>) => (
   <rect
      x={RECT.x}
      y={rectTop(box)}
      width={RECT.w}
      height={RECT.h}
      rx={2}
      fill={`${tint}33`}
      stroke={tint}
      vectorEffect={NON_SCALING}
   />
);

const Row = ({
   top,
   tint,
   fresh,
}: Readonly<TintProps & { top: number; fresh?: boolean }>) => (
   <>
      <rect
         x={204}
         y={top}
         width={82}
         height={14}
         rx={3}
         fill={fresh ? `${tint}1a` : W06}
      />
      <Bar box={[210, top + 5, 26, 4]} fill={fresh ? `${tint}cc` : W16} />
      <Bar box={[242, top + 5, 18, 4]} fill={W10} />
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Wire d={A_TO_B.d} stroke={W16} />
      <Tab box={TAB_A} own="rect" />
      <Tab box={TAB_B} own="circle" />
      <motion.g style={{ originX: 0 }} {...loopProps(A_RECT)}>
         <Shape tint={tint} box={TAB_A} />
      </motion.g>
      <motion.g {...loopProps(B_RECT)}>
         <Shape tint={tint} box={TAB_B} />
      </motion.g>
      {/* the undo mark in A's header */}
      <motion.g {...loopProps(UNDO_MARK)}>
         <path
            d={`M${TAB_A[0] + TAB_A[2] - 18},${TAB_A[1] + 9} A4,4 0 1 0 ${TAB_A[0] + TAB_A[2] - 14},${TAB_A[1] + 5} M${TAB_A[0] + TAB_A[2] - 18},${TAB_A[1] + 9} V${TAB_A[1] + 5}`}
            fill="none"
            stroke={tint}
            strokeWidth={1.2}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
      {/* B's own cursor, and A's view of it, named */}
      <motion.g {...loopProps(B_CURSOR)}>
         <path
            d={POINTER}
            transform={`translate(56 ${TAB_B[1] + 44})`}
            fill={W70}
         />
      </motion.g>
      <motion.g {...loopProps(A_SEES)}>
         <path
            d={POINTER}
            transform={`translate(56 ${TAB_A[1] + 44})`}
            fill={tint}
         />
         <rect
            x={64}
            y={TAB_A[1] + 52}
            width={12}
            height={5}
            rx={2.5}
            fill={`${tint}cc`}
         />
      </motion.g>
      {/* the sync server: one document per room */}
      <Panel box={HUB} rx={8} fill={INK} stroke={`${tint}80`} />
      <circle cx={HUB_C[0]} cy={HUB_C[1]} r={3} fill={tint} />
      {/* the disk: snapshots, newest first */}
      <Wire d={TO_DISK.d} stroke={W16} />
      <Panel box={DISK} rx={8} />
      <path
         d="M204,42 A5.5,2.4 0 0 1 215,42 V48.5 A5.5,2.4 0 0 1 204,48.5 Z M204,42 A5.5,2.4 0 0 0 215,42"
         fill="none"
         stroke={`${tint}99`}
         vectorEffect={NON_SCALING}
      />
      <motion.g {...loopProps(PUSH_DOWN)}>
         {ROW_TOPS.map((top) => (
            <Row key={top} top={top} tint={tint} />
         ))}
      </motion.g>
      <motion.g {...loopProps(NEW_ROW)}>
         <Row top={ROW_TOPS[0]} tint={tint} fresh />
      </motion.g>
   </>
);

const SharedBoardScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="54% 46%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <Packet color={tint} loop={UPDATE} />
      <Packet color={W70} size={4} loop={AWARENESS} />
      <Packet color={tint} size={4} loop={SNAPSHOT} />
      <Packet color={tint} loop={UNDONE} />
      <Pip at={HUB_C} size={6} color={`${tint}80`} loop={HUB_RING} />
      <Label at={[TAB_A[0] + 13, TAB_A[1] + 7]} color={W55}>
         TAB A
      </Label>
      <Label at={[TAB_B[0] + 13, TAB_B[1] + 7]} color={W55}>
         TAB B
      </Label>
      <Label at={[HUB_C[0], HUB[1] + HUB[3] + 8]} color={`${tint}cc`} centered>
         SYNC
      </Label>
      <Label at={[221, 45.5]} color={W55}>
         DISK
      </Label>
   </Shell>
);

export default SharedBoardScene;
