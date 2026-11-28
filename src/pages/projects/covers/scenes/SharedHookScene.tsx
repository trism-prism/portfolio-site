import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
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
   clock,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, TintProps } from "../kit/sceneTokens";

/*
 * prism-studio-kit, copied from upstream's WorkflowScene (round 68):
 * install.ps1 registers one hook, hooks/run.mjs, for the agents' CLI
 * harnesses (round 69: none is named, since the set-up is meant for any of
 * them). On PreToolUse it extracts the call's target path and flags the
 * governance files (the settings, CLAUDE.md, an agent's config), answering
 * permissionDecision 'ask'; it asks and never denies.
 *   1. One agent edits an ordinary file: the call reaches the hook, the path row
 *      fills, nothing matches, and a green check rides back.
 *   2. Another edits CLAUDE.md: the same port, the path row fills, the
 *      governance row lights on its CLAUDE.md chip, and the answer is ASK.
 *      The call waits at the card for a person (in the tint, not amber: the
 *      hook never denies).
 * One 6 s loop, 11 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const CARD_X = 26;
const CARD_W = 86;
const CARD_H = 34;
const CALL_DY = 20;
const HOOK: Box = [190, 18, 104, 150];
const PORT: Pt = [190, 86];
const ROW_TOP = 50;
const ROW_STEP = 16;
const ROW_FILL_X = 194;
const ROW_FILL_W = 96;
const CHIP_X = 198;

const rowY = (i: number) => ROW_TOP + i * ROW_STEP;

/* run.mjs, top to bottom: [bar width, or the governance chips] */
const PATH_ROW = 1;
const GOVERNANCE_ROW = 2;
const ROWS: (number | "governance")[] = [46, 58, "governance", 52, 40, 64, 34];
/* the settings, CLAUDE.md, an agent's config; CLAUDE.md is the one matched */
const GOV_CHIPS = [212, 234, 256];
const MATCHED_CHIP = 1;

interface Agent {
   top: number;
}

/* any CLI agent the kit is installed for; none is named (round 69) */
const ASKER: Agent = { top: 34 };
const EDITOR: Agent = { top: 102 };
const AGENTS = [ASKER, EDITOR];

const pathOf = ({ top }: Agent) =>
   route(sCurve([CARD_X + CARD_W, top + CALL_DY], PORT));
const pipAt = ({ top }: Agent): Pt => [104, top + 8];

/* ---------- timeline ---------- */

const EDIT_PATH = pathOf(EDITOR);
const ASK_PATH = pathOf(ASKER);

const EDIT_CALL = beat(
   ride(EDIT_PATH, [
      [0.05, 0],
      [0.15, 1],
   ]),
);
const PASS = beat(
   ride(EDIT_PATH, [
      [0.27, 1],
      [0.36, 0],
   ]),
);
const ASK_CALL = beat(
   ride(ASK_PATH, [
      [0.42, 0],
      [0.52, 1],
   ]),
);
const ASK_REPLY = beat(
   ride(ASK_PATH, [
      [0.64, 1],
      [0.73, 0],
   ]),
);

/* a row filling from its left between `from` and `to`, then gone */
const rowFill = (from: number, to: number, off: number): Keys => ({
   times: [0, from, from + 0.01, to, off, off + 0.03, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 0.05, 1, 1, 1, 0],
});
const READ_EDIT = beat(rowFill(0.16, 0.24, 0.3));
const READ_ASK = beat(rowFill(0.53, 0.6, HOLD));

const pop = (on: number): Keys => ({
   times: [0, on, on + 0.03, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 1, 0.4],
});
const EDIT_OK = beat(pop(0.37));
const MATCH = beat({
   times: [0, 0.6, 0.63, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
const ASKED = beat(pop(0.74));
const ASK_TAG = beat({
   times: [0, 0.74, 0.77, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
/* the call waits: a ring keeps rippling out from the pip */
const WAITING = beat({
   times: [0, 0.77, 0.79, 0.83, 0.84, 0.86, 0.9, 1],
   opacity: [0, 0, 0.9, 0, 0, 0.9, 0, 0],
   scale: [1, 1, 1, 1.6, 1, 1, 1.6, 1],
});

/* ---------- parts ---------- */

/* an agent: its mark and a name stand-in, then the tool call it makes */
const Caller = ({ tint, top }: Readonly<{ tint: string; top: number }>) => {
   const callY = top + CALL_DY - 2;
   return (
      <>
         <Panel box={[CARD_X, top, CARD_W, CARD_H]} rx={6} />
         <circle cx={33} cy={top + 8} r={2} fill={W25} />
         <Bar box={[39, top + 6, 30, 4]} fill={W25} />
         <Bar box={[34, callY, 14, 4]} fill={`${tint}cc`} />
         <Bar box={[52, callY, 38, 4]} fill={`${tint}80`} />
         <Bar box={[34, top + 27, 44, 3]} fill={W06} />
      </>
   );
};

/* the hook: one panel, its steps as rows */
const Hook = ({ tint }: TintProps) => (
   <>
      <Panel box={HOOK} rx={8} />
      <rect x={198} y={26} width={8} height={8} rx={2} fill={`${tint}55`} />
      <Wire d="M190,40 H294" />
      {[READ_EDIT, READ_ASK].map((loop) => (
         <motion.g
            key={loop.times[1]}
            style={{ originX: 0 }}
            {...loopProps(loop)}
         >
            <rect
               x={ROW_FILL_X}
               y={rowY(PATH_ROW) - 3.5}
               width={ROW_FILL_W}
               height={13}
               rx={3}
               fill={`${tint}24`}
            />
         </motion.g>
      ))}
      <motion.g {...loopProps(MATCH)}>
         <rect
            x={ROW_FILL_X}
            y={rowY(GOVERNANCE_ROW) - 3.5}
            width={ROW_FILL_W}
            height={13}
            rx={3}
            fill={`${tint}24`}
         />
         <rect
            x={GOV_CHIPS[MATCHED_CHIP]}
            y={rowY(GOVERNANCE_ROW) - 1}
            width={16}
            height={8}
            rx={2}
            fill={`${tint}80`}
         />
      </motion.g>
      {ROWS.map((row, i) => {
         const y = rowY(i);
         return (
            <g key={y}>
               <Panel box={[CHIP_X, y, 6, 6]} rx={1.5} stroke={`${tint}55`} />
               {typeof row === "number" ? (
                  <Bar box={[210, y + 1, row, 4]} fill={W10} />
               ) : (
                  GOV_CHIPS.map((x) => (
                     <Panel
                        key={x}
                        box={[x, y - 1, 16, 8]}
                        rx={2}
                        fill={`${tint}1f`}
                        stroke={`${tint}40`}
                     />
                  ))
               )}
            </g>
         );
      })}
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      {AGENTS.map((agent) => (
         <Wire key={agent.top} d={pathOf(agent).d} stroke={`${tint}40`} />
      ))}
      {AGENTS.map(({ top }) => (
         <Caller key={top} tint={tint} top={top} />
      ))}
      <Hook tint={tint} />
      <circle
         cx={PORT[0]}
         cy={PORT[1]}
         r={3}
         fill={INK}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
   </>
);

const SharedHookScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="76% 50%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <Packet color={tint} loop={EDIT_CALL} />
      <Packet color={GREEN} size={4} loop={PASS} />
      <Packet color={tint} loop={ASK_CALL} />
      <Packet color={tint} size={4} loop={ASK_REPLY} />
      {AGENTS.map((agent) => (
         <Pip key={agent.top} at={pipAt(agent)} color={W16} />
      ))}
      <Pip at={pipAt(EDITOR)} color={GREEN} loop={EDIT_OK} />
      <Pip at={pipAt(ASKER)} color={tint} loop={ASKED} />
      <Pip at={pipAt(ASKER)} size={6} color={`${tint}80`} loop={WAITING} />
      <Label at={[CARD_X, 26]} color={W55}>
         AGENTS
      </Label>
      <Label at={[212, 30]} color={`${tint}cc`}>
         RUN.MJS
      </Label>
      <Label at={[118, ASKER.top + 8]} color={`${tint}cc`} loop={ASK_TAG}>
         ASK
      </Label>
   </Shell>
);

export default SharedHookScene;
