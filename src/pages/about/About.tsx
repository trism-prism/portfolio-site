import { useMemo } from "react";
import { motion } from "motion/react";
import { getAbout, getAvailability } from "@data/personal";
import { getCertifications, getCodingPlatformStats } from "@data/achievements";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInLeft, fadeInRight } from "@utils/animations";
import { MAX_WIDTH } from "@/constants/theme";
import AboutPortrait from "./AboutPortrait";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import HighlightCard from "./HighlightCard";
import QuickFacts from "./QuickFacts";
import { aboutFacts, fillAbout } from "../../../scripts/lib/about-facts.js";

const About = () => {
   const aboutInfo = getAbout();
   const availability = getAvailability();
   const { title, subtitle } = getSectionCopy("about");
   const { isMobile } = useBreakpoint();

   // Every line after the greeting is a panel, in personal.json's order, so
   // the copy decides how many there are (round 34: four, no contests line).
   const highlights = useMemo(() => {
      const facts = aboutFacts({
         certifications: getCertifications(),
         coding_platform_stats: getCodingPlatformStats(),
      });
      return Object.entries(aboutInfo)
         .filter(([key]) => key !== "greeting")
         .map(([key, line]) => ({ key, text: fillAbout(line, facts) }));
   }, [aboutInfo]);

   return (
      <PageSection id="about" title={title} subtitle={subtitle}>
         <div style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}>
            {/* Spec 6.01: the portrait (40 %) beside the bio (60 %) from
                768 px, centred against it; stacked on phones. */}
            <motion.div className="lh-about" variants={staggerContainer}>
               <motion.div variants={fadeInLeft} className="lh-about-portrait">
                  <AboutPortrait />
               </motion.div>

               <motion.div variants={fadeInRight}>
                  {/* Status: a plaque with a steady lamp, as the hero's role. */}
                  <div
                     className="lh-plate lh-pill lh-pill-wrap"
                     style={{ marginBottom: 20 }}
                  >
                     <span aria-hidden="true" className="lh-lamp" />
                     <span>{availability}</span>
                  </div>

                  {/* The greeting, plain: no typewriter (spec 6.01). */}
                  <h3
                     className="lh-greeting"
                     style={{ fontSize: isMobile ? 24 : 30, marginBottom: 16 }}
                  >
                     {aboutInfo.greeting.replace(/^[^\s]+\s/, "")}
                  </h3>

                  {/* One card, the four lines as hairline-divided rows. */}
                  <div className="lh-plate lh-panel lh-bio">
                     {highlights.map(({ key, text }, i) => (
                        <HighlightCard key={key} text={text} index={i} />
                     ))}
                  </div>
               </motion.div>
            </motion.div>

            {/* Quick facts band (hero already shows the numeric stats) */}
            <QuickFacts isMobile={isMobile} />
         </div>
      </PageSection>
   );
};

export default About;
