import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Shell, Wire } from "../kit/primitives";
import {
   COLUMNS,
   INK,
   NON_SCALING,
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
import type { Box, Keys, Loop, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Formwork (the Experience card, PLAN-growth item 9; brief in
 * docs/redesign/covers/formwork-agent.md, read from the platform's
 * repository). Copied from AgentCoreScene: a person in the app reaches the
 * platform through the gateway, which checks the JWT; the platform hands the
 * run to the agent (the AI service), and the agent calls the platform's tools
 * over MCP directly, not back through the gateway. A read runs at once; a
 * write waits until the person approves it in chat.
 * 1. The person's request passes the gateway (green) to the agent.
 * 2. The agent reads: the call goes up to a tool and comes straight back.
 * 3. The agent writes: the call stops at its tool, and an approval card
 *    appears under the person's chat.
 * 4. The approval leaves that card (green), passes the gateway to the agent,
 *    the held write goes on into the database, and the answer comes back
 *    through the gateway to the person, whose chat shows the reply.
 * One 6 s loop, 10 animated nodes, all of it fading out together.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* the person's chat, left, level with the gateway's check */
const CHAT: Box = [26, 64, 48, 28];
const CHAT_RIGHT = CHAT[0] + CHAT[2];
const CHAT_Y = 78;
/* the approval card the platform puts in the chat, under it (dashed until
   asked for) */
const ASK: Box = [26, 100, 48, 14];
const ASK_RIGHT = ASK[0] + ASK[2];
const ASK_Y = ASK[1] + ASK[3] / 2;
const ASK_X = ASK[0] + ASK[2] / 2;
const CHECK = `M${ASK_X - 5},${ASK_Y} L${ASK_X - 1.5},${ASK_Y + 3.5} L${ASK_X + 5},${ASK_Y - 3.5}`;

/* the gateway: calls enter on its left wall, the JWT is checked at its centre */
const GATE: Box = [98, 40, 44, 76];
const GATE_IN: Pt = [98, 78];
const GATE_C: Pt = [120, 78];
const GATE_OUT: Pt = [142, 78];
const GATE_BOTTOM = GATE[1] + GATE[3];

/* the platform's MCP tool catalogue: 3 x 3 tools */
const TOOLS: Box = [172, 22, 78, 82];
const TOOLS_X = TOOLS[0];
const TILE = 16;
const COLS = [189, 211, 233];
const ROWS = [46, 68, 90];
/* the read tool and the write tool the agent calls */
const READ: Pt = [COLS[1], ROWS[2]];
const WRITE: Pt = [COLS[2], ROWS[2]];

/* the agent below the tools, the platform's database right of them */
const AGENT: Box = [172, 116, 78, 24];
const AGENT_Y = AGENT[1] + AGENT[3] / 2;
const AGENT_TOP = AGENT[1];
const STREAM_Y = AGENT_Y + 6;
const DB: Pt = [273, WRITE[1]];
const DB_LEFT = DB[0] - 10;

/* ---------------- routes ---------------- */

/* the gateway's check, then on to the agent */
const THROUGH_GATE = [
   line(GATE_IN, GATE_C),
   line(GATE_C, GATE_OUT),
   sCurve(GATE_OUT, [TOOLS_X, AGENT_Y]),
];
/* the person's request */
const REQUEST_ROUTE = route(
   line([CHAT_RIGHT, CHAT_Y], GATE_IN),
   ...THROUGH_GATE,
);
const REQUEST_STOPS: Stop[] = [
   [0.04, 0],
   [0.1, REQUEST_ROUTE.ends[1]],
   [0.14, REQUEST_ROUTE.ends[1]],
   [0.22, 1],
];
/* the approval, from the card */
const APPROVAL_ROUTE = route(
   sCurve([ASK_RIGHT, ASK_Y], GATE_IN),
   ...THROUGH_GATE,
);
const APPROVAL_STOPS: Stop[] = [
   [0.52, 0],
   [0.58, APPROVAL_ROUTE.ends[1]],
   [0.61, APPROVAL_ROUTE.ends[1]],
   [0.67, 1],
];

/* the agent's two calls, one after the other: up to the read tool and
   straight back, along to the write tool's wire, then up to the write tool,
   held for approval, then into the database */
const CALLS_ROUTE = route(
   line([READ[0], AGENT_TOP], READ),
   line(READ, [READ[0], AGENT_TOP]),
   line([READ[0], AGENT_TOP], [WRITE[0], AGENT_TOP]),
   line([WRITE[0], AGENT_TOP], WRITE),
   line(WRITE, [DB_LEFT, WRITE[1]]),
);
const CALLS_STOPS: Stop[] = [
   [0.25, 0],
   [0.29, CALLS_ROUTE.ends[0]],
   [0.31, CALLS_ROUTE.ends[0]],
   [0.35, CALLS_ROUTE.ends[1]],
   [0.38, CALLS_ROUTE.ends[2]],
   [0.43, CALLS_ROUTE.ends[3]],
   [0.68, CALLS_ROUTE.ends[3]],
   [0.73, 1],
];

/* the answer streams back through the gateway to the person */
const ANSWER_ROUTE = route(
   line([TOOLS_X, STREAM_Y], [GATE_C[0], STREAM_Y]),
   line([GATE_C[0], STREAM_Y], GATE_C),
   line(GATE_C, GATE_IN),
   line(GATE_IN, [CHAT_RIGHT, CHAT_Y]),
);
const ANSWER_STOPS: Stop[] = [
   [0.75, 0],
   [0.85, 1],
];

const WIRES = [
   `M${CHAT_RIGHT},${CHAT_Y} H${GATE_IN[0]}`,
   curveD(sCurve([ASK_RIGHT, ASK_Y], GATE_IN)),
   curveD(sCurve(GATE_OUT, [TOOLS_X, AGENT_Y])),
   `M${TOOLS_X},${STREAM_Y} H${GATE_C[0]} V${GATE_BOTTOM}`,
   `M${READ[0]},${AGENT_TOP} V${READ[1] + TILE / 2}`,
   `M${WRITE[0]},${AGENT_TOP} V${WRITE[1] + TILE / 2}`,
   `M${WRITE[0] + TILE / 2},${WRITE[1]} H${DB_LEFT}`,
];

/* ---------------- timeline ---------------- */

const REQUEST_PACKET = beat(ride(REQUEST_ROUTE, REQUEST_STOPS));
const CALLS_PACKET = beat(ride(CALLS_ROUTE, CALLS_STOPS));
const APPROVAL_PACKET = beat(ride(APPROVAL_ROUTE, APPROVAL_STOPS));
const ANSWER_PACKET = beat(ride(ANSWER_ROUTE, ANSWER_STOPS));

/* the gateway passes twice: the request, then the approval */
const PERMIT = beat({
   times: [0, 0.1, 0.12, 0.15, 0.18, 0.58, 0.6, 0.62, 0.65, 1],
   opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
});

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });
const READ_LIT = held(0.29);
const WRITE_LIT = held(0.43);
/* the platform asks the person: the approval card fills its slot, and goes
   once it's answered, as the approval leaves it */
const ASKED = beat({
   times: [0, 0.45, 0.48, 0.52, 0.56, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.92, 0.92, 1, 1, 1, 0.92],
});
const ROW_IN = held(0.73, { y: [-6, -6, 0, 0, 0, -6] });
/* the reply is written into the chat as the answer arrives */
const REPLY = beat({
   times: [0, 0.85, 0.89, HOLD, GONE, 1],
   scaleX: [0, 0, 1, 1, 1, 0],
   opacity: [0, 1, 1, 1, 0, 0],
});

/* ---------------- the person's chat ---------------- */

const DASH = "3 2";

const Chat = ({ tint }: TintProps) => (
   <>
      <rect
         x={CHAT[0]}
         y={CHAT[1]}
         width={CHAT[2]}
         height={CHAT[3]}
         rx={5}
         fill={INK}
         stroke={W16}
         vectorEffect={NON_SCALING}
      />
      {/* the person's line, and the agent's reply under it */}
      <Wire
         d={`M${CHAT[0] + 6},${CHAT[1] + 6} L${CHAT[0] + 9},${CHAT[1] + 9} L${CHAT[0] + 6},${CHAT[1] + 12}`}
         stroke={W55}
      />
      <Bar box={[CHAT[0] + 13, CHAT[1] + 7.5, 22, 3]} fill={W16} />
      <Bar box={[CHAT[0] + 6, CHAT[1] + 18, 30, 3]} fill={W10} />
      <motion.g style={{ originX: 0 }} {...loopProps(REPLY)}>
         <Bar box={[CHAT[0] + 6, CHAT[1] + 18, 30, 3]} fill={tint} />
      </motion.g>
      <circle cx={CHAT_RIGHT - 5} cy={CHAT[1] + 5} r={1.6} fill={tint} />
      {/* the approval card's place, dashed until the platform asks */}
      <rect
         x={ASK[0]}
         y={ASK[1]}
         width={ASK[2]}
         height={ASK[3]}
         rx={4}
         fill="none"
         stroke={W25}
         strokeDasharray={DASH}
         vectorEffect={NON_SCALING}
      />
      <motion.g {...loopProps(ASKED)}>
         <rect
            x={ASK[0]}
            y={ASK[1]}
            width={ASK[2]}
            height={ASK[3]}
            rx={4}
            fill={`${GREEN}1a`}
            stroke={GREEN}
            vectorEffect={NON_SCALING}
         />
         {/* a check: the yes it asks for */}
         <Wire d={CHECK} stroke={GREEN} width={1.6} />
      </motion.g>
   </>
);

/* ---------------- gateway ---------------- */

/* the token's rows above and below the crossing: header, claims, signature */
const TOKEN_ROWS: [number, number, string][] = [
   [60, 18, "key"],
   [66, 26, W16],
   [92, 12, W16],
   [98, 10, W10],
   [104, 14, "key"],
];

const Gateway = ({ tint }: TintProps) => (
   <>
      <Panel box={GATE} rx={6} fill={INK} stroke={W25} />
      <Wire d={`M${GATE[0]},52 H${GATE[0] + GATE[2]}`} />
      {TOKEN_ROWS.map(([y, w, fill]) => (
         <Bar
            key={y}
            box={[GATE[0] + 6, y - 1.5, w, 3]}
            fill={fill === "key" ? `${tint}80` : fill}
         />
      ))}
      <Wire d={`M${GATE_IN[0]},${GATE_C[1]} H${GATE_OUT[0]}`} stroke={W10} />
      <circle
         cx={GATE_C[0]}
         cy={GATE_C[1]}
         r={3.2}
         fill={INK}
         stroke={W40}
         vectorEffect={NON_SCALING}
      />
      <motion.g {...loopProps(PERMIT)}>
         <Panel box={GATE} rx={6} fill={`${GREEN}0d`} stroke={`${GREEN}b3`} />
         <circle cx={GATE_C[0]} cy={GATE_C[1]} r={3.2} fill={GREEN} />
      </motion.g>
   </>
);

/* ---------------- tools ---------------- */

const tileBox = ([x, y]: Pt) => ({
   x: x - TILE / 2,
   y: y - TILE / 2,
   width: TILE,
   height: TILE,
   rx: 3,
});

const TILES: Pt[] = ROWS.flatMap((y) => COLS.map((x): Pt => [x, y]));
const tileKey = ([x, y]: Pt) => x * 1000 + y;
const CALLED = new Set([tileKey(READ), tileKey(WRITE)]);

const LitTile = ({
   tint,
   at,
   loop,
}: Readonly<TintProps & { at: Pt; loop: Loop }>) => (
   <motion.g {...loopProps(loop)}>
      <rect
         {...tileBox(at)}
         fill={`${tint}33`}
         stroke={`${tint}b3`}
         vectorEffect={NON_SCALING}
      />
      <Bar box={[at[0] - 4, at[1] - 1, 8, 2]} fill={tint} />
   </motion.g>
);

const Tools = ({ tint }: TintProps) => (
   <>
      <Panel box={TOOLS} rx={7} />
      <rect x={180} y={27} width={6} height={6} rx={1.5} fill={`${tint}66`} />
      {/* the catalogue's title, after the MCP label */}
      <Bar box={[208, 28.5, 30, 3]} fill={W16} />
      {TILES.map((p) => (
         <g key={tileKey(p)}>
            <rect
               {...tileBox(p)}
               fill={INK}
               stroke={CALLED.has(tileKey(p)) ? `${tint}80` : W16}
               vectorEffect={NON_SCALING}
            />
            <Bar box={[p[0] - 4, p[1] - 1, 8, 2]} fill={W16} />
         </g>
      ))}
      <LitTile tint={tint} at={READ} loop={READ_LIT} />
      <LitTile tint={tint} at={WRITE} loop={WRITE_LIT} />
   </>
);

/* ---------------- the database, the agent ---------------- */

const [DBX, DBY] = DB;
const CYLINDER = `M${DBX - 10},${DBY - 8} V${DBY + 8} Q${DBX},${DBY + 13} ${DBX + 10},${DBY + 8} V${DBY - 8}`;

const Database = ({ tint }: TintProps) => (
   <>
      <path
         d={CYLINDER}
         fill={`${tint}0d`}
         stroke={`${tint}99`}
         vectorEffect={NON_SCALING}
      />
      <ellipse
         cx={DBX}
         cy={DBY - 8}
         rx={10}
         ry={3}
         fill={INK}
         stroke={`${tint}cc`}
         vectorEffect={NON_SCALING}
      />
      {/* rows already there, and the written row that drops in above them */}
      <Bar box={[DBX - 6, DBY + 1, 12, 3]} fill={W16} />
      <Bar box={[DBX - 6, DBY + 6, 12, 3]} fill={W16} />
      <motion.g {...loopProps(ROW_IN)}>
         <rect
            x={DBX - 6}
            y={DBY - 4.5}
            width={12}
            height={3.5}
            rx={1}
            fill={`${tint}cc`}
         />
      </motion.g>
   </>
);

const Agent = ({ tint }: TintProps) => (
   <>
      <Panel box={AGENT} rx={6} stroke={`${tint}55`} />
      {/* the agent's status line, after the AGENT label */}
      <Bar box={[212, AGENT_Y - 4.5, 24, 3]} fill={W16} />
      <Bar box={[178, AGENT_Y + 4, 48, 2.5]} fill={W10} />
   </>
);

/* The drawing, for the cover's Shell and the Experience frame alike. */
export const AgentGatewayStage = ({ tint }: TintProps) => (
   <>
      {WIRES.map((d) => (
         <Wire key={d} d={d} stroke={W16} />
      ))}
      <Chat tint={tint} />
      <Gateway tint={tint} />
      <Tools tint={tint} />
      <Database tint={tint} />
      <Agent tint={tint} />
   </>
);

/* The front layer: labels and packets. */
export const AgentGatewayFront = ({ tint }: TintProps) => (
   <>
      {/* above the gateway, centred: inside it, the label outgrows the box
          where the stage is small (the phone strip) */}
      <Label at={[GATE_C[0], GATE[1] - 7]} color={`${tint}cc`} centered>
         GATEWAY
      </Label>
      <Label at={[190, 30]} color={W55}>
         MCP
      </Label>
      <Label at={[AGENT[0] + 6, AGENT_Y - 3]} color={W55}>
         AGENT
      </Label>
      <Label at={[DBX, DBY + 22]} color={W55} centered>
         POSTGRES
      </Label>
      <Packet color={tint} loop={REQUEST_PACKET} />
      <Packet color={tint} loop={CALLS_PACKET} />
      <Packet color={GREEN} loop={APPROVAL_PACKET} />
      <Packet color={tint} loop={ANSWER_PACKET} />
   </>
);

const AgentGatewayScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="40% 45%"
      texture={COLUMNS}
      stage={<AgentGatewayStage tint={tint} />}
   >
      <AgentGatewayFront tint={tint} />
   </Shell>
);

export default AgentGatewayScene;
