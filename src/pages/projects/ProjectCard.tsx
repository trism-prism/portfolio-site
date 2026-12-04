import { memo, useRef, type CSSProperties, type Ref } from "react";
import {
   motion,
   useComposedRefs,
   type TargetAndTransition,
   type Transition,
} from "motion/react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { DURATION, EASING } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import { getUiCopy } from "@data/ui";
import { VIEWPORT_MARGIN } from "@utils/animations";
import { fillTemplate } from "@utils/fillTemplate";
import { hasProjectUrl } from "@utils/projectMetadata";
import usePauseOffscreen from "@hooks/usePauseOffscreen";
import {
   getCategoryColors,
   type ProjectWithCategory,
} from "./projectConstants";
import ProjectLink from "./ProjectLink";
import ProjectCardHeader from "./ProjectCardHeader";
import ProjectCover from "./covers/ProjectCover";

interface ProjectCardProps {
   data: ProjectWithCategory;
   index?: number;
   /** Mounted by a filter change (short rise, index stagger), not the first scroll reveal. */
   entering?: boolean;
   spotlight?: boolean;
   /** Its desk column span (ProjectGrid's no-orphan rule). */
   span?: number;
   /** Names the visible list; layout is measured only when it changes. */
   layoutKey?: string;
   onOpen?: (project: ProjectWithCategory) => void;
   /** AnimatePresence popLayout measures and pins the leaving card through this ref. */
   ref?: Ref<HTMLDivElement>;
}

const MAX_VISIBLE_TAGS = 5;
const LINK_LABELS = getSectionCopy("projects").links;
// The spotlight's outcome label, shared with the case-study brief.
const BRIEF = getUiCopy().case_study;

// Survivors glide to their new grid slot. Position only: the card is never
// scaled, so the 16:10 cover and the text keep their boxes mid-flight. On the
// Lantern layer it settles without overshoot (M-4), and the card doesn't lift
// on hover: its actions are the controls, not the card.
const LAYOUT_GLIDE: Transition = {
   duration: 0.32,
   ease: EASING.brisk,
};

// Roughly one viewport of cards; the stagger restarts per row so a row that
// scrolls in later still ripples instead of waiting out the whole list.
const CARDS_PER_VIEWPORT = 6;

// First scroll reveal: a taller rise, 50ms per card.
const REVEAL = { rise: 24, duration: 0.5, step: 0.05, cap: 0.3 };
// Filter swap entry: a short rise into the gap, 40ms per card.
const ENTER = { rise: 12, duration: DURATION.default, step: 0.04, cap: 0.24 };

// Exit at 75% of the entrance, easing in. popLayout lifts the card out of the
// flow first, so the survivors start gliding on the same frame.
const CARD_EXIT: TargetAndTransition = {
   opacity: 0,
   scale: 0.96,
   transition: { duration: 0.3, ease: "easeIn" },
};

const ProjectCard = ({
   data,
   index = 0,
   entering = false,
   spotlight = false,
   span = 2,
   layoutKey,
   onOpen,
   ref,
}: ProjectCardProps) => {
   // The card keeps the ref popLayout hands it and also watches its own
   // visibility, so its cover's loop stops while the card is off screen.
   const rootRef = useRef<HTMLDivElement>(null);
   const composedRef = useComposedRefs(rootRef, ref);
   usePauseOffscreen(rootRef);
   const hasGithub = hasProjectUrl(data.github);
   const hasLive = hasProjectUrl(data.live);
   const colors = getCategoryColors(data.category);
   const isFeatured = data.category === "Featured";
   const isCollab = data.category === "Collab";

   const hasDetail =
      (data.features?.length ?? 0) > 0 ||
      (data.contributors?.length ?? 0) > 0 ||
      Boolean(data.description);
   const clickable = hasDetail && Boolean(onOpen);

   const maxTags = spotlight ? 8 : MAX_VISIBLE_TAGS;
   const visibleTags = data.tools_tech.slice(0, maxTags);
   const hiddenTagCount = data.tools_tech.length - visibleTags.length;
   const entrance = entering ? ENTER : REVEAL;
   const delay = Math.min(
      (index % CARDS_PER_VIEWPORT) * entrance.step,
      entrance.cap,
   );

   return (
      <motion.div
         ref={composedRef}
         className={`lh-plate lh-project lh-lift${spotlight ? " project-card--spotlight" : ""}`}
         data-span={span}
         style={
            {
               "--project-accent": colors.accent,
               // Answer 9: the edge takes the category at 45 % on hover only.
               "--hover-edge": `color-mix(in srgb, ${colors.accent} 45%, transparent)`,
            } as CSSProperties
         }
         // Measured only once a search reorders the cards: on a first mount
         // every card measuring itself forced layout mid-scroll (round 3).
         layout={entering ? "position" : false}
         layoutDependency={layoutKey}
         initial={{ opacity: 0, y: entrance.rise }}
         whileInView={{
            opacity: 1,
            y: 0,
            transition: {
               duration: entrance.duration,
               ease: EASING.cinematic,
               delay,
            },
         }}
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         exit={CARD_EXIT}
         // The stagger lives on the reveal target above, so this default never
         // delays the hover return or the exit.
         transition={{
            duration: DURATION.quick,
            ease: EASING.brisk,
            layout: LAYOUT_GLIDE,
         }}
      >
         {/* Media: animated cover scene */}
         <ProjectCover projectSlug={data.slug} accent={colors.accent} />

         <div className="project-card-body">
            <ProjectCardHeader
               data={data}
               isFeatured={isFeatured}
               isCollab={isCollab}
               spotlight={spotlight}
            />

            {/* Description (clamped -- full text lives in the modal) */}
            <p className="project-card-summary">{data.description}</p>

            {spotlight && data.case_study?.outcome && (
               <div className="project-spotlight-outcome">
                  <span className="project-spotlight-outcome-label">
                     {BRIEF.outcome}
                  </span>
                  <p>{data.case_study.outcome}</p>
               </div>
            )}

            {/* Tech tags */}
            <div className="project-card-tags">
               {visibleTags.map((tool) => (
                  <span
                     key={`${data.slug}-tool-${tool}`}
                     className="lh-plate lh-tag"
                  >
                     {tool}
                  </span>
               ))}
               {hiddenTagCount > 0 && (
                  <span className="lh-plate lh-tag">+{hiddenTagCount}</span>
               )}
            </div>

            {/* Links */}
            {(clickable || hasGithub || hasLive) && (
               <div className="project-card-actions">
                  {clickable && (
                     <button
                        type="button"
                        onClick={() => onOpen?.(data)}
                        className="lh-prism lh-btn lh-btn-sm"
                        aria-label={fillTemplate(LINK_LABELS.details_label, {
                           title: data.title,
                        })}
                     >
                        {LINK_LABELS.details}
                        <ArrowRight
                           size={16}
                           className="action-arrow"
                           aria-hidden="true"
                        />
                     </button>
                  )}
                  {hasGithub && (
                     <ProjectLink
                        href={data.github ?? ""}
                        label={LINK_LABELS.source}
                        ariaLabel={fillTemplate(LINK_LABELS.source_label, {
                           title: data.title,
                        })}
                        icon={FaGithub}
                     />
                  )}
                  {hasLive && (
                     <ProjectLink
                        href={data.live}
                        label={LINK_LABELS.live}
                        ariaLabel={fillTemplate(LINK_LABELS.live_label, {
                           title: data.title,
                        })}
                        icon={ExternalLink}
                     />
                  )}
               </div>
            )}
         </div>
      </motion.div>
   );
};

export default memo(ProjectCard);
