import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { FolderGit2 } from "lucide-react";
import CaseStudyBrief from "@components/ui/CaseStudyBrief";
import Disclosure from "@components/ui/Disclosure";
import { DURATION, EASING } from "@/constants/theme";
import { SCENE_TINT } from "./scenes/sceneRegistry";
import type { EngagementSceneKey, ExperienceProject } from "@/types";
import { getSectionCopy } from "@data/sections";
import ProjectSourceLink from "./ProjectSourceLink";
import EngagementScene from "./scenes/EngagementScene";

interface ModalProjectCardProps {
   project: ExperienceProject;
   /** The scene to show: the engagement's own, or the role's (ModalContent). */
   scene?: EngagementSceneKey;
   index: number;
   /** Scene in a column beside the text: a lone engagement in the wide dialog. */
   row?: boolean;
}

const LAYER_ACCENT = "var(--lh-lilac)";

// 16:9 on phones; the height cap turns it into 2:1 at the 720 px modal width.
const BANNER: CSSProperties = {
   width: "100%",
   aspectRatio: "16 / 9",
   maxHeight: 336,
};

// Row layout: the scene edge to edge on the left, as on the timeline cards.
const ROW_SCENE: CSSProperties = { flex: "0 0 44%", minHeight: 300 };

const Bullets = ({ items }: { items: string[] }) => (
   <ul
      className="lh-bullets"
      style={{ display: "flex", flexDirection: "column", gap: 6 }}
   >
      {items.map((text) => (
         <li key={text}>{text}</li>
      ))}
   </ul>
);

/* On the Lantern layer (D-29): a stone card with the scene bled to its edge
   behind a stone rule, the name in bone, the four answers, the full list in
   a stone disclosure, and skills as small stone tags. The scene draws in the
   light's violet, as on the timeline card (round 55). */
const ModalProjectCard = ({
   project,
   scene,
   index,
   row = false,
}: ModalProjectCardProps) => {
   // Integer keys ("1", "2", ... "10") enumerate in numeric order on their
   // own; a string sort put "10" before "2".
   const bullets = Object.values(project.description);

   return (
      <motion.div
         initial={{ opacity: 0, y: 25, scale: 0.98 }}
         animate={{ opacity: 1, y: 0, scale: 1 }}
         transition={{
            delay: 0.2 + index * 0.12,
            duration: DURATION.default,
            ease: EASING.cinematic,
         }}
         className={row ? "lh-plate lh-card is-row" : "lh-plate lh-card"}
      >
         {scene && (
            <div className="lh-card-art" style={row ? ROW_SCENE : undefined}>
               <EngagementScene
                  scene={scene}
                  tint={SCENE_TINT}
                  // No fade: a stone rule parts the scene from the text.
                  style={row ? { height: "100%" } : BANNER}
               />
            </div>
         )}
         <div style={{ flex: 1, minWidth: 0, padding: 16 }}>
            {/* The date drops under the name when both do not fit, so a long
                engagement name keeps its width on a phone. */}
            <div
               style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  columnGap: 10,
                  rowGap: 6,
                  marginBottom: 12,
               }}
            >
               <FolderGit2
                  size={16}
                  aria-hidden="true"
                  className="lh-card-icon"
                  style={{ flexShrink: 0 }}
               />
               <span
                  className="lh-card-name"
                  style={{ flex: "1 1 200px", minWidth: 0 }}
               >
                  {project.name}
               </span>
               {project.date && (
                  <span className="lh-plate lh-tag">{project.date}</span>
               )}
            </div>
            {/* With a brief, the four answers lead and the full bullet list
                folds away; without one, the bullets show as before. */}
            {project.case_study ? (
               <>
                  <div style={{ marginBottom: 12 }}>
                     <CaseStudyBrief
                        brief={project.case_study}
                        accent={LAYER_ACCENT}
                     />
                  </div>
                  <div style={{ marginBottom: 12 }}>
                     <Disclosure
                        label={getSectionCopy("experience").modal.full_details}
                        accentColor={LAYER_ACCENT}
                     >
                        <div style={{ marginBottom: 8 }}>
                           <Bullets items={bullets} />
                        </div>
                     </Disclosure>
                  </div>
               </>
            ) : (
               <div style={{ marginBottom: 12 }}>
                  <Bullets items={bullets} />
               </div>
            )}
            <div className="lh-tags">
               {project.skills.map((s) => (
                  <span key={s} className="lh-plate lh-tag">
                     {s}
                  </span>
               ))}
            </div>
            {project.link && (
               <ProjectSourceLink
                  href={project.link}
                  label={project.linkLabel}
                  projectName={project.name}
               />
            )}
         </div>
      </motion.div>
   );
};

export default ModalProjectCard;
