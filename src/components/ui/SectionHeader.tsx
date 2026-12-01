import { motion, type Variants } from "motion/react";
import useReveal from "@hooks/useReveal";
import { DURATION, EASING, MAX_WIDTH } from "@/constants/theme";
import Ledge from "./Ledge";
import { CONTENT_SECTIONS, type ContentSectionId } from "@/constants/sections";
import AccentText from "./AccentText";
import Mascot from "./Mascot";

interface Props {
   sectionId: ContentSectionId;
   title: string;
   subtitle?: string;
}

// The eyebrow appears first, then the title slides up out of its clip.
const headerContainer: Variants = {
   hidden: {},
   visible: { transition: { staggerChildren: 0.12 } },
};

const badgeReveal: Variants = {
   hidden: { opacity: 0, scale: 0.92 },
   visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.35, ease: EASING.brisk },
   },
};

const titleReveal: Variants = {
   hidden: { y: "100%" },
   visible: {
      y: 0,
      transition: { duration: DURATION.slow, ease: EASING.cinematic },
   },
};

const ruleReveal: Variants = {
   hidden: { opacity: 0, scaleX: 0 },
   visible: {
      opacity: 1,
      scaleX: 1,
      transition: { duration: 0.6, ease: EASING.cinematic },
   },
};

/* A section's heading bar (spec 3.2, answer 7): the mono eyebrow, then the
   title in the display face, a 1 px slate rule and, flush right on the
   title's baseline, the pixel stone ledge where the companion waits. On
   phones a title that wraps takes the rule's room, so no stub is left. */
const SectionHeader = ({ sectionId, title, subtitle }: Props) => {
   const reveal = useReveal();
   const sectionIndex = CONTENT_SECTIONS.findIndex(
      ({ id }) => id === sectionId,
   );

   return (
      <motion.div
         className="section-header lh-head"
         data-host={sectionId}
         style={{
            maxWidth: MAX_WIDTH,
         }}
         variants={headerContainer}
         {...reveal}
      >
         {subtitle && (
            <motion.div
               className="section-header-eyebrow"
               variants={badgeReveal}
            >
               <span aria-hidden="true" className="lh-lamp" />
               {sectionIndex >= 0 && (
                  <span aria-hidden="true" className="section-header-number">
                     {String(sectionIndex + 1).padStart(2, "0")} /
                  </span>
               )}
               {subtitle}
            </motion.div>
         )}
         <div className="section-header-heading">
            <h2 className="display-heading">
               {/* Keep room for descenders inside the animated clipping area. */}
               <motion.span
                  variants={titleReveal}
                  style={{ display: "block", paddingBottom: "0.1em" }}
               >
                  <AccentText text={title} />
               </motion.span>
            </h2>
            <div className="section-header-tail" aria-hidden="true">
               <motion.span
                  className="section-header-rule"
                  variants={ruleReveal}
                  style={{ transformOrigin: "left" }}
               />
               <div className="section-header-ledge">
                  <Ledge />
                  <Mascot sectionId={sectionId} />
               </div>
            </div>
         </div>
      </motion.div>
   );
};

export default SectionHeader;
