import type { CSSProperties } from "react";
import {
   Calendar,
   Check,
   CircleAlert,
   Link2,
   Users,
   Star,
   FolderGit2,
} from "lucide-react";
import ModalHeaderShell from "@components/ui/ModalHeaderShell";
import useCopyFeedback from "@hooks/useCopyFeedback";
import useMediaQuery from "@hooks/useMediaQuery";
import { MEDIA_QUERIES } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import {
   filterLabel,
   type CategoryColors,
   type ProjectWithCategory,
} from "./projectConstants";
import { projectShareUrl, projectSlug } from "@utils/projectLink";
import { EvidenceBadges } from "./ProjectCardHeader";

interface ProjectModalHeaderProps {
   project: ProjectWithCategory;
   colors: CategoryColors;
   isMobile: boolean;
   onClose: () => void;
}

const COPY = getSectionCopy("projects").modal;

const COPY_FEEDBACK = {
   idle: { Icon: Link2, text: COPY.copy_link },
   copied: { Icon: Check, text: COPY.link_copied },
   failed: { Icon: CircleAlert, text: COPY.copy_failed },
} as const;

// On touch, grows the button's hit area to 44px without changing how it
// looks (as ModalHeaderShell does for close).
const COPY_HIT_AREA: CSSProperties = {
   position: "absolute",
   inset: "-10px 0",
};

/** Copies a link that reopens exactly this project's details: a text action
    in the light (D-29). */
const CopyLinkButton = ({ title }: { title: string }) => {
   const coarsePointer = useMediaQuery(MEDIA_QUERIES.coarse);
   const link = useCopyFeedback();
   const { Icon, text } = COPY_FEEDBACK[link.state];
   return (
      <button
         type="button"
         onClick={() => void link.copy(projectShareUrl(projectSlug(title)))}
         className="lh-card-link lh-copy-link"
         aria-live="polite"
      >
         {coarsePointer && <span aria-hidden="true" style={COPY_HIT_AREA} />}
         <Icon size={14} aria-hidden="true" />
         {text}
      </button>
   );
};

/* On the Lantern layer (D-29): the title in Young Serif, its icon and
   category tag in the category's colour (C-5), the date and team in mono,
   the evidence as stone tags. */
const ProjectModalHeader = ({
   project,
   colors,
   isMobile,
   onClose,
}: ProjectModalHeaderProps) => {
   const isFeatured = project.category === "Featured";
   const IconComponent = isFeatured ? Star : FolderGit2;

   return (
      <ModalHeaderShell
         isMobile={isMobile}
         onClose={onClose}
         closeLabel={COPY.close}
         lantern
      >
         <div
            style={
               {
                  "--project-accent": colors.accent,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 8,
               } as CSSProperties
            }
         >
            <span
               className="lh-project-icon"
               style={{ display: "inline-flex" }}
            >
               <IconComponent size={isMobile ? 18 : 20} aria-hidden="true" />
            </span>
            <h2
               id="project-modal-title"
               className="lh-dialog-title"
               style={{
                  fontSize: isMobile ? 20 : 23,
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
               }}
            >
               {project.title}
            </h2>
         </div>

         <div
            style={
               {
                  "--project-accent": colors.accent,
                  display: "flex",
                  alignItems: "center",
                  columnGap: 12,
                  rowGap: 6,
                  flexWrap: "wrap",
               } as CSSProperties
            }
         >
            <span className="lh-dialog-date lh-inline-icon">
               <Calendar size={12} aria-hidden="true" />
               {project.date}
            </span>
            {project.team && (
               <span className="lh-dialog-date lh-inline-icon">
                  <Users size={12} aria-hidden="true" />
                  {project.team}
               </span>
            )}
            <span className="lh-plate lh-tag lh-category-tag">
               {filterLabel(project.category)}
            </span>
            <EvidenceBadges project={project} />
            <CopyLinkButton title={project.title} />
         </div>
      </ModalHeaderShell>
   );
};

export default ProjectModalHeader;
