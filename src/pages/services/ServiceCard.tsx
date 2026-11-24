import { ArrowRight } from "lucide-react";
import { motion, type Variants } from "motion/react";
import type { Service } from "@/types";
import useBreakpoint from "@hooks/useBreakpoint";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { EASING } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import {
   SERVICE_ICONS,
   ART_COLUMN,
   ART_COLUMN_WIDE,
   ART_STRIP_HEIGHT,
   SCENE_SIGNAL,
   isWideArt,
} from "./servicesConstants";
import ServiceAnimation from "./ServiceAnimation";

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

/**
 * A focus area on the Lantern layer (D-29): a stone plate with its scene
 * behind a stone rule. The card isn't a control, so it doesn't tilt, lift or
 * light up under the pointer (M-4, C-2); "Ask me about this" is the lilac
 * text action. The scenes keep their drawing; only their signal colour moves
 * off upstream's blues.
 */
const ServiceCard = ({ service }: ServiceCardProps) => {
   const { isMobile } = useBreakpoint();
   const { navigateToSection } = useSectionNavigation();
   const IconComponent = SERVICE_ICONS[service.key];
   // The wide-scene card leads the grid across the full row (services.css).
   const lead = isWideArt(service.key);
   const artColumn = lead ? ART_COLUMN_WIDE : ART_COLUMN;

   return (
      <motion.article
         className={`lh-plate lh-service service-card${lead ? " service-card--lead" : ""}${isMobile ? " is-stacked" : ""}`}
         variants={bentoEntry}
      >
         <div
            className="lh-service-art service-art"
            style={{
               width: isMobile ? "100%" : artColumn,
               minHeight: isMobile ? ART_STRIP_HEIGHT : "auto",
            }}
         >
            <ServiceAnimation
               serviceKey={service.key}
               color={SCENE_SIGNAL}
               compact={isMobile}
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
