import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Bar, Label, Packet, Panel, Pip, Shell, Wire } from "../kit/primitives";
import {
   DOTS,
   INK,
   NON_SCALING,
   W03,
   W06,
   W10,
   W16,
   W25,
   W40,
   W55,
   W70,
   clock,
   line,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Box, Loop, Pt, Stop } from "../kit/sceneTokens";

/*
 * portfolio-site, copied from upstream's PortfolioScene (round 75): the
 * column on the left, the page on the right that scrolls under a fixed
 * frame. This site, as its code runs:
 *   1. The paint worker (components/world/paint.worker.ts) paints the
 *      world's layers off the main thread, one job at a time (paintJobs.ts):
 *      the far city, the towers' crowns, the hall storeys. Each is encoded to
 *      a PNG and handed back, and lands behind the page.
 *   2. The page scrolls. Each layer moves at its own rate (World.tsx, RATE):
 *      the far city at 0.08 of the page, the towers at 0.3.
 *   3. The page scrolls past Experience and Education without stopping, so
 *      Facet stays on the hero's T and scrolls away with it (mascot/travel.ts:
 *      scrolling past a host does nothing). Once it settles on Projects,
 *      Facet teleports onto Projects' ledge, by the anvil.
 * One 6 s loop, 12 animated nodes.
 */

const beat = clock(6);

/* the paint worker's jobs: far city, tower crowns, hall storey, strips */
const JOB_X = 26;
const JOB_W = 54;
const JOB_H = 22;
const JOB_Y = [34, 64, 94, 124];
const JOB_STEP = JOB_Y[1] - JOB_Y[0];
const ENCODE: Pt = [100, 92];

/* the page */
const PAGE: Box = [120, 16, 174, 154];
const VIEW_TOP = 30;
const VIEW_H = PAGE[1] + PAGE[3] - VIEW_TOP;
const CX = PAGE[0] + PAGE[2] / 2;
const TO_PROJECTS = 290;
/* World.tsx RATE: how far each layer moves for the page's scroll */
const FAR_RATE = 0.08;
const HALLS_RATE = 0.3;

/* each section's heading, down the page */
const HERO_T = 50;
const EXPERIENCE = 168;
const EDUCATION = 248;
const PROJECTS = 334;
const LEDGE = 14;
const HOST_X = CX + 58;

const jobEdge = (y: number): Pt => [JOB_X + JOB_W, y + JOB_H / 2];

/* three jobs in turn, each from its row through the encode to the page */
const JOBS = [0, 1, 2];
const TRIP = 0.12;
const tripStart = (i: number) => 0.03 + i * TRIP;
const holdAt = (i: number) => tripStart(i) + 0.05;
const paintRoute = (i: number) =>
   route(
      sCurve(jobEdge(JOB_Y[i]), ENCODE),
      line(ENCODE, [PAGE[0] + 4, ENCODE[1]]),
   );
const PAINTS = JOBS.map((i) => {
   const r = paintRoute(i);
   const s = tripStart(i);
   const at = r.ends[0];
   const stops: Stop[] = [
      [s, 0],
      [holdAt(i), at],
      [holdAt(i) + 0.025, at],
      [s + 0.115, 1],
   ];
   return beat(ride(r, stops));
});
/* a layer lands as its PNG arrives */
const landsAt = (i: number) => tripStart(i) + 0.105;
const LAND = 0.05;

/* ---------------- timeline ---------------- */

/* the job being painted: the highlight slides down the rows, each move
   starting once the last job has left the encode */
const [S0, S1, S2] = JOBS.map(tripStart);
const SLIDE = 0.03;
const JOB_LIT = beat({
   times: [0, S0 - 0.02, S0, S1 - SLIDE, S1, S2 - SLIDE, S2, 0.41, 0.44, 1],
   opacity: [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
   y: [
      0,
      0,
      0,
      0,
      JOB_STEP,
      JOB_STEP,
      JOB_STEP * 2,
      JOB_STEP * 2,
      JOB_STEP * 2,
      0,
   ],
});
/* the encode answers each hold: a pop with an overshoot, then it fades */
const ENCODED = beat({
   times: [
      0,
      ...JOBS.flatMap((i) => {
         const h = holdAt(i);
         return [h, h + 0.012, h + 0.025, h + 0.045];
      }),
      1,
   ],
   opacity: [0, ...JOBS.flatMap(() => [0, 1, 1, 0]), 0],
   scale: [0.5, ...JOBS.flatMap(() => [0.5, 1.25, 1, 0.8]), 0.5],
});

const SCROLL_FROM = 0.43;
const SCROLL_TO = 0.61;
const HOME_FROM = 0.87;
const SCROLLED = beat({
   times: [0, SCROLL_FROM, SCROLL_TO, HOME_FROM, 0.95, 1],
   y: [0, 0, -TO_PROJECTS, -TO_PROJECTS, 0, 0],
});

/* a layer: lands, moves at its rate while the page scrolls, fades in the
   clear; `hideAt` hides it once it has scrolled out of the viewport */
const layer = (land: number, rate: number, hideAt?: number) => {
   const off = -TO_PROJECTS * rate;
   const out = hideAt ?? HOME_FROM;
   return beat({
      times: [0, land, land + LAND, SCROLL_FROM, SCROLL_TO, out, out + 0.04, 1],
      opacity: [0, 0, 1, 1, 1, 1, 0, 0],
      y: [6, 6, 0, 0, off, off, off, 6],
   });
};
const FAR = layer(landsAt(0), FAR_RATE);
const CROWNS = layer(landsAt(1), HALLS_RATE, 0.62);
const SHAFTS = layer(landsAt(2), HALLS_RATE);

/* the teleport: Facet pops onto Projects' ledge as a ring ripples out */
const ARRIVE = 0.645;
const FACET = beat({
   times: [0, ARRIVE, ARRIVE + 0.035, ARRIVE + 0.06, 0.82, 0.86, 1],
   opacity: [0, 0, 1, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1.15, 1, 1, 0.4, 0.4],
});
const RING = beat({
   times: [0, ARRIVE, ARRIVE + 0.01, ARRIVE + 0.1, 1],
   opacity: [0, 0, 1, 0, 0],
   scale: [0.85, 0.85, 0.85, 1.6, 0.85],
});
/* the sections above Projects, hidden while they're scrolled out of the
   viewport (unseen either way, but the clip doesn't count for the extent,
   K-5) */
const ABOVE = beat({
   times: [0, 0.62, 0.63, 0.865, HOME_FROM, 1],
   opacity: [1, 1, 0, 0, 1, 1],
});

const Reveal = ({
   loop,
   children,
}: Readonly<{ loop: Loop; children: ReactNode }>) => (
   <motion.g {...loopProps(loop)}>{children}</motion.g>
);

/* ---------------- the paint worker ---------------- */

/* each job's own mark: the far city's roofs, the crowns, a storey, a strip */
const JobGlyph = ({
   i,
   x,
   y,
}: Readonly<{ i: number; x: number; y: number }>) => {
   const b = y + 16;
   if (i === 0)
      return (
         <Wire
            d={`M${x},${b} V${b - 4} h3 l1.5,-3 l1.5,3 v2 h3 v-7 h3 v5 h3 V${b}`}
            stroke={W40}
         />
      );
   if (i === 1)
      return (
         <Wire
            d={`M${x + 1},${b} V${b - 5} l2.5,-5 l2.5,5 V${b} M${x + 8},${b} V${b - 5} l2.5,-5 l2.5,5 V${b}`}
            stroke={W40}
         />
      );
   if (i === 2)
      return (
         <>
            <Panel box={[x + 2, b - 11, 10, 11]} rx={1} stroke={W40} />
            <Wire
               d={`M${x + 2},${b - 6} H${x + 12} M${x + 5.5},${b - 1} V${b - 3.5} a1.5,1.5 0 0 1 3,0 V${b - 1}`}
               stroke={W25}
            />
         </>
      );
   return (
      <Wire
         d={`M${x},${b} H${x + 14} M${x},${b - 4} H${x + 14} M${x + 3},${b - 8} H${x + 11}`}
         stroke={W40}
      />
   );
};

const Job = ({ i, y }: Readonly<{ i: number; y: number }>) => (
   <>
      <Panel box={[JOB_X, y, JOB_W, JOB_H]} rx={5} />
      <JobGlyph i={i} x={JOB_X + 6} y={y} />
      <Bar box={[JOB_X + 25, y + 7, 22, 3]} fill={W40} />
      <Bar box={[JOB_X + 25, y + 13, 16, 2]} fill={W16} />
   </>
);

const Worker = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      {JOB_Y.map((y) => (
         <Wire key={y} d={route(sCurve(jobEdge(y), ENCODE)).d} />
      ))}
      <Wire d={`M${ENCODE[0]},${ENCODE[1]} H${PAGE[0]}`} />
      {JOB_Y.map((y, i) => (
         <Job key={y} i={i} y={y} />
      ))}
      <Reveal loop={JOB_LIT}>
         <Panel
            box={[JOB_X, JOB_Y[0], JOB_W, JOB_H]}
            rx={5}
            fill={`${tint}14`}
            stroke={`${tint}99`}
         />
      </Reveal>
      <circle
         cx={ENCODE[0]}
         cy={ENCODE[1]}
         r={5}
         fill={INK}
         stroke={W25}
         vectorEffect={NON_SCALING}
      />
   </>
);

/* ---------------- the world behind the page ---------------- */

/* the far city, in two bands: distant roofs with a spire, and the nearer
   houses with gables, a dome and chimneys. It sits low, so it's below the
   cards once the page is at Projects. */
const FAR_BACK = `M120,192 V162 h8 v-4 h10 v6 h6 v-10 h4 l2,-8 l2,8 h4 v12 h12 v-6 h10 v-8 h6 v14 h14 v-10 h8 v6 h10 v-12 h3 l3,-6 l3,6 h3 v14 h12 v-8 h10 v10 h14 v-6 h30 V192 Z`;
const FAR_FRONT = `M120,192 V172 h6 l6,-6 l6,6 h4 v-10 h10 v10 h8 v-4 a7,7 0 0 1 14,0 v4 h6 v-14 h3 v-4 h3 v4 h3 v14 h10 l7,-7 l7,7 h6 v-8 h12 v8 h8 v-12 h4 v-3 h3 v3 h3 v12 h10 l6,-6 l6,6 h6 v-5 h17 V192 Z`;
const FAR_WINDOWS: Pt[] = [
   [146, 176],
   [166, 179],
   [193, 174],
   [204, 178],
   [234, 182],
   [253, 177],
   [283, 182],
];
const FAR_LIT = [166, 253];

const FarCity = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      <path d={FAR_BACK} fill={W03} stroke={W10} vectorEffect={NON_SCALING} />
      <path d={FAR_FRONT} fill={W06} stroke={W16} vectorEffect={NON_SCALING} />
      {FAR_WINDOWS.map(([x, y]) =>
         FAR_LIT.includes(x) ? (
            <g key={x}>
               <rect
                  x={x - 1.5}
                  y={y - 1.5}
                  width={5}
                  height={6}
                  rx={1.5}
                  fill={`${tint}1a`}
               />
               <Bar box={[x, y, 2, 3]} fill={`${tint}99`} />
            </g>
         ) : (
            <Bar key={x} box={[x, y, 2, 3]} fill={W10} />
         ),
      )}
   </>
);

const TOWER_X = [124, 280];
const TOWER_W = 10;
const SPIRE_TOP = 34;
const PARAPET = 52;
const TOWER_FOOT = 258;
/* where the crowns end: above it, the towers are out of view at Projects */
const CROWN_FOOT = 104;
const STOREYS = [110, 150, 190, 230];
/* the storey whose window is lit, one per tower */
const LIT = [110, 190];

/* an arched window, lit with a soft glow or dark */
const ArchWindow = ({
   x,
   y,
   lit,
   tint,
}: Readonly<{ x: number; y: number; lit: boolean; tint: string }>) => (
   <>
      {lit && (
         <rect
            x={x + 1}
            y={y - 1}
            width={TOWER_W - 2}
            height={12}
            rx={2}
            fill={`${tint}1a`}
         />
      )}
      <path
         d={`M${x + 3.5},${y + 9} V${y + 2} a1.5,1.5 0 0 1 3,0 V${y + 9} Z`}
         fill={lit ? `${tint}99` : W10}
      />
   </>
);

/* a tower's crown: finial, spire, crenellated parapet, an oculus */
const Crown = ({ x }: Readonly<{ x: number }>) => {
   const m = x + TOWER_W / 2;
   return (
      <>
         <Wire d={`M${m},${SPIRE_TOP - 4} V${SPIRE_TOP}`} stroke={W40} />
         <circle cx={m} cy={SPIRE_TOP - 5} r={1} fill={W40} />
         <path
            d={`M${x + 1},${PARAPET - 3} L${m},${SPIRE_TOP} L${x + TOWER_W - 1},${PARAPET - 3} Z`}
            fill={W06}
            stroke={W25}
            vectorEffect={NON_SCALING}
         />
         {[0, 1, 2].map((k) => (
            <Bar
               key={k}
               box={[x - 1 + k * 4.75, PARAPET - 3, 2.5, 3]}
               fill={W25}
            />
         ))}
         <rect
            x={x}
            y={PARAPET + 4}
            width={TOWER_W}
            height={CROWN_FOOT - PARAPET - 4}
            fill={W06}
         />
         <path
            d={`M${x - 1},${PARAPET} H${x + TOWER_W + 1} V${PARAPET + 4} H${x - 1} Z`}
            fill={W10}
            stroke={W25}
            vectorEffect={NON_SCALING}
         />
         <path
            d={`M${x},${PARAPET + 4} V${CROWN_FOOT} M${x + TOWER_W},${PARAPET + 4} V${CROWN_FOOT}`}
            fill="none"
            stroke={W25}
            vectorEffect={NON_SCALING}
         />
         <circle
            cx={m}
            cy={PARAPET + 14}
            r={2.2}
            fill="none"
            stroke={W16}
            vectorEffect={NON_SCALING}
         />
         <Wire d={`M${x},${PARAPET + 26} H${x + TOWER_W}`} stroke={W16} />
         <Wire d={`M${x},${PARAPET + 28} H${x + TOWER_W}`} stroke={W10} />
         <ArchWindow x={x} y={PARAPET + 34} lit={false} tint="" />
      </>
   );
};

/* a tower's shaft: storeys with double cornices and arched windows */
const Shaft = ({ x, lit, tint }: Readonly<TowerProps>) => (
   <>
      <path
         d={`M${x},${CROWN_FOOT} V${TOWER_FOOT} H${x + TOWER_W} V${CROWN_FOOT}`}
         fill={W06}
         stroke={W25}
         vectorEffect={NON_SCALING}
      />
      {STOREYS.map((y) => (
         <g key={y}>
            <Wire d={`M${x},${y} H${x + TOWER_W}`} stroke={W16} />
            <Wire d={`M${x},${y + 2} H${x + TOWER_W}`} stroke={W10} />
            <ArchWindow x={x} y={y + 14} lit={y === lit} tint={tint} />
         </g>
      ))}
   </>
);
type TowerProps = { x: number; lit: number; tint: string };

/* ---------------- the page ---------------- */

/* logo tile, nav links, the white Contact pill */
const Nav = () => (
   <>
      <Panel box={[PAGE[0] + 6, 19, 8, 8]} rx={2} stroke={W16} />
      {[0, 1, 2, 3, 4].map((i) => (
         <Bar key={i} box={[198 + i * 11, 22, 8, 2]} fill={W16} />
      ))}
      <rect x={256} y={19} width={32} height={8} rx={4} fill={W70} />
      <Bar box={[262, 22, 20, 2]} fill={INK} />
   </>
);

/* Facet, the Prism Spellblade, feet on `base`: cape, legs, a faceted
   crystal body, hooded head, and the blade held point down */
const Facet = ({ tint, x, base }: Readonly<TintFacet>) => (
   <>
      <path
         d={`M${x - 1},${base - 13} L${x - 5.5},${base - 2.5} L${x - 1},${base - 4} Z`}
         fill={W25}
      />
      <Bar box={[x - 2.25, base - 5, 1.6, 5]} fill={W55} />
      <Bar box={[x + 0.65, base - 5, 1.6, 5]} fill={W55} />
      <path
         d={`M${x},${base - 13.5} l3.6,4.5 l-3.6,5 l-3.6,-5 Z`}
         fill={`${tint}cc`}
      />
      <path d={`M${x},${base - 13.5} l3.6,4.5 h-3.6 Z`} fill={tint} />
      <circle cx={x} cy={base - 16} r={2.4} fill={W70} />
      <path
         d={`M${x - 2.6},${base - 15.6} a2.6,2.6 0 0 1 5.2,0`}
         fill="none"
         stroke={`${tint}99`}
         strokeWidth={1.2}
         vectorEffect={NON_SCALING}
      />
      <Wire d={`M${x + 5},${base - 1} V${base - 14}`} stroke={W70} />
      <Wire d={`M${x + 3.4},${base - 10.5} H${x + 6.6}`} stroke={tint} />
   </>
);
type TintFacet = { tint: string; x: number; base: number };

/* hero: the T with Facet on it, status badge, headline, CTAs, stats */
const STAT_X = [165, 193, 221, 249];
const Hero = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      <Bar box={[CX - 10, HERO_T, 20, 3.5]} fill={`${tint}cc`} />
      <Bar box={[CX - 1.75, HERO_T, 3.5, 13]} fill={`${tint}cc`} />
      <Facet tint={tint} x={CX} base={HERO_T} />
      <Panel box={[CX - 24, 68, 48, 8]} rx={4} />
      <circle cx={CX - 18.5} cy={72} r={1.6} fill={`${tint}cc`} />
      <Bar box={[CX - 14, 71, 32, 2]} fill={W40} />
      <Bar box={[CX - 55, 81, 110, 9]} fill={W70} />
      <Bar box={[CX - 70, 94, 140, 9]} fill={W40} />
      <Panel box={[CX - 35, 109, 32, 10]} rx={3} fill={W06} />
      <Bar box={[CX - 28, 113, 18, 2]} fill={W55} />
      <rect x={CX + 3} y={109} width={32} height={10} rx={3} fill={tint} />
      <Bar box={[CX + 10, 113, 18, 2]} fill={W70} />
      {STAT_X.map((x) => (
         <g key={x}>
            <Bar box={[x - 7, 127, 14, 5]} fill={`${tint}b3`} />
            <Bar box={[x - 10, 135, 20, 2]} fill={W16} />
         </g>
      ))}
   </>
);

/* a numbered heading on its stone ledge */
const Heading = ({ tint, top }: Readonly<{ tint: string; top: number }>) => (
   <>
      <Bar box={[CX - 70, top, 10, 2.5]} fill={`${tint}b3`} />
      <Bar box={[CX - 70, top + 5, 64, 6]} fill={W55} />
      <rect
         x={CX - 72}
         y={top + LEDGE}
         width={144}
         height={3}
         rx={1}
         fill={W10}
      />
      <Wire d={`M${CX - 72},${top + LEDGE} H${CX + 72}`} stroke={W25} />
   </>
);

const Rows = ({ top, count }: Readonly<{ top: number; count: number }>) => (
   <>
      {Array.from({ length: count }, (_, i) => top + 22 + i * 16).map((y) => (
         <g key={y}>
            <Panel box={[CX - 70, y, 140, 12]} rx={3} />
            <circle cx={CX - 63} cy={y + 6} r={1.6} fill={W25} />
            <Bar box={[CX - 57, y + 4, 44, 2.5]} fill={W40} />
            <Bar box={[CX + 30, y + 5, 32, 2]} fill={W16} />
         </g>
      ))}
   </>
);

const CARD_X = [137, 184, 231];
const CARD_W = 44;
const CARD_Y = PROJECTS + 24;
const COVER_H = 26;

/* each card's cover, at rest: a link between two nodes, a panel, a ring */
const CardCover = ({ tint, x, i }: Readonly<CardProps>) => {
   const mid = CARD_Y + 1 + COVER_H / 2;
   if (i === 0)
      return (
         <>
            <Wire d={`M${x + 10},${mid} H${x + 34}`} stroke={`${tint}55`} />
            {[x + 10, x + 34].map((cx) => (
               <circle
                  key={cx}
                  cx={cx}
                  cy={mid}
                  r={3}
                  fill={INK}
                  stroke={`${tint}99`}
                  vectorEffect={NON_SCALING}
               />
            ))}
         </>
      );
   if (i === 1)
      return (
         <>
            <Panel box={[x + 8, CARD_Y + 6, 28, 16]} rx={2} stroke={W16} />
            <Bar box={[x + 12, CARD_Y + 10, 14, 2.5]} fill={W40} />
            <Bar box={[x + 12, CARD_Y + 15, 20, 2]} fill={W16} />
         </>
      );
   return (
      <>
         <circle
            cx={x + CARD_W / 2}
            cy={mid}
            r={6}
            fill="none"
            stroke={`${tint}55`}
            vectorEffect={NON_SCALING}
         />
         <circle cx={x + CARD_W / 2} cy={mid} r={2.2} fill={`${tint}cc`} />
      </>
   );
};
type CardProps = { tint: string; x: number; i: number };

/* project cards: cover, title, description, tech chips */
const Cards = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      {CARD_X.map((x, i) => (
         <g key={x}>
            <Panel box={[x, CARD_Y, CARD_W, 56]} rx={5} />
            <rect
               x={x + 1}
               y={CARD_Y + 1}
               width={CARD_W - 2}
               height={COVER_H}
               rx={4}
               fill={`${tint}14`}
            />
            <CardCover tint={tint} x={x} i={i} />
            <Bar box={[x + 5, CARD_Y + 32, 26, 3]} fill={W55} />
            <Bar box={[x + 5, CARD_Y + 39, 34, 2]} fill={W16} />
            <Bar box={[x + 5, CARD_Y + 44, 28, 2]} fill={W16} />
            <Bar box={[x + 5, CARD_Y + 49, 12, 3]} fill={`${tint}40`} />
            <Bar box={[x + 19, CARD_Y + 49, 10, 3]} fill={W10} />
         </g>
      ))}
   </>
);

/* Projects' host works at an anvil: face, horn, waist, foot */
const Anvil = ({ x, base }: Readonly<{ x: number; base: number }>) => (
   <path
      d={`M${x - 6},${base - 8} H${x + 4} Q${x + 7},${base - 8} ${x + 9},${base - 6.5} Q${x + 6},${base - 6} ${x + 4},${base - 5} H${x + 2} V${base - 3} H${x + 4} V${base} H${x - 6} V${base - 3} H${x - 4} V${base - 5} H${x - 6} Z`}
      fill={W16}
      stroke={W40}
      vectorEffect={NON_SCALING}
   />
);

/* the teleport onto Projects' ledge: the ring, then Facet */
const Arrival = ({ tint }: Readonly<{ tint: string }>) => {
   const base = PROJECTS + LEDGE;
   return (
      <>
         <motion.circle
            cx={HOST_X}
            cy={base - 8}
            r={9}
            fill="none"
            stroke={`${tint}99`}
            vectorEffect={NON_SCALING}
            {...loopProps(RING)}
         />
         <motion.g {...loopProps(FACET)}>
            <Facet tint={tint} x={HOST_X} base={base} />
         </motion.g>
      </>
   );
};

const Document = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      <Reveal loop={ABOVE}>
         <Hero tint={tint} />
         <Heading tint={tint} top={EXPERIENCE} />
         <Rows top={EXPERIENCE} count={3} />
         <Heading tint={tint} top={EDUCATION} />
         <Rows top={EDUCATION} count={2} />
      </Reveal>
      <Heading tint={tint} top={PROJECTS} />
      <Anvil x={HOST_X - 16} base={PROJECTS + LEDGE} />
      <Cards tint={tint} />
      <Arrival tint={tint} />
   </>
);

const Page = ({ tint }: Readonly<{ tint: string }>) => {
   const [x, , w] = PAGE;
   return (
      <>
         <Panel box={PAGE} rx={8} />
         <Nav />
         {/* the viewport: a nested svg clips the scrolling document */}
         <svg
            aria-hidden="true"
            x={x}
            y={VIEW_TOP}
            width={w}
            height={VIEW_H}
            viewBox={`${x} ${VIEW_TOP} ${w} ${VIEW_H}`}
            preserveAspectRatio="none"
         >
            <Reveal loop={FAR}>
               <FarCity tint={tint} />
            </Reveal>
            <Reveal loop={CROWNS}>
               {TOWER_X.map((tx) => (
                  <Crown key={tx} x={tx} />
               ))}
            </Reveal>
            <Reveal loop={SHAFTS}>
               {TOWER_X.map((tx, t) => (
                  <Shaft key={tx} x={tx} lit={LIT[t]} tint={tint} />
               ))}
            </Reveal>
            <Reveal loop={SCROLLED}>
               <Document tint={tint} />
            </Reveal>
         </svg>
      </>
   );
};

const Stage = ({ tint }: Readonly<{ tint: string }>) => (
   <>
      <Worker tint={tint} />
      <Page tint={tint} />
   </>
);

const SettledHostScene = ({ tint }: Readonly<{ tint: string }>) => (
   <Shell
      tint={tint}
      focus="62% 40%"
      texture={DOTS}
      stage={<Stage tint={tint} />}
   >
      {PAINTS.map((loop, i) => (
         <Packet key={JOB_Y[i]} color={tint} loop={loop} />
      ))}
      <Pip at={ENCODE} color={tint} size={5} loop={ENCODED} />
      <Label at={[JOB_X, 24]} color={W55}>
         WORKER
      </Label>
      <Label at={[ENCODE[0] - 8, ENCODE[1] - 12]} color={W40}>
         PNG
      </Label>
   </Shell>
);

export default SettledHostScene;
