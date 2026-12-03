import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import { W55, W70 } from "@pages/projects/covers/kit/sceneTokens";
import type { Pt } from "@pages/projects/covers/kit/sceneTokens";
import {
   CHROME_FILL,
   CHROME_GHOST,
   CHROME_HAIR,
   CHROME_LINE,
   box,
   flashes,
   looping,
   pop,
   trip,
} from "./canvasKit";
import CanvasLabel from "./CanvasLabel";

interface FullStackAnimProps {
   color: string;
}

type ColorProps = Readonly<FullStackAnimProps>;

/*
 * Full-Stack Projects, the lead card's wide scene: the request loop every
 * full-stack app runs (round 65, approved). Read left to right: the UI, the
 * API, the database.
 *   A click presses the UI's button, and the REQUEST goes out along the upper
 *   wire to the API, which checks it (a green tick).
 *   It goes on to the DATABASE, where the row it reads lights.
 *   The RESPONSE comes back along the lower, dashed wire through the API, and
 *   a new row appears in the UI's list. The finished state holds 1 s.
 * One 8 s loop, one thing moving at a time; every moving node rests at
 * opacity 0 at the loop seam.
 */

const animate = looping(8);

const WIDTH = 160;

/* Canvas anchors */
const UI = { left: 4, top: 10, width: 40, height: 60 };
const API = { left: 62, top: 14, width: 36, height: 48 };
const DB = { left: 114, right: 156, top: 18, bottom: 62, ry: 4 };
const DB_CX = (DB.left + DB.right) / 2;

const REQ_Y = 30;
const RESP_Y = 50;
const BUTTON = { left: 9, top: REQ_Y - 3, width: 16, height: 6 };
const LIST_X = 9;
const LIST_W = 30;
const OLD_ROWS = [40, 45];
const DB_ROWS = [36, 41, 46];
const READ_ROW = 41;

const BUTTON_OUT: Pt = [BUTTON.left + BUTTON.width, REQ_Y];
const API_MID: Pt = [API.left + API.width / 2, REQ_Y];
const IN_DB: Pt = [DB.left + 4, REQ_Y];
const OUT_DB: Pt = [DB.left + 4, RESP_Y];
const ROW_END: Pt = [LIST_X + LIST_W, RESP_Y];
const TICK: Pt = [API_MID[0], 41];

/* Titles sit in a band at the top of their box; REQUEST and RESPONSE above
   and below the API */
const TITLE_H = 9;
const UI_TITLE = {
   left: UI.left,
   top: UI.top,
   width: UI.width,
   height: TITLE_H,
};
const API_TITLE = {
   left: API.left,
   top: API.top,
   width: API.width,
   height: TITLE_H,
};
const DB_TITLE = {
   left: DB.left,
   top: DB.top + DB.ry + 2,
   width: DB.right - DB.left,
   height: 8,
};
const REQUEST_ZONE = { left: API.left, top: 4, width: API.width, height: 8 };
const RESPONSE_ZONE = {
   left: API.left,
   top: API.top + API.height + 4,
   width: API.width,
   height: 8,
};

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

const rule = (left: number, top: number, width: number) => ({
   ...box(left + 1, top, width - 2, 1),
   background: CHROME_LINE,
});

const row = (left: number, centre: number, width: number) =>
   box(left, centre - 0.75, width, 1.5);

/* The wires: the request's solid upper wire, the response's dashed lower
   one, each with an arrowhead at the box it runs into */
const Wires = () => (
   <svg
      aria-hidden="true"
      width={WIDTH}
      height={80}
      viewBox={`0 0 ${WIDTH} 80`}
      style={{ position: "absolute", inset: 0 }}
   >
      <g stroke={CHROME_HAIR} strokeWidth={1} fill="none">
         <path
            d={`M${UI.left + UI.width} ${REQ_Y} H${API.left} M${API.left + API.width} ${REQ_Y} H${DB.left}`}
         />
         <path
            d={`M${DB.left} ${RESP_Y} H${API.left + API.width} M${API.left} ${RESP_Y} H${UI.left + UI.width}`}
            strokeDasharray="2 1.5"
         />
      </g>
      <g
         stroke={CHROME_GHOST}
         strokeWidth={1}
         fill="none"
         strokeLinecap="round"
         strokeLinejoin="round"
      >
         {[API.left, DB.left].map((x) => (
            <path
               key={`req-${x}`}
               d={`M${x - 3.5} ${REQ_Y - 2} L${x - 1} ${REQ_Y} L${x - 3.5} ${REQ_Y + 2}`}
            />
         ))}
         {[UI.left + UI.width, API.left + API.width].map((x) => (
            <path
               key={`resp-${x}`}
               d={`M${x + 3.5} ${RESP_Y - 2} L${x + 1} ${RESP_Y} L${x + 3.5} ${RESP_Y + 2}`}
            />
         ))}
      </g>
   </svg>
);

/* The UI: a window with a button and a list; a cursor clicks the button,
   and the response writes a new row into the list */
const Ui = ({ color }: ColorProps) => (
   <>
      <div
         style={{ ...box(UI.left, UI.top, UI.width, UI.height), ...chrome }}
      />
      <CanvasLabel zone={UI_TITLE} color={W55}>
         UI
      </CanvasLabel>
      <span style={rule(UI.left, UI.top + TITLE_H, UI.width)} />
      <span
         style={{
            ...box(BUTTON.left, BUTTON.top, BUTTON.width, BUTTON.height),
            borderRadius: 1.5,
            border: `1px solid ${CHROME_GHOST}`,
         }}
      />
      <motion.span
         style={{
            ...box(BUTTON.left, BUTTON.top, BUTTON.width, BUTTON.height),
            borderRadius: 1.5,
            background: color,
         }}
         {...animate(flashes([0.06, 0.13]))}
      />
      {OLD_ROWS.map((y) => (
         <span
            key={y}
            style={{ ...row(LIST_X, y, LIST_W), background: CHROME_LINE }}
         />
      ))}
      <motion.span
         style={{
            ...row(LIST_X, RESP_Y, LIST_W),
            background: color,
            transformOrigin: "100% 50%",
         }}
         {...animate({
            times: [0, 0.745, 0.8, 0.92, 0.96, 1],
            opacity: [0, 0, 1, 1, 0, 0],
            scaleX: [0, 0, 1, 1, 1, 0],
         })}
      />
      <Cursor />
   </>
);

/* A pointer: slides onto the button, clicks, and waits there */
const Cursor = () => (
   <motion.svg
      aria-hidden="true"
      width={5}
      height={7}
      viewBox="0 0 5 7"
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      {...animate({
         times: [0, 0.01, 0.03, 0.06, 0.08, 0.1, 0.92, 0.96, 1],
         x: [27, 27, 27, 19, 19, 19, 19, 19, 27],
         y: [38, 38, 38, 30, 30, 30, 30, 30, 38],
         scale: [1, 1, 1, 1, 0.8, 1, 1, 1, 1],
         opacity: [0, 0, 1, 1, 1, 1, 1, 0, 0],
      })}
   >
      <path
         d="M0.5 0.5 V6 L2 4.6 L3.2 6.6 L4 6.2 L2.9 4.3 H4.6 Z"
         fill={W70}
         stroke="rgba(0,0,0,0.5)"
         strokeWidth={0.4}
         strokeLinejoin="round"
      />
   </motion.svg>
);

/* The API: checks the request, then a green tick */
const Api = ({ color }: ColorProps) => (
   <>
      <div
         style={{
            ...box(API.left, API.top, API.width, API.height),
            ...panel(color),
         }}
      />
      <CanvasLabel zone={API_TITLE} color={`${color}cc`}>
         API
      </CanvasLabel>
      <span style={rule(API.left, API.top + TITLE_H, API.width)} />
      <motion.svg
         aria-hidden="true"
         width={10}
         height={8}
         viewBox="0 0 10 8"
         style={{
            position: "absolute",
            left: TICK[0] - 5,
            top: TICK[1] - 4,
            overflow: "visible",
         }}
         {...animate(pop(0.235, 0.96))}
      >
         <path
            d="M1 4.2 L3.8 7 L9 1"
            fill="none"
            stroke={GREEN}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </motion.svg>
   </>
);

/* The database: a cylinder of rows; the row the request reads lights */
const Database = ({ color }: ColorProps) => (
   <>
      <svg
         aria-hidden="true"
         width={WIDTH}
         height={80}
         viewBox={`0 0 ${WIDTH} 80`}
         style={{ position: "absolute", inset: 0 }}
      >
         <path
            d={`M${DB.left} ${DB.top} V${DB.bottom} A${DB_CX - DB.left} ${DB.ry} 0 0 0 ${DB.right} ${DB.bottom} V${DB.top}`}
            fill={`${color}0c`}
            stroke={`${color}55`}
            strokeWidth={1}
         />
         <ellipse
            cx={DB_CX}
            cy={DB.top}
            rx={DB_CX - DB.left}
            ry={DB.ry}
            fill={`${color}14`}
            stroke={`${color}55`}
            strokeWidth={1}
         />
      </svg>
      <CanvasLabel zone={DB_TITLE} color={`${color}cc`}>
         Database
      </CanvasLabel>
      {DB_ROWS.map((y) => (
         <span
            key={y}
            style={{ ...row(DB.left + 7, y, 28), background: CHROME_LINE }}
         />
      ))}
      <motion.span
         style={{
            ...row(DB.left + 7, READ_ROW, 28),
            background: color,
            transformOrigin: "0% 50%",
         }}
         {...animate({
            times: [0, 0.44, 0.48, 0.92, 0.96, 1],
            opacity: [0, 0, 1, 1, 0, 0],
            scaleX: [0, 0, 1, 1, 1, 0],
         })}
      />
   </>
);

/* REQUEST above the API and RESPONSE below it; each brightens while its leg
   runs */
const LegLabels = ({ color }: ColorProps) => (
   <>
      <CanvasLabel zone={REQUEST_ZONE} color={W55}>
         Request
      </CanvasLabel>
      <CanvasLabel
         zone={REQUEST_ZONE}
         color={color}
         keys={animate(flashes([0.12, 0.45]))}
      >
         Request
      </CanvasLabel>
      <CanvasLabel zone={RESPONSE_ZONE} color={W55}>
         Response
      </CanvasLabel>
      <CanvasLabel
         zone={RESPONSE_ZONE}
         color={color}
         keys={animate(flashes([0.52, 0.77]))}
      >
         Response
      </CanvasLabel>
   </>
);

/* The request: from the button to the API, where it waits for the check,
   then on into the database. The response: out of the database, through the
   API, to the end of the UI's new row. */
const Packets = ({ color }: ColorProps) => (
   <svg
      aria-hidden="true"
      width={WIDTH}
      height={80}
      viewBox={`0 0 ${WIDTH} 80`}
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
               [0, BUTTON_OUT, 0],
               [0.12, BUTTON_OUT, 0],
               [0.13, BUTTON_OUT, 1],
               [0.22, API_MID, 1],
               [0.33, API_MID, 1],
               [0.42, IN_DB, 1],
               [0.435, IN_DB, 0],
               [1, BUTTON_OUT, 0],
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
               [0, OUT_DB, 0],
               [0.52, OUT_DB, 0],
               [0.53, OUT_DB, 1],
               [0.74, ROW_END, 1],
               [0.755, ROW_END, 0],
               [1, OUT_DB, 0],
            ]),
         )}
      />
   </svg>
);

const FullStackAnim = ({ color }: ColorProps) => (
   <div style={{ position: "relative", width: WIDTH, height: 80 }}>
      <Wires />
      <Ui color={color} />
      <Api color={color} />
      <Database color={color} />
      <LegLabels color={color} />
      <Packets color={color} />
   </div>
);

export default FullStackAnim;
