import { motion } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";
import { waveCascadeContainer, waveCascadeItem } from "@utils/animations";
import type { ProfessionalExperience } from "@/types";
import { getSectionCopy } from "@data/sections";
import useBreakpoint from "@hooks/useBreakpoint";
import ModalProjectCard from "./ModalProjectCard";
import ModalContributions from "./ModalContributions";

const COPY = getSectionCopy("experience").modal;

interface ModalContentProps {
   experience: ProfessionalExperience;
   isMobile: boolean;
}

const ModalContent = ({ experience, isMobile }: ModalContentProps) => {
   const { isTablet } = useBreakpoint();
   const projects = experience.projects ?? [];
   // Desktop with two or more engagements uses the wide dialog, two a row;
   // one engagement uses the 720 px window with its scene across the top, as
   // the project window does (B4, prelaunch review); below desktop it stacks.
   const wide = !isMobile && !isTablet && projects.length > 1;
   const contributions = experience.internal_contributions ?? [];
   const achievements = experience.internal_achievements ?? [];

   /* The role's Key Skills gather its engagements' skills; with a single
      engagement they would repeat its own list, so they show only from two
      (round 31). */
   const allSkills =
      projects.length > 1
         ? [...new Set(projects.flatMap((p) => p.skills))].slice(0, 15)
         : [];

   // Sequential delay calculation
   const projectEndDelay = 0.2 + projects.length * 0.12 + 0.15;
   const contribDelay = projectEndDelay;
   const achieveDelay =
      contributions.length > 0 ? contribDelay + 0.12 : contribDelay;
   let skillsDelay = projectEndDelay;
   if (contributions.length > 0) skillsDelay = contribDelay + 0.12;
   if (achievements.length > 0) skillsDelay = achieveDelay + 0.12;

   return (
      <div style={{ padding: isMobile ? "16px 14px 24px" : "20px 24px 28px" }}>
         {/* Projects */}
         <div
            style={{
               display: "grid",
               gridTemplateColumns: wide
                  ? "repeat(2, minmax(0, 1fr))"
                  : "minmax(0, 1fr)",
               alignItems: "start",
               gap: 20,
               marginBottom: projects.length > 0 ? 20 : 0,
            }}
         >
            {projects.map((proj, i) => (
               <ModalProjectCard
                  key={proj.name}
                  project={proj}
                  // A lone engagement follows the role's scene, so one key
                  // swaps the card and the window together.
                  scene={
                     proj.scene ??
                     (projects.length === 1 ? experience.scene : undefined)
                  }
                  index={i}
               />
            ))}
         </div>

         {/* Internal Contributions */}
         <ModalContributions
            title={COPY.contributions}
            items={contributions}
            baseDelay={contribDelay}
            columns={wide ? 2 : 1}
         />

         {/* Internal Achievements */}
         <ModalContributions
            title={COPY.achievements}
            items={achievements}
            baseDelay={achieveDelay}
            columns={wide ? 2 : 1}
         />

         {/* Key Skills */}
         {allSkills.length > 0 && (
            <motion.div
               initial={{ opacity: 0, y: 15 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{
                  delay: skillsDelay,
                  duration: DURATION.default,
                  ease: EASING.cinematic,
               }}
               className="lh-group"
               style={{ marginTop: 20, paddingTop: 16 }}
            >
               <p className="lh-tags-label">{COPY.skills}</p>
               <motion.div
                  variants={waveCascadeContainer}
                  initial="hidden"
                  animate="visible"
                  className="lh-tags"
               >
                  {allSkills.map((s) => (
                     <motion.span
                        key={s}
                        variants={waveCascadeItem}
                        className="lh-plate lh-tag"
                     >
                        {s}
                     </motion.span>
                  ))}
               </motion.div>
            </motion.div>
         )}
      </div>
   );
};

export default ModalContent;
