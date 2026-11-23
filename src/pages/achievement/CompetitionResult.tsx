import { motion } from "motion/react";
import type { Achievement } from "@/types";
import { getSectionCopy } from "@data/sections";
import { VIEWPORT_MARGIN } from "@utils/animations";
import useMotionPreference from "@hooks/useMotionPreference";
import { DURATION, EASING } from "@/constants/theme";

interface CompetitionResultProps {
   item: Achievement;
   index: number;
}

const MAX_STAGGER_S = 0.2;
const COPY = getSectionCopy("achievements").competitions;

const splitTitle = (title: string): [string, string] => {
   const idx = title.indexOf(" - ");
   return idx >= 0 ? [title.slice(0, idx), title.slice(idx + 3)] : [title, ""];
};

/* On the Lantern layer (D-29) the placing reads in Young Serif and bone,
   without medal colours: the podium group already says which are podiums. */
const parsePlacement = (title: string): { rank: string; event: string } => {
   const [prefix, event] = splitTitle(title);

   if (prefix.startsWith("Rank ")) return { rank: prefix, event };

   const ordinalMatch = /^(\d+(?:st|nd|rd|th)) Place$/.exec(prefix);
   if (ordinalMatch) return { rank: ordinalMatch[1], event };

   return { rank: "", event: title };
};

const CompetitionResult = ({ item, index }: CompetitionResultProps) => {
   const { rank, event } = parsePlacement(item.title);
   const { reducedMotion } = useMotionPreference();
   const isRanking = rank.startsWith("Rank ");
   const displayRank = isRanking ? rank.slice(5) : rank;
   const revealDelay = Math.min(index * 0.04, MAX_STAGGER_S);

   return (
      <motion.li
         className="competition-result"
         initial={reducedMotion ? false : { opacity: 0, y: 10 }}
         whileInView={{
            opacity: 1,
            y: 0,
            transition: {
               delay: reducedMotion ? 0 : revealDelay,
               duration: reducedMotion ? 0 : DURATION.default,
               ease: EASING.cinematic,
            },
         }}
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
      >
         <div
            className={`competition-placement${isRanking ? " competition-placement--rank" : ""}`}
            aria-hidden="true"
         >
            {rank && (
               <span className="competition-placement-label">
                  {isRanking ? COPY.rank : COPY.place}
               </span>
            )}
            {displayRank ? (
               <span className="competition-placement-value">
                  {displayRank}
               </span>
            ) : (
               /* A square stone marker, as the layer's other markers (W-2). */
               <span className="lh-result-marker" />
            )}
         </div>

         <div className="competition-event">
            <h5 className="competition-event-title" aria-label={item.title}>
               {event}
            </h5>
            <p className="competition-event-meta">
               {item.organizer && <span>{item.organizer}</span>}
               {item.date && <span>{item.date}</span>}
               {item.type && (
                  <span className="competition-event-type">{item.type}</span>
               )}
            </p>
         </div>
      </motion.li>
   );
};

export default CompetitionResult;
