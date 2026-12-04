import type { ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";

interface ModalHeaderShellProps {
   isMobile: boolean;
   onClose: () => void;
   closeLabel: string;
   children: ReactNode;
}

/**
 * Shared sticky header frame used by ExperienceModal, ProjectModal, the CV
 * viewer and Licenses, on the Lantern layer (D-29): the panel's fill and a stone rule
 * (.lh-dialog-head) and a stone close button in the top-right corner.
 * Pinned (spec 5.2): the title and its actions never scroll away; the close
 * button is a 44 x 44 chamfered plate. Callers pass their
 * title/metadata as children and keep control over the inner layout.
 */
const ModalHeaderShell = ({
   isMobile,
   onClose,
   closeLabel,
   children,
}: ModalHeaderShellProps) => (
   <div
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
   </div>
);

interface ModalTitleHeaderProps extends Omit<
   ModalHeaderShellProps,
   "children"
> {
   icon: LucideIcon;
   /** The dialog's aria-labelledby target. */
   titleId: string;
   title: string;
}

/** The plain header of a one-title window (the CV viewer, Licenses): an
    icon tile and the title, in the shell above. */
export const ModalTitleHeader = ({
   icon: Icon,
   titleId,
   title,
   ...shell
}: ModalTitleHeaderProps) => (
   <ModalHeaderShell {...shell}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
         <span
            className="lh-plate lh-org-tile"
            style={{
               width: shell.isMobile ? 36 : 40,
               height: shell.isMobile ? 36 : 40,
               flexShrink: 0,
            }}
         >
            <Icon size={shell.isMobile ? 16 : 18} aria-hidden="true" />
         </span>
         <h2
            id={titleId}
            className="lh-dialog-title"
            style={{ fontSize: shell.isMobile ? 20 : 23 }}
         >
            {title}
         </h2>
      </div>
   </ModalHeaderShell>
);

export default ModalHeaderShell;
