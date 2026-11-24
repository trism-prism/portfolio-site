import type { ReactNode } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { DURATION, EASING } from "@/constants/theme";

interface ModalHeaderShellProps {
   isMobile: boolean;
   onClose: () => void;
   closeLabel: string;
   children: ReactNode;
}

/**
 * Shared sticky header frame used by ExperienceModal, ProjectModal and the
 * CV viewer, on the Lantern layer (D-29): the panel's fill and a stone rule
 * (.lh-dialog-head) and a stone close button in the top-right corner.
 * Provides the animated entrance and sticky positioning. Callers pass their
 * title/metadata as children and keep control over the inner layout.
 */
const ModalHeaderShell = ({
   isMobile,
   onClose,
   closeLabel,
   children,
}: ModalHeaderShellProps) => (
   <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
         delay: 0.1,
         duration: DURATION.default,
         ease: EASING.cinematic,
      }}
      className="lh-dialog-head"
      style={{
         position: "sticky",
         top: 0,
         zIndex: 10,
         padding: isMobile ? "16px 16px 12px" : "20px 24px 16px",
      }}
   >
      <div style={{ position: "relative" }}>
         <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="lh-plate lh-icon"
            style={{ position: "absolute", top: 0, right: 0 }}
         >
            <X size={18} aria-hidden="true" />
         </button>
         <div style={{ paddingRight: 56 }}>{children}</div>
      </div>
   </motion.div>
);

export default ModalHeaderShell;
