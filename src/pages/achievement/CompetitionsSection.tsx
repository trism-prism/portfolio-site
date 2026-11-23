import { motion } from "motion/react";
import type { Achievement } from "@/types";
import { getSectionCopy } from "@data/sections";
import { fadeInUp, VIEWPORT_MARGIN } from "@utils/animations";
import { isPodium } from "./achievementConstants";
import CompetitionResult from "./CompetitionResult";
import "./achievements.css";

interface CompetitionsSectionProps {
   achievements: Achievement[];
}

const CompetitionsSection = ({ achievements }: CompetitionsSectionProps) => {
   if (achievements.length === 0) return null;

   const podiumFinishes = achievements.filter((item) => isPodium(item.title));
   const podiumIds = new Set(podiumFinishes.map((item) => item.id));
   const otherResults = achievements.filter((item) => !podiumIds.has(item.id));
   const copy = getSectionCopy("achievements");
   const groups = [
      { title: copy.competitions.podium, items: podiumFinishes },
      { title: copy.competitions.other, items: otherResults },
   ].filter((group) => group.items.length > 0);

   return (
      <div className="competition-record">
         <motion.h3
            className="lh-subhead"
            style={{ marginBottom: 24 }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: VIEWPORT_MARGIN }}
            variants={fadeInUp}
         >
            {copy.subsections.competitions}
            <span className="lh-plate lh-tag">{achievements.length}</span>
         </motion.h3>

         <div
            className={`competition-groups${groups.length === 1 ? " competition-groups--single" : ""}`}
         >
            {groups.map((group) => (
               <div className="competition-group" key={group.title}>
                  <h4 className="competition-group-title">
                     {group.title}
                     <span>{group.items.length}</span>
                  </h4>
                  <ul className="competition-results" aria-label={group.title}>
                     {group.items.map((item, index) => (
                        <CompetitionResult
                           key={item.id}
                           item={item}
                           index={index}
                        />
                     ))}
                  </ul>
               </div>
            ))}
         </div>
      </div>
   );
};

export default CompetitionsSection;
