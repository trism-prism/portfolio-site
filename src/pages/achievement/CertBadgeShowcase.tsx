import { motion } from "motion/react";
import { fadeInUp } from "@utils/animations";
import type { Certification } from "@/types";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import useBreakpoint from "@hooks/useBreakpoint";
import useReveal from "@hooks/useReveal";
import { isCertActive, sortActiveFirst } from "@utils/certStatus";
import CertBadge from "./CertBadge";

interface CertBadgeShowcaseProps {
   certifications: Certification[];
}

const CertBadgeShowcase = ({ certifications }: CertBadgeShowcaseProps) => {
   const { isMobile } = useBreakpoint();
   const reveal = useReveal();
   const badgeSize = isMobile ? 90 : 120;
   // Expired badges stay visible (with their Expired tag) but go last, and the
   // heading count only covers the active ones.
   const ordered = sortActiveFirst(certifications);
   const activeCount = certifications.filter((c) => isCertActive(c)).length;
   // Dormant until there is a certification to show.
   if (certifications.length === 0) return null;

   return (
      <div>
         <motion.h3
            className="lh-subhead"
            style={{ marginBottom: 28 }}
            {...reveal}
            variants={fadeInUp}
         >
            {getSectionCopy("achievements").subsections.certifications}
            <span
               className="lh-plate lh-tag"
               title={fillTemplate(
                  getSectionCopy("achievements").certifications.active_count,
                  { count: activeCount },
               )}
            >
               {activeCount}
            </span>
         </motion.h3>

         <div
            style={{
               display: "flex",
               flexWrap: "wrap",
               justifyContent: "center",
               gap: isMobile ? 20 : 36,
               paddingBottom: 16,
            }}
         >
            {ordered.map((cert, i) => (
               <CertBadge
                  key={cert.badgeId}
                  name={cert.name}
                  issuer={cert.issuer}
                  imageUrl={cert.imageUrl}
                  badgeUrl={cert.badgeUrl}
                  level={cert.level}
                  expiryDate={cert.expiryDate}
                  size={badgeSize}
                  entranceDelay={i * 0.1}
               />
            ))}
         </div>
      </div>
   );
};

export default CertBadgeShowcase;
