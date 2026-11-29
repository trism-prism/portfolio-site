import type { ReactNode } from "react";
import { motion } from "motion/react";
import { sectionRevealEnhanced } from "@utils/animations";
import useBreakpoint from "@hooks/useBreakpoint";
import useReveal from "@hooks/useReveal";
import SectionHeader from "@components/ui/SectionHeader";
import type { ContentSectionId } from "@/constants/sections";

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
   const { isMobile } = useBreakpoint();
   const reveal = useReveal();

   return (
      <motion.div
         data-section-content={id}
         style={{
            padding: isMobile ? "64px 16px" : "96px 24px",
         }}
         {...reveal}
         variants={sectionRevealEnhanced}
      >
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
      </motion.div>
   );
};

export default PageSection;
