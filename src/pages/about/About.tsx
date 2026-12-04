import { useMemo } from "react";
import { motion } from "motion/react";
import { getAbout } from "@data/personal";
import { getCertifications, getCodingPlatformStats } from "@data/achievements";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInUp } from "@utils/animations";
import { MAX_WIDTH } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import HighlightCard from "./HighlightCard";
import QuickFacts from "./QuickFacts";
import { aboutFacts, fillAbout } from "../../../scripts/lib/about-facts.js";

const About = () => {
   const aboutInfo = getAbout();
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
            {/* Round 6 (2026-12-04): no portrait; the clock tower on the
                walkway above stands in for it (SectionArch). The greeting
                and the bio run across the field, the bio's four lines in
                two columns from 768 px; every piece of text is cut into a
                tablet, as the heading is. */}
            <motion.div className="lh-about" variants={staggerContainer}>
               <motion.div variants={fadeInUp}>
                  {/* The greeting, plain: no typewriter (spec 6.01). */}
                  <h3
                     className="lh-greeting arch-tablet"
                     style={{ fontSize: isMobile ? 24 : 30 }}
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
