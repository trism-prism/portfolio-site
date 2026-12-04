import { motion } from "motion/react";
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
   W55,
   clock,
   curveD,
   line,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Keys, Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Tripwire, copied from upstream's mcp/BedrockVariant (round 72): its feed
 * panel, hub and result panel stay; its three lanes become the map. The
 * README: "It loads the GDELT feed every 15 minutes, keeps conflict and
 * unrest events that have a usable location, groups them into mission
 * categories, flags unusual spikes by country, and shows everything on a
 * map."
 *   1. A batch of events arrives from GDELT and passes the filter.
 *   2. Each event lands on the map in its country, marked by its category
 *      (a shade of the tint).
 *   3. One country's events pile up well past its usual level: it washes,
 *      SPIKE shows, and it lands in the dashboard's alerts.
 *   4. The contrast: a cooperation event is never kept and stops at the
 *      filter.
 * One 6 s loop, 11 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const FEED: Box = [26, 64, 40, 44];
const FEED_OUT: Pt = [66, 86];
const HUB_IN: Pt = [73, 86];
const HUB_OUT: Pt = [87, 86];
const HUB: Pt = [80, 86];
const MAP: Box = [108, 22, 128, 136];
const ALERTS: Box = [250, 34, 44, 104];

/* the map's countries: [x, y, w, h] */
const COUNTRIES: Box[] = [
   [116, 30, 42, 26],
   [164, 28, 30, 34],
   [200, 34, 28, 40],
   [116, 64, 36, 40],
   [158, 70, 36, 30],
   [200, 82, 28, 26],
   [116, 112, 52, 38],
   [174, 108, 54, 42],
];
const centre = ([x, y, w, h]: Box): Pt => [x + w / 2, y + h / 2];
const SPIKING = COUNTRIES[4];

/* category shades of the tint: protest, armed conflict, threats */
const SHADES = ["cc", "99", "80"] as const;

/* events already on the map at rest: [country, dx, dy, shade] */
const STANDING: [number, number, number, number][] = [
   [0, -10, -3, 0],
   [0, 8, 4, 1],
   [1, -3, 6, 2],
   [2, 2, -10, 1],
   [2, -4, 9, 0],
   [3, -6, -8, 2],
   [3, 7, 10, 0],
   [5, 0, 0, 1],
   [6, -14, 4, 0],
   [6, 10, -6, 2],
   [7, -12, 8, 1],
   [7, 14, -6, 0],
];

/* new events this batch: each lands in its country at `at` */
interface Arrival {
   country: Box;
   at: number;
   shade: number;
}
const ARRIVALS: Arrival[] = [
   { country: COUNTRIES[0], at: 0.18, shade: 1 },
   { country: COUNTRIES[6], at: 0.26, shade: 0 },
   { country: SPIKING, at: 0.36, shade: 0 },
];

/* the spiking country's pile, past its usual level */
const PILE: Pt[] = [
   [-9, -5],
   [0, -6],
   [9, -4],
   [-6, 4],
   [4, 5],
];

const toCountry = (c: Box) => {
   const [cx, cy] = centre(c);
   return route(
      line(FEED_OUT, HUB_IN),
      line(HUB_IN, HUB_OUT),
      sCurve(HUB_OUT, [cx, cy]),
   );
};

const arrivalKeys = ({ country, at }: Arrival) => {
   const r = toCountry(country);
   const stops: Stop[] = [
      [at - 0.13, 0],
      [at - 0.08, r.ends[1]],
      [at, 1],
   ];
   return beat(ride(r, stops));
};

/* the cooperation event: never kept, it stops at the filter */
const DROPPED_ROUTE = route(line(FEED_OUT, [HUB_IN[0] - 1, HUB_IN[1]]));
const DROPPED = beat(
   ride(DROPPED_ROUTE, [
      [0.72, 0],
      [0.78, 1],
      [0.8, 1],
   ]),
);

const held = (on: number, extra: Omit<Keys, "times" | "opacity"> = {}) =>
   beat({
      times: [0, on, on + 0.03, HOLD, GONE, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      ...extra,
   });

/* each new event's dot lands with a small overshoot */
const landed = (at: number) => held(at, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });

/* the pile grows dot by dot, then the country washes */
const PILE_UP = beat({
   times: [0, 0.38, 0.41, 0.44, 0.47, 0.5, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 1, 1, 1, 0, 0],
   scale: [0.6, 0.6, 1, 1, 1, 1, 1, 1, 0.6],
});
const SPIKE_WASH = held(0.52);
const SPIKE_TAG = held(0.54);
const ALERT_IN = held(0.6, { y: [4, 4, 0, 0, 0, 4] });
const ALERT_PIP = held(0.64, { scale: [0.4, 0.4, 1, 1, 1, 0.4] });

const dotAtPt = ([x, y]: Pt, r: number, fill: string, key?: string) => (
   <circle key={key} cx={x} cy={y} r={r} fill={fill} />
);

const Country = ({ box }: { box: Box }) => (
   <rect
      x={box[0]}
      y={box[1]}
      width={box[2]}
      height={box[3]}
      rx={4}
      fill={W06}
      stroke={W16}
      vectorEffect={NON_SCALING}
   />
);

const Stage = ({ tint }: TintProps) => (
   <>
      {/* the GDELT feed: a 15-minute batch of event rows */}
      <Panel box={FEED} />
      <Bar box={[32, 71, 22, 3]} fill={W25} />
      {[82, 90, 98].map((y) => (
         <Bar key={y} box={[32, y, 26, 2.5]} fill={W16} />
      ))}
      <Wire d={`M${FEED_OUT} H${HUB_OUT[0]}`} />
      {/* the filter: conflict and unrest with a location are kept */}
      <circle
         cx={HUB[0]}
         cy={HUB[1]}
         r={7}
         fill={INK}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
      <circle cx={HUB[0]} cy={HUB[1]} r={2.2} fill={tint} />
      <Panel box={MAP} rx={9} fill={W06} />
      {COUNTRIES.map((c) => (
         <Country key={`${c[0]}-${c[1]}`} box={c} />
      ))}
      {ARRIVALS.map(({ country }) => (
         <Wire
            key={`${country[0]}-${country[1]}`}
            d={curveD(sCurve(HUB_OUT, centre(country)))}
            stroke={W10}
         />
      ))}
      {STANDING.map(([i, dx, dy, s]) => {
         const [cx, cy] = centre(COUNTRIES[i]);
         return dotAtPt(
            [cx + dx, cy + dy],
            2,
            `${tint}${SHADES[s]}`,
            `${i}-${dx}-${dy}`,
         );
      })}
      <motion.g {...loopProps(SPIKE_WASH)}>
         <rect
            x={SPIKING[0]}
            y={SPIKING[1]}
            width={SPIKING[2]}
            height={SPIKING[3]}
            rx={4}
            fill={`${tint}26`}
            stroke={`${tint}b3`}
            vectorEffect={NON_SCALING}
         />
      </motion.g>
      {ARRIVALS.map(({ country, at, shade }) => (
         <motion.g key={at} {...loopProps(landed(at))}>
            {dotAtPt(centre(country), 2, `${tint}${SHADES[shade]}`)}
         </motion.g>
      ))}
      <motion.g {...loopProps(PILE_UP)}>
         {PILE.map(([dx, dy]) =>
            dotAtPt(
               [centre(SPIKING)[0] + dx, centre(SPIKING)[1] + dy],
               1.8,
               tint,
               `${dx}-${dy}`,
            ),
         )}
      </motion.g>
      {/* the dashboard's alerts: a header, then one row per flagged country */}
      <Panel box={ALERTS} />
      <Bar box={[256, 42, 22, 3]} fill={W25} />
      <Wire d="M250,52 H294" />
      {[62, 76, 90].map((y) => (
         <Bar key={y} box={[256, y, 28, 3]} fill={W06} />
      ))}
      <motion.g {...loopProps(ALERT_IN)}>
         <Bar box={[256, 62, 28, 3]} fill={`${tint}cc`} />
         <Bar box={[256, 68, 20, 2]} fill={W40} />
      </motion.g>
   </>
);

const ARRIVAL_DOTS = ARRIVALS.map(arrivalKeys);

const SpikeMapScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="54% 43%"
      texture={RAILS}
      stage={<Stage tint={tint} />}
   >
      {ARRIVALS.map(({ at }, i) => (
         <Packet key={at} color={tint} loop={ARRIVAL_DOTS[i]} />
      ))}
      <Packet color={W40} size={4} loop={DROPPED} />
      <Pip at={[288, 63.5]} color={tint} loop={ALERT_PIP} />
      <Label at={[26, 56]} color={W55}>
         GDELT
      </Label>
      <Label at={[MAP[0], MAP[1] + MAP[3] + 8]} color={W40}>
         MAP
      </Label>
      <Label
         at={[centre(SPIKING)[0], SPIKING[1] - 5]}
         color={`${tint}cc`}
         centered
         loop={SPIKE_TAG}
      >
         SPIKE
      </Label>
      <Label at={[250, 26]} color={W55}>
         ALERTS
      </Label>
   </Shell>
);

export default SpikeMapScene;
