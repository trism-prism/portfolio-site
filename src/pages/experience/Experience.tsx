import { useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import { getExperience, getPositionsOfResponsibility } from "@data/experience";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInUp } from "@utils/animations";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import TimelineSpine from "@components/ui/TimelineSpine";
import { MAX_WIDTH } from "@/constants/theme";
import type { ProfessionalExperience } from "@/types";
import TimelineCardContent from "./TimelineCardContent";
import ExperienceModal from "./ExperienceModal";

const LAYER_ACCENT = "var(--lh-lilac)";

const Experience = () => {
   const experienceArray = getExperience();
   const positionsArray = getPositionsOfResponsibility();
   const { title, subtitle, subsections } = getSectionCopy("experience");
   const { isMobile } = useBreakpoint();
   const [selectedExp, setSelectedExp] =
      useState<ProfessionalExperience | null>(null);

   const hasPositions = positionsArray.length > 0;

   return (
      <PageSection
         id="experience"
         title={title}
         subtitle={subtitle}
         maxWidth={MAX_WIDTH}
         lantern
      >
         {/* On the Lantern layer (D-29): the timeline in stone and the light. */}
         <div className="lh-section">
         <LayoutGroup>
            <motion.div variants={staggerContainer}>
               <TimelineSpine
                  accentColor={LAYER_ACCENT}
                  count={experienceArray.length}
                  lantern
               >
                  {experienceArray.map((item) => (
                     <TimelineCardContent
                        key={item.id}
                        item={item}
                        isMobile={isMobile}
                        onClick={() => setSelectedExp(item)}
                     />
                  ))}
               </TimelineSpine>
            </motion.div>
         </LayoutGroup>

         {hasPositions && (
            <>
               <motion.h3
                  className="lh-subhead"
                  variants={fadeInUp}
                  style={{ marginTop: 48, marginBottom: 32 }}
               >
                  {subsections.positions}
               </motion.h3>

               <LayoutGroup>
                  <motion.div variants={staggerContainer}>
                     <TimelineSpine
                        accentColor={LAYER_ACCENT}
                        count={positionsArray.length}
                        lantern
                     >
                        {positionsArray.map((item) => (
                           <TimelineCardContent
                              key={item.id}
                              item={item}
                              isMobile={isMobile}
                           />
                        ))}
                     </TimelineSpine>
                  </motion.div>
               </LayoutGroup>
            </>
         )}

         </div>

         {/* The details modal moves onto the layer in its own round. */}
         <ExperienceModal
            experience={selectedExp}
            onClose={() => setSelectedExp(null)}
         />
      </PageSection>
   );
};

export default Experience;
