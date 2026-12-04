import type { ReactNode } from "react";
import { motion } from "motion/react";
import { sectionRevealEnhanced } from "@utils/animations";
import useReveal from "@hooks/useReveal";
import SectionHeader from "@components/ui/SectionHeader";
import type { ContentSectionId } from "@/constants/sections";
import SectionArch from "@components/world/arch/SectionArch";

interface PageSectionProps {
   id: ContentSectionId;
   title: string;
   subtitle?: string;
   children: ReactNode;
   maxWidth?: number;
}

const PageSection = ({
   id,
   title,
   subtitle,
   children,
   maxWidth,
}: PageSectionProps) => {
   const reveal = useReveal();

   return (
      <motion.div
         data-section-content={id}
         // Section rhythm and gutters (spec 2.4): --section-pad and --gutter.
         className="lh-page-section"
         {...reveal}
         variants={sectionRevealEnhanced}
      >
         <SectionArch id={id}>
            {maxWidth ? (
               <div style={{ maxWidth, margin: "0 auto" }}>
                  <SectionHeader
                     sectionId={id}
                     title={title}
                     subtitle={subtitle}
                  />
                  {children}
               </div>
            ) : (
               <>
                  <SectionHeader
                     sectionId={id}
                     title={title}
                     subtitle={subtitle}
                  />
                  {children}
               </>
            )}
         </SectionArch>
      </motion.div>
   );
};

export default PageSection;
