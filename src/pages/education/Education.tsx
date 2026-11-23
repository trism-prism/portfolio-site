import { motion } from "motion/react";
import { getEducation } from "@data/education";
import { getSectionCopy } from "@data/sections";
import { staggerContainer } from "@utils/animations";
import { MAX_WIDTH } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import TimelineSpine from "@components/ui/TimelineSpine";
import EducationCardContent from "./EducationCardContent";

const LAYER_ACCENT = "var(--lh-lilac)";

const Education = () => {
   const education = getEducation();
   const { title, subtitle } = getSectionCopy("education");
   const { isMobile } = useBreakpoint();

   return (
      <PageSection
         id="education"
         title={title}
         subtitle={subtitle}
         maxWidth={MAX_WIDTH}
         lantern
      >
         {/* On the Lantern layer (D-29): the same timeline parts as Experience. */}
         <motion.div variants={staggerContainer} className="lh-section">
            <TimelineSpine
               accentColor={LAYER_ACCENT}
               count={education.length}
               lantern
            >
               {education.map((item) => (
                  <EducationCardContent
                     key={item.id}
                     item={item}
                     accentColor={LAYER_ACCENT}
                     isMobile={isMobile}
                  />
               ))}
            </TimelineSpine>
         </motion.div>
      </PageSection>
   );
};

export default Education;
