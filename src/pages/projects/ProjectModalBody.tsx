import { Suspense, useEffect, type ComponentType, type ReactNode } from "react";
import { motion } from "motion/react";
import { ExternalLink, Sparkles, Check, Play } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import ErrorBoundary from "@components/common/ErrorBoundary";
import GlossText from "@components/ui/GlossText";
import CaseStudyBrief from "@components/ui/CaseStudyBrief";
import { getSectionCopy } from "@data/sections";
import { getUiCopy, newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { hasProjectUrl } from "@utils/projectMetadata";
import { DURATION, EASING } from "@/constants/theme";
import type { CategoryColors, ProjectWithCategory } from "./projectConstants";
import { getProjectDemo } from "./demos/demoRegistry";
import { liveLinkLabel, wakeLiveDemo } from "./liveWake";
import { LAYER_ACCENT } from "@/constants/lantern";

const { demo: DEMO_COPY, common: COMMON_COPY } = getUiCopy();

interface ProjectModalBodyProps {
   project: ProjectWithCategory;
   colors: CategoryColors;
   isMobile: boolean;
}

/** Shared fade-in-up transition used by every section in the modal body. */
const fadeInUpProps = (delay: number) => ({
   initial: { opacity: 0, y: 10 },
   animate: { opacity: 1, y: 0 },
   transition: { delay, duration: DURATION.default, ease: EASING.cinematic },
});

interface ModalLinkProps {
   href: string;
   ariaLabel: string;
   icon: ComponentType<{ size?: number }>;
   label: string;
   /** "primary" = the stone action edged in violet (Live Demo), "outline" =
       a text action in the light (Source). */
   kind: "primary" | "outline";
}

const ModalLink = ({
   href,
   ariaLabel,
   icon: Icon,
   label,
   kind,
}: ModalLinkProps) => (
   <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={
         kind === "primary" ? "lh-prism lh-btn lh-btn-sm" : "lh-card-link"
      }
      aria-label={newTabLabel(ariaLabel)}
   >
      <Icon size={15} />
      {label}
   </a>
);

interface SectionProps {
   delay: number;
   label?: ReactNode;
   children: ReactNode;
}

const Section = ({ delay, label, children }: SectionProps) => (
   <motion.div {...fadeInUpProps(delay)}>
      {label && <p className="lh-tags-label lh-inline-icon">{label}</p>}
      {children}
   </motion.div>
);

const ProjectModalBody = ({
   project,
   colors,
   isMobile,
}: ProjectModalBodyProps) => {
   const features = project.features ?? [];
   const contributors = project.contributors ?? [];
   const hasGithub = hasProjectUrl(project.github);
   const hasLive = hasProjectUrl(project.live);
   const demo = getProjectDemo(project.slug);
   const demoHeight = isMobile ? 260 : 220;
   const brief = project.case_study;
   const { links: linkLabels, modal: modalCopy } = getSectionCopy("projects");
   const wakeUrl = hasLive ? project.live_wake : undefined;

   // A demo that sleeps starts waking as soon as its details open.
   useEffect(() => wakeLiveDemo(wakeUrl), [wakeUrl]);

   // Source and demo sit at the top, inside the brief when there is one, so
   // the "where can I inspect this" answer never needs a scroll.
   const links = (hasGithub || hasLive) && (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
         {hasLive && (
            <ModalLink
               href={project.live}
               ariaLabel={fillTemplate(linkLabels.live_label, {
                  title: project.title,
               })}
               icon={ExternalLink}
               label={liveLinkLabel(project, linkLabels)}
               kind="primary"
            />
         )}
         {hasGithub && (
            <ModalLink
               href={project.github ?? ""}
               ariaLabel={fillTemplate(linkLabels.source_label, {
                  title: project.title,
               })}
               icon={FaGithub}
               label={linkLabels.view_source}
               kind="outline"
            />
         )}
      </div>
   );

   return (
      <div
         className="lh-section"
         style={{
            padding: isMobile ? "16px 14px 24px" : "20px 24px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
         }}
      >
         {/* Description */}
         <motion.p
            {...fadeInUpProps(0.18)}
            className="lh-entry-text"
            style={{ fontSize: isMobile ? 14 : 15, lineHeight: 1.7 }}
         >
            <GlossText text={project.description} />
         </motion.p>

         {brief ? (
            <Section delay={0.21} label={modalCopy.glance}>
               <CaseStudyBrief
                  brief={brief}
                  accent={LAYER_ACCENT}
                  inspect={links || undefined}
               />
            </Section>
         ) : (
            links && <motion.div {...fadeInUpProps(0.21)}>{links}</motion.div>
         )}

         {/* Tech stack */}
         {project.tools_tech.length > 0 && (
            <Section delay={0.24} label={modalCopy.tech}>
               <div className="lh-tags">
                  {project.tools_tech.map((t) => (
                     <span key={t} className="lh-plate lh-tag">
                        {t}
                     </span>
                  ))}
               </div>
            </Section>
         )}

         {/* Case-study demo (lazy chunk per project) */}
         {demo && (
            <Section
               delay={0.27}
               label={
                  <>
                     <Play size={12} aria-hidden="true" />
                     {demo.label}
                  </>
               }
            >
               {/* Own boundary: a failed demo chunk leaves a frame of the
                   skeleton's height with a message and a reload button
                   instead of replacing the section. */}
               <ErrorBoundary
                  fallback={
                     <div
                        role="alert"
                        style={{
                           height: demoHeight,
                           display: "flex",
                           flexDirection: "column",
                           alignItems: "center",
                           justifyContent: "center",
                           gap: 12,
                           fontSize: 14,
                           textAlign: "center",
                        }}
                        className="lh-entry-text"
                     >
                        <span>{DEMO_COPY.unavailable}</span>
                        <button
                           type="button"
                           className="lh-plate lh-btn"
                           onClick={() => globalThis.location.reload()}
                        >
                           {COMMON_COPY.reload}
                        </button>
                     </div>
                  }
               >
                  <Suspense
                     fallback={
                        <div
                           className="skeleton"
                           style={{ height: demoHeight }}
                        />
                     }
                  >
                     <demo.Demo accent={colors.accent} isMobile={isMobile} />
                  </Suspense>
               </ErrorBoundary>
            </Section>
         )}

         {/* Features */}
         {features.length > 0 && (
            <Section
               delay={0.3}
               label={
                  <>
                     <Sparkles size={12} aria-hidden="true" />
                     {modalCopy.features}
                  </>
               }
            >
               <ul className="lh-features">
                  {features.map((f) => (
                     <li key={f}>
                        <Check aria-hidden="true" size={14} />
                        <span style={{ flex: 1 }}>{f}</span>
                     </li>
                  ))}
               </ul>
            </Section>
         )}

         {/* Contributors (collab projects) */}
         {contributors.length > 0 && (
            <Section delay={0.36} label={modalCopy.contributors}>
               <div className="lh-tags">
                  {contributors.map((c) => (
                     <span key={c} className="lh-plate lh-tag">
                        {c}
                     </span>
                  ))}
               </div>
            </Section>
         )}
      </div>
   );
};

export default ProjectModalBody;
