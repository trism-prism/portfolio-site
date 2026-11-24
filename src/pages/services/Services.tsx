import { motion } from "motion/react";
import { getSectionCopy } from "@data/sections";
import { getServices } from "@data/services";
import { staggerContainer } from "@utils/animations";
import { MAX_WIDTH } from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import ServiceCard from "./ServiceCard";
import "./services.css";

const Services = () => {
   const services = getServices();
   const { title, subtitle } = getSectionCopy("services");

   return (
      <PageSection id="services" title={title} subtitle={subtitle} lantern>
         {/* On the Lantern layer (D-29): stone cards, scenes kept as drawn. */}
         <motion.div
            className="service-grid lh-section lh-services"
            style={{
               maxWidth: MAX_WIDTH,
               margin: "0 auto",
            }}
            variants={staggerContainer}
         >
            {services.map((service) => (
               <ServiceCard key={service.id} service={service} />
            ))}
         </motion.div>
      </PageSection>
   );
};

export default Services;
