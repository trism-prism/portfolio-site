import { motion } from "motion/react";
import { AMBER, GREEN } from "@/constants/theme";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W10,
   W16,
   W25,
   W40,
   W55,
   W70,
   clock,
   layer,
   loopProps,
   pctX,
   pctY,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Lucid Blocks co-op mod, copied from upstream's WorkflowScene (round 68):
 * the five-message ownership handoff in coop_manager.gd. The guest asks for
 * the lease (request_runtime_lease); the host prepares (lease_prepare) and
 * the guest, "without locking anything", acknowledges; the host sends
 * lease_switch with the chunk diffs; lease_switched and lease_activated
 * close it. ChunkAuthority.install_lease rejects a stale epoch.
 *   The guest keeps mining through all of it: no action lock.
 *   The lease chip leaves the host's row and fills the guest's slot.
 *   The contrast: an old-epoch message is stopped on its way, in amber.
 * One 6 s loop, 9 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

/* the guest's game: a header with its lease slot, and its world below, where
   the player keeps mining (round 69: one panel, so the world reads as the
   guest's) */
const CARD: Box = [26, 34, 86, 124];
const HEADER_Y = 54;
const HOST: Box = [190, 18, 104, 150];
const PORT: Pt = [190, 86];
const CALL_FROM: Pt = [CARD[0] + CARD[2], CARD[1] + 10];
const ROW_TOP = 50;
const ROW_STEP = 16;
const ROW_FILL_X = 194;
const ROW_FILL_W = 96;
const rowY = (i: number) => ROW_TOP + i * ROW_STEP;

/* the host's chunk rows: [bar width]; LEASE_ROW is the area the guest walked into */
const ROWS = [52, 40, 0, 58, 46, 34, 50];
const LEASE_ROW = 2;
const CHIP_W = 24;
const CHIP_H = 8;
const HOST_CHIP: Pt = [262, rowY(LEASE_ROW) - 1];
const GUEST_CHIP: Pt = [80, CARD[1] + 6];

/* the guest's world: a grass row over a dirt row; the player stands on the
   grass and mines the block under it, in turn, [column, row] */
const BLOCK = 14;
const BLOCK_GAP = 4;
const BLOCKS_X = 33;
const BLOCKS_Y = 104;
const blockAt = (c: number, r: number): Pt => [
   BLOCKS_X + c * (BLOCK + BLOCK_GAP),
   BLOCKS_Y + r * (BLOCK + BLOCK_GAP),
];
const MINED: [number, number][] = [
   [0, 0],
   [1, 0],
   [2, 0],
   [3, 0],
   [1, 0],
];

/* ---------- timeline ---------- */

/* 0 at the guest, 1 at the host's port */
const LINK = route(sCurve(CALL_FROM, PORT));

/* request, prepare, ack, switch, switched, activated: a leg each */
const LEGS: [number, number, number, number][] = [
   [0.05, 0, 0.13, 1],
   [0.17, 1, 0.25, 0],
   [0.29, 0, 0.37, 1],
   [0.41, 1, 0.51, 0],
   [0.56, 0, 0.64, 1],
   [0.68, 1, 0.76, 0],
];
const MESSAGES = beat(
   ride(
      LINK,
      LEGS.flatMap(([t0, s0, t1, s1]): Stop[] => [
         [t0, s0],
         [t1, s1],
      ]),
   ),
);
const SWITCH_LEG = LEGS[3];
const SWITCH_RIDE = beat(
   ride(LINK, [
      [SWITCH_LEG[0], SWITCH_LEG[1]],
      [SWITCH_LEG[2], SWITCH_LEG[3]],
   ]),
);
const INSTALLED = SWITCH_LEG[2];

/* the host stages the lease from the prepare to the switch */
const STAGING = beat({
   times: [0, 0.25, 0.28, INSTALLED, INSTALLED + 0.04, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
/* the lease leaves the host's row ... */
const HOST_LEASE = beat({
   times: [0, INSTALLED, INSTALLED + 0.03, HOLD, GONE, 1],
   opacity: [1, 1, 0.15, 0.15, 1, 1],
});
/* ... and fills the guest's slot */
const GUEST_LEASE = beat({
   times: [0, INSTALLED, INSTALLED + 0.02, INSTALLED + 0.04, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1.3, 1, 1, 1, 0.4],
});
const ACTIVATED = beat({
   times: [0, 0.77, 0.8, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 1, 0.4],
});

/* the late message from the old epoch, stopped partway */
const STALE_AT = 0.45;
const STALE = beat(
   ride(LINK, [
      [0.8, 1],
      [0.86, STALE_AT],
   ]),
);
const REJECTED = beat({
   times: [0, 0.865, 0.885, 0.93, 1],
   opacity: [0, 0, 1, 0, 0],
   scale: [1, 1, 1.6, 1, 1],
});

/* the guest mines a block every 0.18 of the loop, handoff or not */
const MINE_TIMES = [0.06, 0.24, 0.42, 0.6, 0.78];
const [MX0, MY0] = blockAt(...MINED[0]);
const MINING: Keys = {
   times: [
      0,
      ...MINE_TIMES.flatMap((t) => [t, t + 0.03, t + 0.12, t + 0.15]),
      1,
   ],
   opacity: [0, ...MINE_TIMES.flatMap(() => [0, 1, 1, 0]), 0],
   x: [
      0,
      ...MINED.flatMap(([c, r]) => {
         const dx = blockAt(c, r)[0] - MX0;
         return [dx, dx, dx, dx];
      }),
      0,
   ],
   y: [
      0,
      ...MINED.flatMap(([c, r]) => {
         const dy = blockAt(c, r)[1] - MY0;
         return [dy, dy, dy, dy];
      }),
      0,
   ],
};
const MINE = beat(MINING);

/* the player walks to each block just before it mines it, and is back at
   the first by the loop's seam: always on screen, never stopped */
const dxOf = ([c, r]: [number, number]) => blockAt(c, r)[0] - MX0;
const PLAYER = beat({
   times: [0, ...MINE_TIMES.slice(1).flatMap((t) => [t - 0.05, t]), 0.95, 1],
   x: [
      0,
      ...MINED.slice(1).flatMap((m, i) => [dxOf(MINED[i]), dxOf(m)]),
      dxOf(MINED[MINED.length - 1]),
      0,
   ],
});

/* ---------- parts ---------- */

const Guest = ({ tint }: TintProps) => (
   <>
      <Panel box={CARD} rx={6} />
      <circle cx={33} cy={CARD[1] + 8} r={2} fill={W25} />
      {/* the lease's place on the guest: dashed until the switch fills it */}
      <rect
         x={GUEST_CHIP[0]}
         y={GUEST_CHIP[1]}
         width={CHIP_W}
         height={CHIP_H}
         rx={2}
         fill="none"
         stroke={W16}
         strokeDasharray="2 2"
         vectorEffect={NON_SCALING}
      />
      <Wire d={`M${CARD[0]},${HEADER_Y} H${CARD[0] + CARD[2]}`} />
      {[0, 1, 2, 3].flatMap((c) =>
         [0, 1].map((r) => {
            const [x, y] = blockAt(c, r);
            return (
               <g key={`${c}-${r}`}>
                  <rect
                     x={x}
                     y={y}
                     width={BLOCK}
                     height={BLOCK}
                     rx={2}
                     fill={r === 1 ? W10 : W16}
                  />
                  {/* grass on the top row */}
                  {r === 0 && <Bar box={[x, y, BLOCK, 3]} fill={`${tint}cc`} />}
               </g>
            );
         }),
      )}
      <motion.g {...loopProps(MINE)}>
         <rect
            x={MX0 - 1.5}
            y={MY0 - 1.5}
            width={BLOCK + 3}
            height={BLOCK + 3}
            rx={3}
            fill={`${tint}33`}
            stroke={tint}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
      {/* the player, standing on the grass over the block it mines */}
      <motion.g {...loopProps(PLAYER)}>
         <circle cx={MX0 + BLOCK / 2} cy={MY0 - 12} r={3} fill={W70} />
         <rect
            x={MX0 + BLOCK / 2 - 2.5}
            y={MY0 - 8}
            width={5}
            height={8}
            rx={1.5}
            fill={W70}
         />
      </motion.g>
   </>
);

const Host = ({ tint }: TintProps) => (
   <>
      <Panel box={HOST} rx={8} />
      <rect x={198} y={26} width={8} height={8} rx={2} fill={`${tint}55`} />
      <Wire d="M190,40 H294" />
      <motion.g {...loopProps(STAGING)}>
         <rect
            x={ROW_FILL_X}
            y={rowY(LEASE_ROW) - 3.5}
            width={ROW_FILL_W}
            height={13}
            rx={3}
            fill={`${tint}24`}
         />
      </motion.g>
      {ROWS.map((w, i) => {
         const y = rowY(i);
         return (
            <g key={y}>
               <Panel box={[198, y, 6, 6]} rx={1.5} stroke={W25} />
               {w > 0 && <Bar box={[210, y + 1, w, 4]} fill={W10} />}
            </g>
         );
      })}
      <motion.g {...loopProps(HOST_LEASE)}>
         <rect
            x={HOST_CHIP[0]}
            y={HOST_CHIP[1]}
            width={CHIP_W}
            height={CHIP_H}
            rx={2}
            fill={`${tint}cc`}
         />
      </motion.g>
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Wire d={LINK.d} stroke={`${tint}40`} />
      <Guest tint={tint} />
      <Host tint={tint} />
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

/* the guest's lease, filled in its slot by the switch */
const guestChip = {
   position: "absolute",
   left: pctX(GUEST_CHIP[0]),
   top: pctY(GUEST_CHIP[1]),
   width: pctX(CHIP_W),
   height: pctY(CHIP_H),
   borderRadius: 2,
} as const;

const LeaseHandoffScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="76% 50%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      <motion.span
         style={{ ...guestChip, background: `${tint}cc` }}
         {...loopProps(GUEST_LEASE)}
      />
      <Packet color={tint} loop={MESSAGES} />
      <Packet color={tint} size={4} loop={STALE} />
      <Pip at={LINK.at(STALE_AT)} size={6} color={AMBER} loop={REJECTED} />
      <Pip
         at={[GUEST_CHIP[0] + CHIP_W + 5, GUEST_CHIP[1] + CHIP_H / 2]}
         color={GREEN}
         loop={ACTIVATED}
      />
      <motion.div style={layer} {...loopProps(SWITCH_RIDE)}>
         <Label at={[0, -13]} color={`${tint}cc`} centered>
            SWITCH
         </Label>
      </motion.div>
      <Label at={[40, CARD[1] + 8]} color={W55}>
         GUEST
      </Label>
      <Label at={[212, 30]} color={`${tint}cc`}>
         HOST
      </Label>
      <Label at={[210, rowY(LEASE_ROW) + 3]} color={W40}>
         LEASE
      </Label>
   </Shell>
);

export default LeaseHandoffScene;
