import { ExternalLink } from "lucide-react";
import { getSectionCopy } from "@data/sections";
import { newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { MEDIA_QUERIES, TOUCH_HIT_AREA } from "@/constants/theme";
import useMediaQuery from "@hooks/useMediaQuery";

interface ProjectSourceLinkProps {
   href: string;
   /** Short label, e.g. the org the artifact is published under. */
   label?: string;
   /** Project name, used for the accessible label only. */
   projectName: string;
}

/**
 * Link to the public artifact of a piece of work, for the projects inside an
 * experience entry. Most client work has none; the ones that do are the strongest
 * evidence on the page, so the link sits on the claim rather than in a separate
 * section. On the Lantern layer it is a text action in the light (D-29), like
 * View details.
 */
const ProjectSourceLink = ({
   href,
   label = getSectionCopy("experience").links.source,
   projectName,
}: ProjectSourceLinkProps) => {
   // On touch, the shared hit area makes the tap target at least 44 x 44 px
   // without changing how it looks (same pattern as the Stats card View links).
   const coarsePointer = useMediaQuery(MEDIA_QUERIES.coarse);

   return (
      <a
         href={href}
         target="_blank"
         rel="noopener noreferrer"
         aria-label={newTabLabel(
            fillTemplate(getSectionCopy("experience").links.source_label, {
               name: projectName,
            }),
         )}
         className="lh-source"
         style={{ marginTop: 8 }}
      >
         {coarsePointer && <span aria-hidden="true" style={TOUCH_HIT_AREA} />}
         <ExternalLink size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
         {label}
      </a>
   );
};

export default ProjectSourceLink;
