import { Pin, Users, Star } from "lucide-react";
import { getEvidence, STATUS_LABEL } from "@utils/projectEvidence";
import { getSectionCopy } from "@data/sections";
import type { Project } from "@/types";
import { filterLabel, type ProjectWithCategory } from "./projectConstants";

const COPY = getSectionCopy("projects").card;

interface ProjectCardHeaderProps {
   data: ProjectWithCategory;
   isFeatured: boolean;
   isCollab: boolean;
   spotlight: boolean;
}

interface EvidenceBadgesProps {
   project: Pick<
      Project,
      "organization" | "live" | "github" | "status" | "version"
   >;
   className?: string;
}

/**
 * Small stone tags (D-29): the project status (Active / Beta / Complete, with
 * its version), then proof (Published on aws-samples / Live / Open source).
 * Each carries a steady square lamp: cyan for Active and Live, a hollow stone
 * one otherwise. No pulse (M-4).
 */
export const EvidenceBadges = ({ project, className }: EvidenceBadgesProps) => {
   const badges = getEvidence(project);
   const lit = project.status === "active";

   return (
      <ul
         className={className ? `lh-evidence ${className}` : "lh-evidence"}
         aria-label={COPY.evidence_label}
      >
         <li className="lh-plate lh-tag">
            <span
               className={lit ? "lh-evidence-lamp is-lit" : "lh-evidence-lamp"}
               aria-hidden="true"
            />
            {STATUS_LABEL[project.status]}
            {project.version && (
               <>
                  {" "}
                  <span className="lh-evidence-version">
                     v{project.version}
                  </span>
               </>
            )}
         </li>
         {badges.map((b) => (
            <li key={b.kind} className="lh-plate lh-tag">
               <span
                  className={
                     b.kind === "live"
                        ? "lh-evidence-lamp is-lit"
                        : "lh-evidence-lamp is-solid"
                  }
                  aria-hidden="true"
               />
               {b.label}
            </li>
         ))}
      </ul>
   );
};

const ProjectCardHeader = ({
   data,
   isFeatured,
   isCollab,
   spotlight,
}: ProjectCardHeaderProps) => (
   <>
      <div className="project-card-meta">
         <span className="project-card-category">
            {spotlight ? (
               <Pin size={12} aria-hidden="true" />
            ) : (
               isFeatured && <Star size={12} aria-hidden="true" />
            )}
            {spotlight ? COPY.spotlight : filterLabel(data.category)}
         </span>
         <span>{data.date}</span>
      </div>
      <h3 className="project-card-title">{data.title}</h3>
      <EvidenceBadges project={data} className="project-card-evidence" />
      {(isCollab || isFeatured) && data.team && (
         <span className="project-card-team">
            <Users size={14} aria-hidden="true" />
            {data.team}
         </span>
      )}
   </>
);

export default ProjectCardHeader;
