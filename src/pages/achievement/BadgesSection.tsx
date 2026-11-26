import { useId, useState } from "react";
import { motion } from "motion/react";
import type { LearningBadge } from "@/types";
import { getSectionCopy } from "@data/sections";
import { fadeInUp, VIEWPORT_MARGIN } from "@utils/animations";
import { fillTemplate } from "@utils/fillTemplate";
import useBreakpoint from "@hooks/useBreakpoint";
import useScrollAnchor from "@pages/news/useScrollAnchor";
import RailBadge from "./RailBadge";
import PrismField from "@components/ui/PrismField";

interface BadgesSectionProps {
   badges: LearningBadge[];
}

const BADGE_SIZE = 88;
const BADGE_SIZE_MOBILE = 72;
const GAP = 24;
const GAP_MOBILE = 16;
/* Phones show three rows of two until "Show all" (round 8 verdict), which
   keeps the section near the old rail's length. */
const COLLAPSED_MOBILE = 6;

const COPY = getSectionCopy("achievements");

const BadgesSection = ({ badges }: BadgesSectionProps) => {
   const { isMobile } = useBreakpoint();
   const [expanded, setExpanded] = useState(false);
   const gridId = useId();
   // "Show less" pulls the content below upwards; hold the button in place.
   const holdScroll = useScrollAnchor("achievements");

   if (badges.length === 0) return null;

   const badgeSize = isMobile ? BADGE_SIZE_MOBILE : BADGE_SIZE;
   const gap = isMobile ? GAP_MOBILE : GAP;
   const collapsible = isMobile && badges.length > COLLAPSED_MOBILE;
   const shown =
      collapsible && !expanded ? badges.slice(0, COLLAPSED_MOBILE) : badges;

   return (
      <div>
         <motion.h3
            className="lh-subhead"
            style={{ marginBottom: 28 }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: VIEWPORT_MARGIN }}
            variants={fadeInUp}
         >
            {COPY.subsections.badges}
            <span className="lh-plate lh-tag">{badges.length}</span>
         </motion.h3>

         {/* On the Lantern layer (D-29) every badge sits still in a wrapped
             grid, in Full as in Reduced: no rail (M-4 has no marquees). */}
         <motion.div
            id={gridId}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: VIEWPORT_MARGIN }}
            variants={fadeInUp}
            style={{
               display: "flex",
               flexWrap: "wrap",
               justifyContent: "center",
               gap,
               paddingBottom: 12,
            }}
         >
            {shown.map((badge) => (
               <RailBadge key={badge.badgeId} badge={badge} size={badgeSize} />
            ))}
         </motion.div>

         {collapsible && (
            <div className="lh-badges-more">
               <button
                  type="button"
                  className="lh-prism lh-btn lh-btn-sm"
                  aria-expanded={expanded}
                  aria-controls={gridId}
                  onClick={(event) => {
                     if (expanded) holdScroll(event.currentTarget);
                     setExpanded(!expanded);
                  }}
               >
                  <PrismField />
                  {expanded
                     ? COPY.badges.show_less
                     : fillTemplate(COPY.badges.show_all, {
                          count: badges.length,
                       })}
               </button>
            </div>
         )}
      </div>
   );
};

export default BadgesSection;
