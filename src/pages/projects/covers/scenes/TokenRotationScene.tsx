import { useId } from "react";
import { motion } from "motion/react";
import { AMBER } from "@/constants/theme";
import {
   Bar,
   Label,
   Packet,
   Panel,
   Shell,
   Trace,
   Wire,
} from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W03,
   W10,
   W16,
   W25,
   clock,
   comet,
   curveD,
   line,
   lit,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Pt, Stop, TintProps } from "../kit/sceneTokens";
import { filling, held } from "../kit/beats";

/*
 * GengaRate (docs/redesign/covers/gengarate.md), copied from upstream's
 * MemoryVariant: two clients on the left, a hub in the middle, a table on the
 * right whose new row slides in and pushes the rest down.
 * POST /api/auth/refresh hashes the cookie's token and finds the session whose
 * current or previous hash matches (api/Services/SessionService.cs).
 *   the client's token matches current: the hashes rotate (current becomes
 *          previous, the new hash is current), the expiry slides forward and
 *          the new token rides back to the cookie
 *   the stolen copy sends the old token: it matches previous, "a copy was
 *          stolen: end the session", so the session is revoked
 * One 6 s loop, 12 animated nodes; everything holds to 0.9, gone by 0.94.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* ports: client right edges at their cookie rows, the hub's two sides, the
   session's current and previous slots */
const CLIENT_OUT: Pt = [102, 48];
const COPY_OUT: Pt = [102, 140];
const HUB_IN: Pt = [136, 94];
const HUB_OUT: Pt = [168, 94];
const CURRENT_IN: Pt = [196, 68.5];
const PREVIOUS_IN: Pt = [196, 88.5];

const CLIENT_LINK = sCurve(CLIENT_OUT, HUB_IN);
const COPY_LINK = sCurve(COPY_OUT, HUB_IN);
const THROUGH_HUB = line(HUB_IN, HUB_OUT);
const TO_CURRENT = sCurve(HUB_OUT, CURRENT_IN);
const TO_PREVIOUS = sCurve(HUB_OUT, PREVIOUS_IN);

const CALL_ROUTE = route(CLIENT_LINK, THROUGH_HUB, TO_CURRENT);
const COPY_ROUTE = route(COPY_LINK, THROUGH_HUB, TO_PREVIOUS);
const [ENTER, EXIT] = CALL_ROUTE.ends;
const [C_ENTER, C_EXIT] = COPY_ROUTE.ends;

const CLIENT: Box = [26, 20, 76, 56];
const COPY: Box = [26, 112, 76, 56];
const HUB: Box = [136, 78, 32, 32];
const SESSION: Box = [196, 34, 98, 108];
const ROW_TOPS = [64, 84, 104, 124];
const ROW_STEP = 20;
/* the two hash slots, clipped so the oldest hash leaves through the edge */
const SLOTS: Box = [222, 62, 68, 31];

/* ---------------- timeline ---------------- */

/* the client's call: hashed at REFRESH, then on to the current slot */
const CALL_STOPS: Stop[] = [
   [0.03, 0],
   [0.13, ENTER],
   [0.16, ENTER],
   [0.18, EXIT],
   [0.24, 1],
];
/* the new token, issued at REFRESH, back to the cookie */
const REPLY_STOPS: Stop[] = [
   [0.31, ENTER],
   [0.41, 0],
];
/* the stolen copy's call: hashed, then on to the previous slot */
const COPY_STOPS: Stop[] = [
   [0.5, 0],
   [0.6, C_ENTER],
   [0.63, C_ENTER],
   [0.65, C_EXIT],
   [0.72, 1],
];
const REVOKE_AT = 0.72;

const CALL = beat(ride(CALL_ROUTE, CALL_STOPS));
const CALL_TRAIL = beat(comet(CALL_STOPS));
/* the live session link, lit until the session is revoked */
const CALL_LIT = beat(lit(CALL_STOPS, REVOKE_AT));
const REPLY = beat(ride(CALL_ROUTE, REPLY_STOPS));
const COPY_CALL = beat(ride(COPY_ROUTE, COPY_STOPS));
const COPY_TRAIL = beat(comet(COPY_STOPS));

/* the hub ring answers each arrival: the token is hashed */
const HUB_RING = beat({
   times: [0, 0.13, 0.15, 0.21, 0.3, 0.6, 0.62, 0.68, 1],
   opacity: [0, 0, 0.8, 0, 0, 0, 0.8, 0, 0],
   scale: [1, 1, 1.08, 1.4, 1, 1, 1.08, 1.4, 1],
});
/* rotation: the new hash slides into current and pushes the rest down */
const ROTATE_TIMES = [0, 0.24, 0.3, 0.88, 0.94, 1];
const NEW_HASH = beat({
   times: ROTATE_TIMES,
   opacity: [0, 0, 1, 1, 0, 0],
   x: [-8, -8, 0, 0, 0, -8],
});
const PUSH_DOWN = beat({
   times: ROTATE_TIMES,
   y: [0, 0, ROW_STEP, ROW_STEP, 0, 0],
});
/* ExpiresAt slides forward on the refresh */
const EXPIRY = beat(filling(0.26, 0.32, HOLD, GONE));
/* the cookie takes the new token */
const COOKIE = beat({
   times: [0, 0.41, 0.44, 0.47, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1.2, 1, 1, 1, 0.4],
});
/* reuse: previous lights amber, the session and the cookie dim */
const REVOKED = beat(held(REVOKE_AT, HOLD, GONE));

/* ---------------- parts ---------------- */

/* a hash: four hex runs */
const Hash = ({
   top,
   runs,
   fill,
}: {
   top: number;
   runs: readonly number[];
   fill: string;
}) => (
   <>
      {runs.map((w, i) => {
         const x = 225 + runs.slice(0, i).reduce((s, r) => s + r + 3, 0);
         return <Bar key={x} box={[x, top + 2, w, 5]} fill={fill} />;
      })}
   </>
);

const OLDER = [9, 14, 8, 12];
const SENT = [13, 7, 15, 10];
const ISSUED = [8, 12, 11, 14];

/* the browser's cookie: its name, then the token */
const Cookie = ({ y, fill }: { y: number; fill: string }) => (
   <>
      <Bar box={[36, y - 3, 14, 6]} fill={W25} />
      <Bar box={[54, y - 4, 36, 8]} fill={fill} />
   </>
);

const Client = ({ tint }: TintProps) => (
   <>
      <Panel box={CLIENT} />
      <Wire d={`M26,${CLIENT[1] + 20} H102`} />
      <Bar box={[90, 28, 4, 4]} fill={`${tint}99`} />
      <Cookie y={CLIENT_OUT[1]} fill={`${tint}40`} />
      <Bar box={[36, 58, 50, 4]} fill={W16} />
      <Bar box={[36, 65, 34, 4]} fill={W10} />
      <motion.g {...loopProps(COOKIE)}>
         <Bar box={[54, 44, 36, 8]} fill={tint} />
      </motion.g>
   </>
);

/* the stolen copy: dashed, holding the token from before the refresh */
const Copy = ({ tint }: TintProps) => {
   const [x, y, w, h] = COPY;
   return (
      <>
         <rect
            x={x}
            y={y}
            width={w}
            height={h}
            rx={7}
            fill={W03}
            stroke={W25}
            strokeDasharray="3 3"
            vectorEffect={NON_SCALING}
         />
         <Wire d={`M26,${y + 20} H102`} />
         <Cookie y={COPY_OUT[1]} fill={`${tint}40`} />
         <Bar box={[36, 150, 40, 4]} fill={W16} />
         <Bar box={[36, 157, 28, 4]} fill={W10} />
      </>
   );
};

/* SHA-256: a hash mark in the hub */
const HASH_MARK = "M147,87 L145,101 M156,87 L154,101 M142,91 H159 M141,97 H158";

const Flight = ({ tint }: TintProps) => (
   <>
      <Wire d={curveD(CLIENT_LINK)} />
      <Wire d={curveD(COPY_LINK)} />
      <Wire d={curveD(TO_CURRENT)} />
      <Wire d={curveD(TO_PREVIOUS)} />
      <Trace d={CALL_ROUTE.d} color={`${tint}59`} width={1.5} loop={CALL_LIT} />
      <Trace
         d={CALL_ROUTE.d}
         color={`${tint}b3`}
         width={2.6}
         loop={CALL_TRAIL}
      />
      <Trace
         d={COPY_ROUTE.d}
         color={`${tint}b3`}
         width={2.6}
         loop={COPY_TRAIL}
      />
      {/* REFRESH: opaque so the traces pass under it */}
      <Panel box={HUB} rx={9} fill={INK} stroke="none" />
      <Panel box={HUB} rx={9} fill={`${tint}0d`} stroke={`${tint}59`} />
      <motion.rect
         x={HUB[0]}
         y={HUB[1]}
         width={HUB[2]}
         height={HUB[3]}
         rx={4}
         fill="none"
         stroke={tint}
         {...loopProps(HUB_RING)}
      />
      <Wire d={HASH_MARK} stroke={tint} />
   </>
);

const CYLINDER =
   "M204,42 A5.5,2.4 0 0 1 215,42 V48.5 A5.5,2.4 0 0 1 204,48.5 Z M204,42 A5.5,2.4 0 0 0 215,42";

const Session = ({ tint }: TintProps) => {
   const clipId = useId();
   const [sx, sy, sw, sh] = SLOTS;
   return (
      <>
         <Panel box={SESSION} rx={8} />
         <Wire d="M196,56 H294" />
         <Wire d={CYLINDER} stroke={`${tint}b3`} />
         <circle cx={285} cy={45} r={2} fill={W25} />
         {/* field names: current, previous, expires, user agent and IP */}
         <Bar box={[204, ROW_TOPS[0] + 1, 15, 7]} fill={`${tint}66`} />
         <Bar box={[204, ROW_TOPS[1] + 1, 15, 7]} fill={W25} />
         <Bar box={[204, ROW_TOPS[2] + 1, 15, 7]} fill={W25} />
         <Bar box={[204, ROW_TOPS[3] + 1, 15, 7]} fill={W16} />
         {/* ExpiresAt: 30 days from the last refresh */}
         <Bar box={[225, ROW_TOPS[2] + 2, 61, 5]} fill={W10} />
         <Bar box={[225, ROW_TOPS[2] + 2, 38, 5]} fill={`${tint}80`} />
         <motion.g style={{ originX: 0 }} {...loopProps(EXPIRY)}>
            <Bar box={[263, ROW_TOPS[2] + 2, 16, 5]} fill={`${tint}80`} />
         </motion.g>
         <Bar box={[225, ROW_TOPS[3] + 2, 30, 5]} fill={W10} />
         <Bar box={[258, ROW_TOPS[3] + 2, 20, 5]} fill={W10} />
         <defs>
            <clipPath id={clipId}>
               <rect x={sx} y={sy} width={sw} height={sh} />
            </clipPath>
         </defs>
         <g clipPath={`url(#${clipId})`}>
            <motion.g {...loopProps(NEW_HASH)}>
               <Hash top={ROW_TOPS[0]} runs={ISSUED} fill={`${tint}b3`} />
            </motion.g>
            <motion.g {...loopProps(PUSH_DOWN)}>
               <Hash top={ROW_TOPS[0]} runs={SENT} fill={W25} />
               <Hash top={ROW_TOPS[1]} runs={OLDER} fill={W16} />
            </motion.g>
         </g>
         {/* revoked: previous lights amber, the session and the cookie dim */}
         <motion.g {...loopProps(REVOKED)}>
            <rect
               x={SESSION[0]}
               y={57}
               width={SESSION[2]}
               height={SESSION[3] - 23}
               rx={4}
               fill={INK}
               opacity={0.55}
            />
            <Panel
               box={[200, 81, 90, 15]}
               rx={4}
               fill={`${AMBER}1a`}
               stroke={`${AMBER}66`}
            />
            <circle cx={285} cy={45} r={2.5} fill={AMBER} />
            <rect
               x={52}
               y={42}
               width={40}
               height={12}
               rx={4}
               fill={INK}
               opacity={0.6}
            />
         </motion.g>
      </>
   );
};

const Stage = ({ tint }: TintProps) => (
   <>
      <Client tint={tint} />
      <Copy tint={tint} />
      <Flight tint={tint} />
      <Session tint={tint} />
   </>
);

export default function TokenRotationScene({ tint }: Readonly<TintProps>) {
   return (
      <Shell
         tint={tint}
         focus="70% 44%"
         texture={DOTS}
         stage={<Stage tint={tint} />}
      >
         <Packet color={tint} loop={CALL} />
         <Packet color={tint} size={4} loop={REPLY} />
         <Packet color={tint} loop={COPY_CALL} />
         <Label at={[36, 30]}>CLIENT</Label>
         <Label at={[36, 122]}>STOLEN COPY</Label>
         <Label at={[110, 30]} color={`${tint}b3`}>
            REFRESH
         </Label>
         <Label at={[221, 45]} color={`${tint}cc`}>
            SESSION
         </Label>
      </Shell>
   );
}
