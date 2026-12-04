import { useMemo } from "react";
import { motion, type Variants } from "motion/react";
import useReveal from "@hooks/useReveal";
import { MapPin, Briefcase, GraduationCap, Languages } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
   getLocation,
   getRole,
   getEmployer,
   getLanguages,
} from "@data/personal";
import { getEducation } from "@data/education";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import { DURATION, EASING } from "@/constants/theme";

interface Fact {
   Icon: LucideIcon;
   label: string;
   value: string;
}

/* Each chip rises in a beat after the one before it; the delay is capped so a
   longer list would still settle inside the section reveal. */
const FACT_STAGGER_S = 0.07;
const MAX_STAGGER_S = 0.3;

const factItem: Variants = {
   hidden: { opacity: 0, y: 10 },
   visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
         delay: Math.min(index * FACT_STAGGER_S, MAX_STAGGER_S),
         duration: DURATION.default,
         ease: EASING.cinematic,
      },
   }),
};

/**
 * Compact facts band under the About bio -- location, role, degree, languages.
 * Replaces the old stat-counter grid, which duplicated the hero stats verbatim.
 * On the Lantern layer (D-27): each fact cut into a small tablet of its own
 * (round 3, 2026-12-04), muted icons, mono labels in sentence case (T-1),
 * values in the body face.
 */
const QuickFacts = ({ isMobile }: { isMobile: boolean }) => {
   const reveal = useReveal({ margin: "0px 0px -80px 0px" });
   const facts = useMemo<Fact[]>(() => {
      const degree = getEducation()[0];
      // "Master of Computer Applications (MCA)" -> "MCA", and
      // "B.B.A. in Computer Information Systems" -> "B.B.A.", without regex
      // (Sonar S8786 flags the capture-group pattern for backtracking).
      const title = degree?.title ?? "";
      const open = title.indexOf("(");
      const close = title.indexOf(")", open + 1);
      const field = title.indexOf(" in ");
      const degreeShort =
         open !== -1 && close !== -1
            ? title.slice(open + 1, close)
            : field !== -1
              ? title.slice(0, field)
              : title;
      const copy = getSectionCopy("about").facts;
      return [
         { Icon: MapPin, label: copy.based_in, value: getLocation() },
         {
            Icon: Briefcase,
            label: copy.role,
            value: fillTemplate(copy.role_value, {
               role: getRole(),
               employer: getEmployer(),
            }),
         },
         {
            Icon: GraduationCap,
            label: copy.education,
            value: fillTemplate(copy.education_value, { degree: degreeShort }),
         },
         {
            Icon: Languages,
            label: copy.languages,
            value: getLanguages()
               .map((l) => l.name)
               .join(", "),
         },
      ];
   }, []);

   return (
      <motion.div
         className="lh-facts"
         style={{
            display: "grid",
            gridTemplateColumns: isMobile
               ? "repeat(2, minmax(0, 1fr))"
               : "repeat(4, 1fr)",
            gap: isMobile ? 12 : 20,
            marginTop: isMobile ? 28 : 36,
         }}
         {...reveal}
      >
         {facts.map(({ Icon, label, value }, index) => (
            <motion.div
               key={label}
               variants={factItem}
               custom={index}
               className="lh-fact arch-tablet"
               style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: 6,
                  minWidth: 0,
               }}
            >
               <Icon size={18} className="lh-fact-icon" aria-hidden="true" />
               <span className="lh-fact-label">{label}</span>
               <span
                  className="lh-fact-value"
                  style={{ fontSize: isMobile ? 14 : 15 }}
               >
                  {value}
               </span>
            </motion.div>
         ))}
      </motion.div>
   );
};

export default QuickFacts;
