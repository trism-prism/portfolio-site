import { memo } from "react";
import { AnimatePresence } from "motion/react";
import type { ProjectWithCategory } from "./projectConstants";
import ProjectCard from "./ProjectCard";
import { deskSpans } from "./projectLayout";

interface ProjectGridProps {
   projects: ProjectWithCategory[];
   spotlightSlug: string | null;
   /** True once the filter has changed: later cards mount as swap entries. */
   hasFiltered: boolean;
   onOpenProject: (project: ProjectWithCategory) => void;
}

/**
 * Responsive card grid: 1 column on phones, 2 on tablet, 3 on wide desktop.
 * On a filter change popLayout lifts the leaving cards out of the flow, the
 * survivors glide to their new slots and the newcomers rise into the gaps.
 * Memoized: Projects passes memoized props, so a search keystroke's urgent
 * render skips the grid until the deferred filter result changes. Cards are
 * memoized too: onOpen is the stable handler itself (each card passes its own
 * project back), and layoutKey names the list and spotlight, so a card
 * re-measures its slot only when the list changes, not on any other render.
 */
const ProjectGrid = ({
   projects,
   spotlightSlug,
   hasFiltered,
   onOpenProject,
}: ProjectGridProps) => {
   const ids = projects.map((project) => project.slug).join(",");
   const layoutKey = `${spotlightSlug}:${ids}`;
   const spans = deskSpans(
      projects.length,
      projects[0]?.slug === spotlightSlug && spotlightSlug !== null,
   );

   return (
      // On the Lantern layer (D-29) the cards are stone plates: no pointer
      // light on their borders (C-2).
      <div className="project-grid" id="project-results">
         <AnimatePresence mode="popLayout">
            {projects.map((project, idx) => (
               <ProjectCard
                  key={`${project.category}-${project.slug}`}
                  data={project}
                  index={idx}
                  entering={hasFiltered}
                  spotlight={project.slug === spotlightSlug}
                  span={spans[idx]}
                  layoutKey={layoutKey}
                  onOpen={onOpenProject}
               />
            ))}
         </AnimatePresence>
      </div>
   );
};

export default memo(ProjectGrid);
