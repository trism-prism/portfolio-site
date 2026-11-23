import { Building2 } from "lucide-react";
import ModalHeaderShell from "@components/ui/ModalHeaderShell";
import { getSectionCopy } from "@data/sections";
import { getOrgLogo } from "@utils/orgLogos";
import type { ProfessionalExperience } from "@/types";

interface ModalHeaderProps {
   experience: ProfessionalExperience;
   onClose: () => void;
   isMobile: boolean;
}

/* On the Lantern layer (D-29): the org on a stone tile and in the display
   face, as on the timeline card; the role in bone and the dates in mono. */
const ModalHeader = ({ experience, onClose, isMobile }: ModalHeaderProps) => {
   const tile = isMobile ? 36 : 40;

   return (
      <ModalHeaderShell
         isMobile={isMobile}
         onClose={onClose}
         closeLabel={getSectionCopy("experience").modal.close}
         lantern
      >
         <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
               className="lh-plate lh-org-tile"
               style={{ width: tile, height: tile, flexShrink: 0 }}
            >
               {getOrgLogo(experience.company, isMobile ? 16 : 18) ?? (
                  <Building2 size={isMobile ? 16 : 18} aria-hidden="true" />
               )}
            </span>
            <div style={{ minWidth: 0 }}>
               <h2
                  id="experience-modal-title"
                  className="lh-dialog-title"
                  style={{
                     fontSize: isMobile ? 20 : 23,
                     overflow: "hidden",
                     textOverflow: "ellipsis",
                     whiteSpace: "nowrap",
                  }}
               >
                  {experience.company}
               </h2>
               <p className="lh-dialog-meta" style={{ marginTop: 2 }}>
                  <span className="lh-role" style={{ fontSize: 15 }}>
                     {experience.title}
                  </span>
                  <span className="lh-dialog-date">{experience.date}</span>
               </p>
            </div>
         </div>
      </ModalHeaderShell>
   );
};

export default ModalHeader;
