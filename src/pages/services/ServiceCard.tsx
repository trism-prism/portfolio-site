import { ArrowRight } from "lucide-react";
import { motion, type Variants } from "motion/react";
import type { Service } from "@/types";
import useBreakpoint from "@hooks/useBreakpoint";
import useMediaQuery from "@hooks/useMediaQuery";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { EASING } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import { getAllProjects } from "@data/projects";
import { fillTemplate } from "@utils/fillTemplate";
import { writeProjectParam } from "@utils/projectLink";
import {
   SERVICE_ICONS,
   ART_COLUMN,
   ART_COLUMN_WIDE,
   ART_STRIP_HEIGHT,
   FOCUS_PROJECTS,
   SCENE_SIGNAL,
   isWideArt,
} from "./servicesConstants";
import ServiceAnimation from "./ServiceAnimation";

const PROJECTS_BY_SLUG = new Map(getAllProjects().map((p) => [p.slug, p]));

const COPY = getSectionCopy("services");

interface ServiceCardProps {
   service: Service;
}

const bentoEntry: Variants = {
   hidden: { opacity: 0, y: 24 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: EASING.cinematic },
   },
};

/* Upstream's lift under the pointer or focus. */
/**
 * A focus area on the Lantern layer (D-29): a stone plate with its scene
 * behind a stone rule; "Ask me about this" is the lilac text action. Like
 * every card on the site it lifts 2 px on hover with a brighter edge
 * (.lh-lift); the pointer tilt is gone (Tristan, 2026-12-01). The scenes keep their drawing; only their signal colour moves off
 * upstream's blues.
 */
const ServiceCard = ({ service }: ServiceCardProps) => {
   const { isMobile } = useBreakpoint();
   const { navigateToSection } = useSectionNavigation();
   const IconComponent = SERVICE_ICONS[service.key];
   // The wide-scene card leads the grid across the full row (services.css).
   const lead = isWideArt(service.key);
   const artColumn = lead ? ART_COLUMN_WIDE : ART_COLUMN;
   // From 1024 px the other cards sit two to a row; side by side there, the
   // scene was squeezed into a strip, so they stack as on phones (B3,
   // prelaunch review). The lead card spans the row and keeps its side art.
   const halfRow = useMediaQuery("(min-width: 1024px)") && !lead;
   const stacked = isMobile || halfRow;
   const related = FOCUS_PROJECTS[service.key]
      .map((slug) => PROJECTS_BY_SLUG.get(slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

   return (
      <motion.article
         className={`lh-plate lh-lift lh-service service-card${lead ? " service-card--lead" : ""}${stacked ? " is-stacked" : ""}`}
         variants={bentoEntry}
      >
         <div
            className="lh-service-art service-art"
            style={{
               width: stacked ? "100%" : artColumn,
               minHeight: stacked ? ART_STRIP_HEIGHT : "auto",
            }}
         >
            <div aria-hidden="true" className="service-art-light" />
            <div aria-hidden="true" className="kit-frame" />
            <ServiceAnimation
               serviceKey={service.key}
               color={SCENE_SIGNAL}
               compact={stacked}
            />
         </div>

         <div className="lh-service-body">
            <h3 className="lh-service-title">
               <span aria-hidden="true" className="lh-plate lh-panel-icon">
                  <IconComponent size={16} />
               </span>
               {service.title}
            </h3>

            <ul className="service-list lh-service-list">
               {service.list.map((item) => (
                  <li key={item}>
                     <span aria-hidden="true" className="lh-service-marker" />
                     {item}
                  </li>
               ))}
            </ul>
            {related.length > 0 && (
               <div
                  className="service-seen-in"
                  role="group"
                  aria-label={COPY.projects_group}
               >
                  <span className="service-seen-label">
                     {COPY.projects_label}
                  </span>
                  {related.map((project) => (
                     <button
                        key={project.slug}
                        type="button"
                        className="service-seen-chip"
                        onClick={() => {
                           navigateToSection("projects");
                           writeProjectParam(project.slug);
                        }}
                     >
                        <span aria-hidden="true" className="service-seen-pip" />
                        {project.title}
                     </button>
                  ))}
               </div>
            )}
            <button
               type="button"
               className="lh-card-link lh-service-ask"
               onClick={() => navigateToSection("contact")}
               aria-label={fillTemplate(COPY.cta_label, {
                  title: service.title,
               })}
            >
               {COPY.cta}
               <ArrowRight size={16} aria-hidden="true" />
            </button>
         </div>
      </motion.article>
   );
};

export default ServiceCard;
