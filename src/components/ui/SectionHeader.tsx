import { useRef } from "react";
import { motion, type Variants } from "motion/react";
import useReveal from "@hooks/useReveal";
import { DURATION, EASING, MAX_WIDTH } from "@/constants/theme";
import { CONTENT_SECTIONS, type ContentSectionId } from "@/constants/sections";
import AccentText from "./AccentText";
import Mascot from "./Mascot";
import SectionBridge from "./SectionBridge";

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

const bridgeReveal: Variants = {
   hidden: { opacity: 0 },
   visible: {
      opacity: 1,
      transition: { duration: 0.5, ease: EASING.cinematic },
   },
};

/* A section's heading (Tristan, 2026-12-01): the title in the display face
   standing on a stone balcony (SectionBridge), the companion in front of
   its balustrade at the right end, its carved band carrying the mono
   eyebrow. On phones the title wraps left of the companion. */
const SectionHeader = ({ sectionId, title, subtitle }: Props) => {
   const reveal = useReveal();
   const titleRef = useRef<HTMLHeadingElement>(null);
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
         <div className="section-header-heading">
            <h2 ref={titleRef} className="display-heading">
               {/* Keep room for descenders inside the animated clipping area. */}
               <motion.span
                  variants={titleReveal}
                  style={{ display: "block", paddingBottom: "0.1em" }}
               >
                  <AccentText text={title} />
               </motion.span>
            </h2>
            <div className="section-header-tail" aria-hidden="true">
               <div className="section-header-ledge">
                  <Mascot sectionId={sectionId} />
               </div>
            </div>
         </div>
         <motion.div variants={bridgeReveal}>
            <SectionBridge sectionId={sectionId} titleRef={titleRef}>
               {subtitle && (
                  <motion.div
                     className="section-header-eyebrow"
                     variants={badgeReveal}
                  >
                     <span aria-hidden="true" className="lh-lamp" />
                     {sectionIndex >= 0 && (
                        <span
                           aria-hidden="true"
                           className="section-header-number"
                        >
                           {String(sectionIndex + 1).padStart(2, "0")} /
                        </span>
                     )}
                     {subtitle}
                  </motion.div>
               )}
            </SectionBridge>
         </motion.div>
      </motion.div>
   );
};

export default SectionHeader;
