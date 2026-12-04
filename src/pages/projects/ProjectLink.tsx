import type { ComponentType } from "react";
import { newTabLabel } from "@data/ui";

interface ProjectLinkProps {
   href: string;
   label: string;
   ariaLabel: string;
   icon: ComponentType<{ size?: number }>;
}

/** A card's source or live link: a text action in the light (D-29). */
const ProjectLink = ({
   href,
   label,
   ariaLabel,
   icon: Icon,
}: ProjectLinkProps) => (
   <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="lh-card-link"
      aria-label={newTabLabel(ariaLabel)}
   >
      <span aria-hidden="true" style={{ display: "inline-flex" }}>
         <Icon size={16} />
      </span>
      {label}
   </a>
);

export default ProjectLink;
