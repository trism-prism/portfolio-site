import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import {
   Bar,
   Label,
   Packet,
   Panel,
   Pip,
   Shell,
   Trace,
   Wire,
} from "../kit/primitives";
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
   lit,
   loopProps,
   ride,
   route,
   sCurve,
} from "../kit/sceneTokens";
import type { Pt, Stop, TintProps } from "../kit/sceneTokens";

/*
 * Internship Scout Agent, copied from upstream's mcp/BedrockVariant (round
 * 72): "a weekly agent that pulls new internship postings from a public
 * feed, scores each one against your resume using Claude with tool calling,
 * explains every match, and emails a digest of the best ones" (README).
 *   1. New postings go to the model, which reads them beside the resume.
 *   2. For one posting it asks for the full description
 *      (get_posting_details): a page drops in beside it.
 *   3. Each posting's score fills from 0 to 100 (record_match).
 *   4. The ones at 70 or more ride on into the digest, ranked, and it is
 *      sent (green). The low one stays out.
 * One 6 s loop, 12 animated nodes.
 */

const beat = clock(6);
const HOLD = 0.9;
const GONE = 0.94;

const POSTINGS = [26, 60, 40, 52] as const;
const FEED_OUT: Pt = [66, 86];
const HUB_IN: Pt = [73, 86];
const HUB_OUT: Pt = [87, 86];
const HUB: Pt = [80, 86];
const RESUME = [70, 34, 20, 26] as const;
const LANE_X = 124;
const LANE_W = 92;
const LANE_H = 34;
const LANE_RIGHT = LANE_X + LANE_W;
const TRACK_X = 131;
const TRACK_W = 78;
const DIGEST_IN: Pt = [250, 86];
/* the digest takes scores at 70 or more (MIN_SCORE) */
const CUTOFF_X = TRACK_X + TRACK_W * 0.7;

interface Lane {
   top: number;
   /* the score, as a share of the track */
   score: number;
   /* when its score has been recorded */
   done: number;
}

const LANES: Lane[] = [
   { top: 17, score: 0.86, done: 0.44 },
   { top: 69, score: 0.74, done: 0.52 },
   { top: 121, score: 0.41, done: 0.6 },
];
const MATCHES = LANES.filter((l) => l.score >= 0.7);
const center = (lane: Lane): number => lane.top + LANE_H / 2;
/* the posting whose description the model asks for */
const DETAILED = LANES[1];

const TO_HUB = line(FEED_OUT, HUB_IN);
const THROUGH_HUB = line(HUB_IN, HUB_OUT);
const fanOut = (lane: Lane) => sCurve(HUB_OUT, [LANE_X, center(lane)]);
const fanIn = (lane: Lane) => sCurve([LANE_RIGHT, center(lane)], DIGEST_IN);

/* the postings leave together and split at the model */
const requestKeys = (lane: Lane) => {
   const r = route(TO_HUB, THROUGH_HUB, fanOut(lane));
   const stops: Stop[] = [
      [0.06, 0],
      [0.13, r.ends[0]],
      [0.16, r.ends[1]],
      [0.26, 1],
   ];
   return beat(ride(r, stops));
};

/* the score fills from the lane's left to its value, and holds */
const scoreKeys = ({ score, done }: Lane) =>
   beat({
      times: [0, 0.28, done, HOLD, GONE, 1],
      scaleX: [0, 0, score, score, score, 0],
      opacity: [0, 1, 1, 1, 0, 0],
      ease: "linear",
   });

/* a match lights its way to the digest */
const answerKeys = ({ done }: Lane) =>
   beat(
      lit(
         [
            [done, 0],
            [done + 0.06, 1],
         ],
         HOLD,
      ),
   );

/* the description, fetched for one posting */
const DESCRIPTION = beat({
   times: [0, 0.3, 0.34, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   y: [-4, -4, 0, 0, 0, -4],
});
/* the low score dims once it's recorded: it stays out of the digest */
const PASSED_OVER = beat({
   times: [0, LANES[2].done, LANES[2].done + 0.04, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
});
const RANKED = beat({
   times: [0, 0.66, 0.72, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   y: [4, 4, 0, 0, 0, 4],
});
const SENT = beat({
   times: [0, 0.74, 0.78, HOLD, GONE, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   scale: [0.4, 0.4, 1, 1, 1, 0.4],
});

/* two ranked matches in the email, a heading and two lines each */
const DIGEST_TOPS = [52, 92];
const Matches = ({ heading, body }: { heading: string; body: string }) => (
   <>
      {DIGEST_TOPS.map((top) => (
         <g key={top}>
            <Bar box={[256, top, 18, 4]} fill={heading} />
            <Bar box={[256, top + 9, 32, 3]} fill={body} />
            <Bar box={[256, top + 15, 24, 3]} fill={body} />
         </g>
      ))}
   </>
);

const LaneRow = ({ tint, lane }: TintProps & { lane: Lane }) => (
   <>
      <Panel box={[LANE_X, lane.top, LANE_W, LANE_H]} rx={7} />
      {/* the posting: its title and company */}
      <Bar box={[TRACK_X, lane.top + 8, 36, 4]} fill={W40} />
      <Bar box={[TRACK_X + 40, lane.top + 8.5, 20, 3]} fill={W10} />
      <Bar box={[TRACK_X, lane.top + 23, TRACK_W, 3]} fill={W10} />
      <motion.rect
         x={TRACK_X}
         y={lane.top + 23}
         width={TRACK_W}
         height={3}
         rx={1.5}
         fill={`${tint}cc`}
         style={{ originX: 0 }}
         {...loopProps(scoreKeys(lane))}
      />
      {/* the digest's cut-off on every track */}
      <Wire
         d={`M${CUTOFF_X},${lane.top + 20} V${lane.top + 29}`}
         stroke={W40}
      />
      <Wire d={curveD(fanOut(lane))} />
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      {/* the new postings from the feed */}
      <Panel box={POSTINGS} />
      {[70, 80, 90, 100].map((y) => (
         <g key={y}>
            <circle cx={32} cy={y} r={1.5} fill={`${tint}99`} />
            <Bar box={[36, y - 1.5, 24, 3]} fill={W16} />
         </g>
      ))}
      <Wire d={`M${FEED_OUT} H${HUB_OUT[0]}`} />
      {/* the resume every posting is read beside */}
      <Wire
         d={`M${HUB[0]},${RESUME[1] + RESUME[3]} V${HUB[1] - 7}`}
         stroke={W16}
      />
      <Panel box={RESUME} rx={3} fill={INK} stroke={`${tint}80`} />
      <Bar box={[74, 40, 12, 3]} fill={`${tint}99`} />
      <Bar box={[74, 46, 10, 2]} fill={W16} />
      <Bar box={[74, 51, 12, 2]} fill={W16} />
      <circle
         cx={HUB[0]}
         cy={HUB[1]}
         r={7}
         fill={INK}
         stroke={`${tint}80`}
         vectorEffect={NON_SCALING}
      />
      <circle cx={HUB[0]} cy={HUB[1]} r={2.2} fill={tint} />
      {LANES.map((lane) => (
         <LaneRow key={lane.top} tint={tint} lane={lane} />
      ))}
      <motion.g {...loopProps(DESCRIPTION)}>
         <rect
            x={TRACK_X + 64}
            y={DETAILED.top + 4}
            width={10}
            height={12}
            rx={1.5}
            fill={INK}
            stroke={`${tint}b3`}
            vectorEffect={NON_SCALING}
         />
         <Bar
            box={[TRACK_X + 66, DETAILED.top + 8, 6, 1.5]}
            fill={`${tint}b3`}
         />
         <Bar box={[TRACK_X + 66, DETAILED.top + 11, 5, 1.5]} fill={W25} />
      </motion.g>
      <motion.g {...loopProps(PASSED_OVER)}>
         <Panel
            box={[LANE_X, LANES[2].top, LANE_W, LANE_H]}
            rx={7}
            fill={INK}
            stroke="none"
         />
         <Bar
            box={[TRACK_X, LANES[2].top + 23, TRACK_W * 0.41, 3]}
            fill={W16}
         />
      </motion.g>
      {MATCHES.map((lane) => (
         <g key={lane.top}>
            <Wire d={curveD(fanIn(lane))} />
            <Trace
               d={curveD(fanIn(lane))}
               color={`${tint}80`}
               width={1.5}
               loop={answerKeys(lane)}
            />
         </g>
      ))}
      <Wire d={curveD(fanIn(LANES[2]))} stroke={W06} />
      {/* the digest email: its flap, then the ranked matches */}
      <Panel box={[250, 34, 44, 104]} />
      <Wire d="M256,40 L262,44 L268,40" stroke={W25} />
      <Matches heading={W06} body={W06} />
      <motion.g {...loopProps(RANKED)}>
         <Matches heading={`${tint}99`} body={W16} />
      </motion.g>
   </>
);

const REQUESTS = LANES.map(requestKeys);

const RankedDigestScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="54% 43%"
      texture={RAILS}
      stage={<Stage tint={tint} />}
   >
      {LANES.map((lane, i) => (
         <Packet key={lane.top} color={tint} loop={REQUESTS[i]} />
      ))}
      <Pip at={[287, 43]} color={GREEN} loop={SENT} />
      <Label at={[26, 52]} color={W55}>
         POSTINGS
      </Label>
      <Label at={[HUB[0], 26]} color={`${tint}cc`} centered>
         RESUME
      </Label>
      <Label at={[LANE_X, 162]} color={W40}>
         SCORE
      </Label>
      <Label at={[250, 26]} color={W55}>
         DIGEST
      </Label>
   </Shell>
);

export default RankedDigestScene;
