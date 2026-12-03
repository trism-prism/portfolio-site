import type { CSSProperties } from "react";
import { motion } from "motion/react";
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
   W70,
   clock,
   label,
   loopProps,
   pctX,
   pctY,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";
import { held } from "../kit/beats";

/*
 * Q&A Docs RAG (docs/redesign/covers/docs-qa-copilot.md), copied from
 * upstream's LedgerScene: three panels read left to right, a text chip between
 * the first two where each item holds while it's checked, a 4 px packet into
 * the last panel.
 * Chunks never cross a page, so each carries its page. The question is
 * embedded locally (bge-small), pgvector returns the nearest chunks by cosine
 * distance (lib/retrieve.ts, K = 8), each goes to Claude as its own document,
 * so each citation names one page (lib/answer.ts).
 * 1. The first question is embedded and scored; the nearest light.
 * 2. Their passages reach the answer, which streams; the citation lights its
 *    page, its source chunk and its citation row.
 * 3. The second question's nearest chunks don't cover it: Claude answers
 *    "Not found in these documents.", with no citation.
 * One 6 s loop, 12 animated nodes; everything holds to 0.9, gone by 0.94.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const TOP = 20;
const PANEL_H = 124;
const HEAD_Y = 36;

/* ---------------- questions ---------------- */

const ASK_X = 26;
const ASK_W = 54;
const ASK_RIGHT = ASK_X + ASK_W;
/* [y, word widths] */
const QUESTIONS: [number, number[]][] = [
   [56, [7, 10, 6, 6]],
   [96, [10, 7, 12]],
];
const Q_STEP = QUESTIONS[1][0] - QUESTIONS[0][0];

/* ---------------- the embedding chip ---------------- */

const CHIP: Pt = [113, 76];

/* ---------------- pgvector ---------------- */

const DB_X = 146;
const DB_W = 66;
const DB_RIGHT = DB_X + DB_W;
const ROWS = [48, 60, 72, 84, 96, 108, 120, 132];
const TEXT_W = [18, 13, 21, 15, 11, 20, 16, 14];
const SCORE_X = 194;
const SCORE_W = 14;
/* cosine similarity, as a share of the bar */
const SCORES = [0.42, 0.92, 0.36, 0.86, 0.74, 0.3, 0.5, 0.4];
const NEAREST = [1, 3, 4];
const CITED_ROW = 1;

/* ---------------- answer ---------------- */

const ANS_X = 222;
const ANS_W = 72;
const LINE_X = 230;
const LINE_1: [number, number] = [50, 54];
const LINE_2: [number, number] = [60, 40];
const CITE_ROWS = [88, 100, 112, 124];

/* ---------------- routes ---------------- */

const DB_IN: Pt = [DB_X, 86];
const askRoute = (y: number) =>
   route(sCurve([ASK_RIGHT, y], CHIP), sCurve(CHIP, DB_IN));
const passageRoute = (row: number) =>
   route(sCurve([DB_RIGHT, ROWS[row]], [LINE_X, LINE_1[0]]));

const ASK_1 = askRoute(QUESTIONS[0][0]);
const ASK_2 = askRoute(QUESTIONS[1][0]);
const PASSAGE_1 = passageRoute(CITED_ROW);
const PASSAGE_2 = passageRoute(NEAREST[1]);

/* ---------------- timeline ---------------- */

/* each question holds at the chip while it's embedded */
const ASK_1_STOPS: Stop[] = [
   [0.02, 0],
   [0.09, ASK_1.ends[0]],
   [0.11, ASK_1.ends[0]],
   [0.18, 1],
];
const ASK_2_STOPS: Stop[] = [
   [0.51, 0],
   [0.57, ASK_2.ends[0]],
   [0.59, ASK_2.ends[0]],
   [0.65, 1],
];
const ASKED_1 = beat(ride(ASK_1, ASK_1_STOPS));
const ASKED_2 = beat(ride(ASK_2, ASK_2_STOPS));
const SENT_1 = beat(
   ride(PASSAGE_1, [
      [0.23, 0],
      [0.3, 1],
   ]),
);
const SENT_2 = beat(
   ride(PASSAGE_2, [
      [0.7, 0],
      [0.77, 1],
   ]),
);

/* the marker sits on the question being asked, then steps to the next */
const MARKER = beat({
   times: [0, 0.02, 0.47, 0.51, HOLD, GONE, 0.95, 1],
   opacity: [0, 1, 1, 1, 1, 0, 0, 0],
   y: [0, 0, 0, Q_STEP, Q_STEP, Q_STEP, 0, 0],
});
const EMBEDDING = beat({
   times: [0, 0.09, 0.1, 0.11, 0.13, 0.57, 0.58, 0.59, 0.61, 1],
   opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
});
/* every chunk is scored at once; the second question matches less well */
const SCORED = beat({
   times: [0, 0.18, 0.22, 0.46, 0.5, 0.51, 0.65, 0.69, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0, 0, 0.55, 0.55, 0.55, 0],
   ease: "linear",
});
const NEAREST_LIT = beat({
   times: [0, 0.22, 0.24, 0.46, 0.5, 0.69, 0.71, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0, 0.5, 0.5, 0, 0],
});
/* the answer streams; the first line is rewritten as the decline */
const WRITTEN_1 = beat({
   times: [0, 0.3, 0.34, 0.46, 0.5, 0.51, 0.77, 0.8, HOLD, GONE, 1],
   opacity: [0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0],
   ease: "linear",
});
const WRITTEN_2 = beat({
   times: [0, 0.34, 0.37, 0.46, 0.5, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
   ease: "linear",
});
const CITED: Keys = {
   times: [0, 0.37, 0.4, 0.46, 0.5, 1],
   opacity: [0, 0, 1, 1, 0, 0],
};
const NOT_FOUND = beat(held(0.8, HOLD, GONE, { y: [4, 4, 0, 0, 0, 4] }));

/* ---------------- parts ---------------- */

const Questions = ({ tint }: TintProps) => (
   <>
      <Panel box={[ASK_X, TOP, ASK_W, PANEL_H]} rx={6} />
      <Wire d={`M${ASK_X},${HEAD_Y} H${ASK_RIGHT}`} />
      {QUESTIONS.map(([y, words]) => {
         let wx = ASK_X + 10;
         return (
            <g key={y}>
               <rect
                  x={ASK_X + 5}
                  y={y - 9}
                  width={ASK_W - 10}
                  height={18}
                  rx={5}
                  fill={W06}
                  stroke={W10}
                  vectorEffect={NON_SCALING}
               />
               {words.map((ww) => {
                  const bx = wx;
                  wx += ww + 3;
                  return <Bar key={bx} box={[bx, y - 1.5, ww, 3]} fill={W40} />;
               })}
            </g>
         );
      })}
      {/* the input field and its send button */}
      <rect
         x={ASK_X + 5}
         y={124}
         width={ASK_W - 10}
         height={12}
         rx={4}
         fill="none"
         stroke={W10}
         vectorEffect={NON_SCALING}
      />
      <Bar box={[ASK_X + 10, 128.75, 22, 2.5]} fill={W10} />
      <circle cx={ASK_RIGHT - 11} cy={130} r={3} fill={`${tint}66`} />
      <motion.g {...loopProps(MARKER)}>
         <rect
            x={ASK_X + 3}
            y={QUESTIONS[0][0] - 11}
            width={ASK_W - 6}
            height={22}
            rx={4}
            fill={`${tint}14`}
            stroke={`${tint}99`}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
   </>
);

const Chunks = ({ tint }: TintProps) => (
   <>
      <Panel box={[DB_X, TOP, DB_W, PANEL_H]} rx={6} />
      <Wire d={`M${DB_X},${HEAD_Y} H${DB_RIGHT}`} />
      <motion.g {...loopProps(NEAREST_LIT)}>
         {NEAREST.map((i) => (
            <rect
               key={i}
               x={DB_X + 3}
               y={ROWS[i] - 5.5}
               width={DB_W - 6}
               height={11}
               rx={3}
               fill={`${tint}10`}
               stroke={`${tint}66`}
               vectorEffect={NON_SCALING}
            />
         ))}
      </motion.g>
      {ROWS.map((y, i) => (
         <g key={y}>
            {/* the chunk's page, its text, its similarity track */}
            <Bar box={[DB_X + 6, y - 3, 9, 6]} fill={W16} />
            <Bar box={[DB_X + 19, y - 1.5, TEXT_W[i], 3]} fill={W25} />
            <Bar box={[SCORE_X, y - 1.5, SCORE_W, 3]} fill={W06} />
         </g>
      ))}
      <motion.g style={{ originX: 0 }} {...loopProps(SCORED)}>
         {ROWS.map((y, i) => (
            <Bar
               key={y}
               box={[SCORE_X, y - 1.5, SCORE_W * SCORES[i], 3]}
               fill={NEAREST.includes(i) ? tint : W40}
            />
         ))}
      </motion.g>
   </>
);

const Answer = () => (
   <>
      <Panel box={[ANS_X, TOP, ANS_W, PANEL_H]} rx={6} />
      <Wire d={`M${ANS_X},${HEAD_Y} H${ANS_X + ANS_W}`} />
      {[LINE_1, LINE_2].map(([y, w]) => (
         <Bar key={y} box={[LINE_X, y - 1.5, w, 3]} fill={W06} />
      ))}
      <motion.g style={{ originX: 0 }} {...loopProps(WRITTEN_1)}>
         <Bar box={[LINE_X, LINE_1[0] - 1.5, LINE_1[1], 3]} fill={W55} />
      </motion.g>
      <motion.g style={{ originX: 0 }} {...loopProps(WRITTEN_2)}>
         <Bar box={[LINE_X, LINE_2[0] - 1.5, LINE_2[1], 3]} fill={W55} />
      </motion.g>
      {/* the citations: number, document, page */}
      <Wire d={`M${ANS_X},76 H${ANS_X + ANS_W}`} stroke={W06} />
      {CITE_ROWS.map((y, i) => (
         <g key={y}>
            <Bar box={[LINE_X - 2, y - 3, 6, 6]} fill={W10} />
            <Bar box={[LINE_X + 8, y - 1.5, 26 - i * 3, 3]} fill={W16} />
            <Bar box={[LINE_X + 46, y - 3, 12, 6]} fill={W10} />
         </g>
      ))}
   </>
);

/* the citation: the line's page chip, its source chunk's page, its row */
const Citation = ({ tint }: TintProps) => (
   <motion.g {...loopProps(beat(CITED))}>
      <Bar box={[LINE_X + LINE_2[1] + 3, LINE_2[0] - 3, 12, 6]} fill={tint} />
      <Bar box={[DB_X + 6, ROWS[CITED_ROW] - 3, 9, 6]} fill={tint} />
      <rect
         x={ANS_X + 3}
         y={CITE_ROWS[0] - 6}
         width={ANS_W - 6}
         height={12}
         rx={3}
         fill={`${tint}14`}
         stroke={`${tint}66`}
         vectorEffect={NON_SCALING}
      />
      <Bar box={[LINE_X - 2, CITE_ROWS[0] - 3, 6, 6]} fill={tint} />
      <Bar box={[LINE_X + 46, CITE_ROWS[0] - 3, 12, 6]} fill={`${tint}99`} />
   </motion.g>
);

const Stage = ({ tint }: TintProps) => (
   <>
      {[ASK_1, ASK_2, PASSAGE_1, PASSAGE_2].map((r) => (
         <Wire key={r.d} d={r.d} />
      ))}
      <Questions tint={tint} />
      <Chunks tint={tint} />
      <Answer />
      <Citation tint={tint} />
   </>
);

/* ---------------- the embedding chip ---------------- */

const chip = (border: string, color: string): CSSProperties => ({
   ...label,
   left: pctX(CHIP[0]),
   top: pctY(CHIP[1]),
   transform: "translate(-50%, -50%)",
   padding: "2px 3px",
   borderRadius: 3,
   border: `1px solid ${border}`,
   background: INK,
   color,
});

const MODEL = "BGE-SMALL";

export default function CitedAnswerScene({ tint }: Readonly<TintProps>) {
   return (
      <Shell
         tint={tint}
         focus="56% 44%"
         texture={GRID}
         stage={<Stage tint={tint} />}
      >
         <Packet color={tint} loop={ASKED_1} />
         <Packet color={tint} loop={ASKED_2} />
         <Packet color={tint} size={4} loop={SENT_1} />
         <Packet color={tint} size={4} loop={SENT_2} />
         <span style={chip(`${tint}80`, W70)}>{MODEL}</span>
         <motion.span style={chip(tint, tint)} {...loopProps(EMBEDDING)}>
            {MODEL}
         </motion.span>
         <Label at={[ASK_X + 6, 28]}>QUESTION</Label>
         <Label at={[DB_X + 6, 28]} color={`${tint}cc`}>
            PGVECTOR
         </Label>
         <Label at={[ANS_X + 6, 28]}>ANSWER</Label>
         <Label at={[LINE_X, 64]} color={W70} loop={NOT_FOUND}>
            NOT FOUND
         </Label>
      </Shell>
   );
}
