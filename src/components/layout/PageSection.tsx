import type { ReactNode } from "react";
import { motion } from "motion/react";
import { sectionRevealEnhanced, VIEWPORT_MARGIN } from "@utils/animations";
import useBreakpoint from "@hooks/useBreakpoint";
import SectionHeader from "@components/ui/SectionHeader";
import type { ContentSectionId } from "@/constants/sections";

interface PageSectionProps {
   id: ContentSectionId;
   title: string;
   subtitle: string;
   children: ReactNode;
   maxWidth?: number;
   /** On the Lantern layer (D-27): sections move onto it one at a time. */
   lantern?: boolean;
}

const PageSection = ({
   id,
   title,
   subtitle,
   children,
   maxWidth,
   lantern = false,
}: PageSectionProps) => {
   const { isMobile } = useBreakpoint();

   return (
      <motion.div
         data-section-content={id}
         style={{
            padding: isMobile ? "64px 16px" : "96px 24px",
         }}
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         variants={sectionRevealEnhanced}
      >
         {maxWidth ? (
            <div style={{ maxWidth, margin: "0 auto" }}>
               <SectionHeader
                  sectionId={id}
                  title={title}
                  subtitle={subtitle}
                  lantern={lantern}
               />
               {children}
            </div>
         ) : (
            <>
               <SectionHeader
                  sectionId={id}
                  title={title}
                  subtitle={subtitle}
                  lantern={lantern}
               />
               {children}
            </>
         )}
      </motion.div>
   );
};

export default PageSection;
