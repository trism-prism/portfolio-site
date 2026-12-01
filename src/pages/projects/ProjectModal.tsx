import { useEffect, useCallback } from "react";
import useBreakpoint from "@hooks/useBreakpoint";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import useHeldWhileClosing from "@hooks/useHeldWhileClosing";
import ModalShell from "@components/ui/ModalShell";
import {
   getCategoryColors,
   type ProjectWithCategory,
} from "./projectConstants";
import ProjectModalHeader from "./ProjectModalHeader";
import ProjectModalBody from "./ProjectModalBody";
import ProjectCover from "./covers/ProjectCover";

interface ProjectModalProps {
   project: ProjectWithCategory | null;
   onClose: () => void;
}

const ProjectModal = ({ project, onClose }: ProjectModalProps) => {
   // Shown through the exit, so the window never empties as it closes.
   const shown = useHeldWhileClosing(project);
   const { isMobile } = useBreakpoint();
   const dialogRef = useFocusTrap<HTMLDivElement>(project !== null);
   useScrollLock(project !== null);

   // A layer above (palette, open gloss) that handled this Escape already
   // called preventDefault, so one press closes only the topmost layer.
   const onEsc = useCallback(
      (e: KeyboardEvent) => {
         if (e.key !== "Escape" || e.defaultPrevented) return;
         e.preventDefault();
         onClose();
      },
      [onClose],
   );

   useEffect(() => {
      if (!project) return;
      document.addEventListener("keydown", onEsc);
      return () => document.removeEventListener("keydown", onEsc);
   }, [project, onEsc]);

   const colors = shown
      ? getCategoryColors(shown.category)
      : getCategoryColors("Others");

   return (
      <ModalShell
         isOpen={Boolean(project)}
         onClose={onClose}
         dialogRef={dialogRef}
         isMobile={isMobile}
         titleId="project-modal-title"
      >
         {/* On the Lantern layer (D-29): the stone window approved for
             Experience; the category shows in its colour on the header tag
             and the cover's signal (C-5), with no gradient bar. */}
         {shown && (
            <>
               <ProjectModalHeader
                  project={shown}
                  colors={colors}
                  isMobile={isMobile}
                  onClose={onClose}
               />
               {/* Same animated cover scene as the card */}
               <div className="lh-card-art">
                  <ProjectCover
                     projectSlug={shown.slug}
                     accent={colors.accent}
                  />
               </div>
               <ProjectModalBody
                  project={shown}
                  colors={colors}
                  isMobile={isMobile}
               />
            </>
         )}
      </ModalShell>
   );
};

export default ProjectModal;
