import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import { W55 } from "@pages/projects/covers/kit/sceneTokens";
import type { Pt } from "@pages/projects/covers/kit/sceneTokens";
import {
   CANVAS,
   CHROME_FILL,
   CHROME_GHOST,
   CHROME_HAIR,
   CHROME_LINE,
   box,
   dot,
   flashes,
   looping,
   pop,
   trip,
} from "./canvasKit";
import CanvasLabel from "./CanvasLabel";
import StepStrip from "./StepStrip";

interface AgentLoopAnimProps {
   color: string;
}

type ColorProps = Readonly<AgentLoopAnimProps>;

/*
 * AI Agents & Developer Tooling: the agent loop (round 65, approved). An
 * agent thinks, calls a tool, reads what came back, and goes again until the
 * task is done.
 *   A task types into the AGENT as a prompt line.
 *   THINK (the agent's dots fill), ACT (a call goes to TOOLS, and that tool's
 *   row lights), OBSERVE (the result comes back along the dashed wire): the
 *   strip across the top names the step that's running. The loop runs twice,
 *   the second time with another tool.
 *   The answer drops into DONE, and a green tick lights. It holds, then
 *   fades.
 * One 9 s loop, one thing moving at a time; every moving node rests at
 * opacity 0 at the loop seam.
 */

const animate = looping(9);

/* The steps' windows, two passes of the loop */
const THINK = [
   [0.122, 0.233],
   [0.456, 0.544],
] as const;
const ACT = [
   [0.233, 0.344],
   [0.544, 0.656],
] as const;
const OBSERVE = [
   [0.344, 0.456],
   [0.656, 0.767],
] as const;
const END: [number, number] = [0.96, 0.99];
/* how far into ACT the call reaches TOOLS */
const CALL_LANDS = 0.077;

const STEPS = [
   {
      name: "Think",
      zone: { left: 3, top: 2, width: 24, height: 8 },
      on: THINK,
   },
   { name: "Act", zone: { left: 27, top: 2, width: 18, height: 8 }, on: ACT },
   {
      name: "Observe",
      zone: { left: 45, top: 2, width: 32, height: 8 },
      on: OBSERVE,
   },
];

/* Canvas anchors */
const AGENT = { left: 3, top: 15, width: 36, height: 38 };
const TOOLS = { left: 50, top: 15, width: 27, height: 38 };
const DONE = { left: 3, top: 60, width: 74, height: 16 };
const TITLE_H = 8;

const CALL_Y = 31;
const RESULT_Y = 41;
const TOOL_ROWS = [31, 38, 45];
const THINK_DOTS = [14, 21, 28];
const THINK_Y = 44;
const PROMPT_Y = 30;
const ANSWER_X = 33;
const ANSWER_Y = DONE.top + DONE.height / 2;

const AGENT_OUT: Pt = [AGENT.left + AGENT.width, CALL_Y];
const IN_TOOLS: Pt = [TOOLS.left + 2, CALL_Y];
const TOOLS_OUT: Pt = [TOOLS.left, RESULT_Y];
const IN_AGENT: Pt = [AGENT.left + AGENT.width - 2, RESULT_Y];
const AGENT_FOOT: Pt = [ANSWER_X, AGENT.top + AGENT.height - 2];
const IN_DONE: Pt = [ANSWER_X, ANSWER_Y];

const title = (at: typeof AGENT) => ({
   left: at.left,
   top: at.top,
   width: at.width,
   height: TITLE_H,
});

const panel = (color: string) => ({
   borderRadius: 3,
   border: `1px solid ${color}55`,
   background: `${color}0c`,
});

const chrome = {
   borderRadius: 3,
   border: `1px solid ${CHROME_LINE}`,
   background: CHROME_FILL,
};

const rule = (at: typeof AGENT) => ({
   ...box(at.left + 1, at.top + TITLE_H, at.width - 2, 1),
   background: CHROME_LINE,
});

const row = (left: number, centre: number, width: number) =>
   box(left, centre - 0.75, width, 1.5);

/* The call's solid wire to TOOLS, the result's dashed one back, and the
   answer's drop from the agent into DONE */
const Wires = () => (
   <svg
      aria-hidden="true"
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{ position: "absolute", inset: 0 }}
   >
      <g stroke={CHROME_HAIR} strokeWidth={1} fill="none">
         <path d={`M${AGENT_OUT[0]} ${CALL_Y} H${TOOLS.left}`} />
         <path
            d={`M${TOOLS.left} ${RESULT_Y} H${AGENT.left + AGENT.width}`}
            strokeDasharray="2 1.5"
         />
         <path d={`M${ANSWER_X} ${AGENT.top + AGENT.height} V${DONE.top}`} />
      </g>
      <g
         stroke={CHROME_GHOST}
         strokeWidth={1}
         fill="none"
         strokeLinecap="round"
         strokeLinejoin="round"
      >
         <path
            d={`M${TOOLS.left - 3.5} ${CALL_Y - 2} L${TOOLS.left - 1} ${CALL_Y} L${TOOLS.left - 3.5} ${CALL_Y + 2}`}
         />
         <path
            d={`M${AGENT_OUT[0] + 3.5} ${RESULT_Y - 2} L${AGENT_OUT[0] + 1} ${RESULT_Y} L${AGENT_OUT[0] + 3.5} ${RESULT_Y + 2}`}
         />
      </g>
   </svg>
);

/* The agent: a prompt the task types into, and three dots that fill while
   it thinks */
const Agent = ({ color }: ColorProps) => (
   <>
      <div
         style={{
            ...box(AGENT.left, AGENT.top, AGENT.width, AGENT.height),
            ...panel(color),
         }}
      />
      <CanvasLabel zone={title(AGENT)} color={`${color}cc`}>
         Agent
      </CanvasLabel>
      <span style={rule(AGENT)} />
      <svg
         aria-hidden="true"
         width={4}
         height={6}
         viewBox="0 0 4 6"
         style={{ position: "absolute", left: 7, top: PROMPT_Y - 3 }}
      >
         <path
            d="M0.5 0.5 L3 3 L0.5 5.5"
            fill="none"
            stroke={color}
            strokeWidth={1}
            strokeLinecap="round"
         />
      </svg>
      <span style={{ ...row(13, PROMPT_Y, 21), background: CHROME_LINE }} />
      <motion.span
         style={{
            ...row(13, PROMPT_Y, 21),
            background: color,
            transformOrigin: "0% 50%",
         }}
         {...animate({
            times: [0, 0.05, 0.11, END[0], END[1], 1],
            opacity: [0, 0, 1, 1, 0, 0],
            scaleX: [0, 0, 1, 1, 1, 0],
         })}
      />
      {THINK_DOTS.map((x) => (
         <span key={x} style={dot([x, THINK_Y], 2.5, CHROME_GHOST)} />
      ))}
      {THINK_DOTS.map((x, i) => (
         <motion.span
            key={`lit-${x}`}
            style={dot([x, THINK_Y], 2.5, color)}
            {...animate(
               flashes(
                  /* each dot fills in turn and stays lit into the ramp of
                     the next step */
                  ...THINK.map(([on, off]): [number, number] => [
                     on + 0.01 + i * 0.018,
                     off + 0.02,
                  ]),
               ),
            )}
         />
      ))}
   </>
);

/* The tools: a list of three; the one called lights while it runs */
const Tools = ({ color }: ColorProps) => (
   <>
      <div
         style={{
            ...box(TOOLS.left, TOOLS.top, TOOLS.width, TOOLS.height),
            ...chrome,
         }}
      />
      <CanvasLabel zone={title(TOOLS)} color={W55}>
         Tools
      </CanvasLabel>
      <span style={rule(TOOLS)} />
      {TOOL_ROWS.map((y) => (
         <span
            key={y}
            style={{
               ...row(TOOLS.left + 4, y, TOOLS.width - 8),
               background: CHROME_LINE,
            }}
         />
      ))}
      {/* a different tool each pass, lit from the call's arrival */}
      {[
         [TOOL_ROWS[0], ACT[0][0] + CALL_LANDS],
         [TOOL_ROWS[2], ACT[1][0] + CALL_LANDS],
      ].map(([y, on]) => (
         <motion.span
            key={`lit-${y}`}
            style={{
               ...row(TOOLS.left + 4, y, TOOLS.width - 8),
               background: color,
            }}
            {...animate(flashes([on, on + 0.13]))}
         />
      ))}
   </>
);

/* DONE: the answer's line fills, then the tick */
const Done = ({ color }: ColorProps) => (
   <>
      <div
         style={{
            ...box(DONE.left, DONE.top, DONE.width, DONE.height),
            ...chrome,
         }}
      />
      <CanvasLabel
         zone={{
            left: DONE.left,
            top: DONE.top,
            width: ANSWER_X - DONE.left - 3,
            height: DONE.height,
         }}
         color={W55}
      >
         Done
      </CanvasLabel>
      <span
         style={{ ...row(ANSWER_X, ANSWER_Y, 26), background: CHROME_LINE }}
      />
      <motion.span
         style={{
            ...row(ANSWER_X, ANSWER_Y, 26),
            background: color,
            transformOrigin: "0% 50%",
         }}
         {...animate({
            times: [0, 0.81, 0.85, END[0], END[1], 1],
            opacity: [0, 0, 1, 1, 0, 0],
            scaleX: [0, 0, 1, 1, 1, 0],
         })}
      />
      <motion.svg
         aria-hidden="true"
         width={9}
         height={7}
         viewBox="0 0 9 7"
         style={{
            position: "absolute",
            left: 64,
            top: ANSWER_Y - 3.5,
            overflow: "visible",
         }}
         {...animate(pop(0.855, 0.995))}
      >
         <path
            d="M1 3.7 L3.4 6 L8 1"
            fill="none"
            stroke={GREEN}
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </motion.svg>
   </>
);

/* The calls out to TOOLS, the results back, and the answer down into DONE */
const Packets = ({ color }: ColorProps) => (
   <svg
      aria-hidden="true"
      width={80}
      height={80}
      viewBox="0 0 80 80"
      style={{
         position: "absolute",
         inset: 0,
         overflow: "visible",
         pointerEvents: "none",
      }}
   >
      <motion.circle
         cx={0}
         cy={0}
         r={1.5}
         fill={color}
         {...animate(
            trip([
               [0, AGENT_OUT, 0],
               ...ACT.flatMap(([on]): [number, Pt, number][] => [
                  [on + 0.012, AGENT_OUT, 0],
                  [on + 0.022, AGENT_OUT, 1],
                  [on + CALL_LANDS, IN_TOOLS, 1],
                  [on + CALL_LANDS + 0.01, IN_TOOLS, 0],
               ]),
               [1, AGENT_OUT, 0],
            ]),
         )}
      />
      <motion.circle
         cx={0}
         cy={0}
         r={1.5}
         fill={color}
         {...animate(
            trip([
               [0, TOOLS_OUT, 0],
               ...OBSERVE.flatMap(([on]): [number, Pt, number][] => [
                  [on + 0.011, TOOLS_OUT, 0],
                  [on + 0.021, TOOLS_OUT, 1],
                  [on + 0.086, IN_AGENT, 1],
                  [on + 0.096, IN_AGENT, 0],
               ]),
               [1, TOOLS_OUT, 0],
            ]),
         )}
      />
      <motion.circle
         cx={0}
         cy={0}
         r={1.5}
         fill={color}
         {...animate(
            trip([
               [0, AGENT_FOOT, 0],
               [0.775, AGENT_FOOT, 0],
               [0.785, AGENT_FOOT, 1],
               [0.81, IN_DONE, 1],
               [0.82, IN_DONE, 0],
               [1, AGENT_FOOT, 0],
            ]),
         )}
      />
   </svg>
);

const AgentLoopAnim = ({ color }: ColorProps) => (
   <div style={CANVAS}>
      <Wires />
      <StepStrip steps={STEPS} color={color} animate={animate} />
      <Agent color={color} />
      <Tools color={color} />
      <Done color={color} />
      <Packets color={color} />
   </div>
);

export default AgentLoopAnim;
