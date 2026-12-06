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
   const body = maxWidth ? (
      <div style={{ maxWidth, margin: "0 auto" }}>
         <SectionHeader sectionId={id} title={title} subtitle={subtitle} />
         {children}
      </div>
   ) : (
      <>
         <SectionHeader sectionId={id} title={title} subtitle={subtitle} />
         {children}
      </>
   );

   // The section's structure (SectionArch: its walls, walkway and bays) is
   // part of the world and stands still from the moment it is built; only
   // what is set into it reveals. (2026-12-06: the whole arch faded up 24 px
   // as it scrolled in, so the world showed through where its stone would
   // be and the clock tower stood over a walkway that rose under it.)
   return (
      <div
         data-section-content={id}
         // Section rhythm and gutters (spec 2.4): --section-pad and --gutter.
         className="lh-page-section"
      >
         <SectionArch id={id}>
            <motion.div {...reveal} variants={sectionRevealEnhanced}>
               {body}
            </motion.div>
         </SectionArch>
      </div>
   );
};

export default PageSection;
