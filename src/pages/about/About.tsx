import { useMemo } from "react";
import { motion, type Variants } from "motion/react";
import { getAbout, getAvailability } from "@data/personal";
import { getCertifications, getCodingPlatformStats } from "@data/achievements";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInLeft, fadeInRight } from "@utils/animations";
import { MAX_WIDTH } from "@/constants/theme";
import DevAvatar from "@components/ui/DevAvatar";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import CharacterReveal from "@components/ui/CharacterReveal";
import HighlightCard from "./HighlightCard";
import QuickFacts from "./QuickFacts";
import { aboutFacts, fillAbout } from "../../../scripts/lib/about-facts.js";

/* The bio fades in as one block; its highlight cards then cascade in behind
   it. Colocated because the shared staggerContainer runs a tighter step, and
   the cards must not carry the delay themselves (see HighlightCard). */
const HIGHLIGHT_STAGGER_S = 0.08;
const HIGHLIGHT_LEAD_S = 0.15;
const highlightsContainer: Variants = {
   hidden: {},
   visible: {
      transition: {
         staggerChildren: HIGHLIGHT_STAGGER_S,
         delayChildren: HIGHLIGHT_LEAD_S,
      },
   },
};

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
            <motion.div
               style={{
                  display: "grid",
                  gridTemplateColumns: isMobile
                     ? "minmax(0, 1fr)"
                     : "repeat(2, minmax(0, 1fr))",
                  gap: isMobile ? 32 : 56,
                  alignItems: "center",
               }}
               variants={staggerContainer}
            >
               {/* Left - Avatar */}
               <motion.div
                  variants={fadeInLeft}
                  style={{ display: "flex", justifyContent: "center" }}
               >
                  <div
                     style={
                        isMobile
                           ? {
                                width: 256,
                                height: 256,
                                transform: "scale(0.8)",
                                transformOrigin: "top left",
                             }
                           : undefined
                     }
                  >
                     <DevAvatar />
                  </div>
               </motion.div>

               {/* Right - Bio */}
               <motion.div variants={fadeInRight}>
                  {/* Status: a stone plaque with a steady lamp, as the hero's role (M-4) */}
                  <div
                     className="lh-plate lh-pill lh-pill-wrap"
                     style={{ marginBottom: 20 }}
                  >
                     <span aria-hidden="true" className="lh-lamp" />
                     <span>{availability}</span>
                  </div>

                  {/* Greeting */}
                  <CharacterReveal
                     text={aboutInfo.greeting.replace(/^[^\s]+\s/, "")}
                     as="h3"
                     className="lh-greeting"
                     style={{
                        fontSize: isMobile ? 24 : 30,
                        marginBottom: 16,
                     }}
                  />

                  {/* Highlights */}
                  <motion.div
                     variants={highlightsContainer}
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                     }}
                  >
                     {highlights.map(({ key, text }, i) => (
                        <HighlightCard
                           key={key}
                           text={text}
                           index={i}
                           isMobile={isMobile}
                        />
                     ))}
                  </motion.div>
               </motion.div>
            </motion.div>

            {/* Quick facts band (hero already shows the numeric stats) */}
            <QuickFacts isMobile={isMobile} />
         </div>
      </PageSection>
   );
};

export default About;
