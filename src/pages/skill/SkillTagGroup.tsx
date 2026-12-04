import type { Variants } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";
import SkillChip from "./SkillChip";

interface SkillTagGroupProps {
   items: string[];
}

// The chips wave in behind the category rule: 40ms per chip, capped so a
// 17-item row still finishes arriving within a third of a second.
const RULE_LEAD = 0.12;
const WAVE_STEP = 0.04;
const WAVE_CAP = 0.24;
const chipVariants: Variants = {
   hidden: { opacity: 0, y: 12 },
   visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
         duration: DURATION.default,
         ease: EASING.cinematic,
         delay: RULE_LEAD + Math.min(index * WAVE_STEP, WAVE_CAP),
      },
   }),
};

/**
 * Wrapped, centred chips: every category, in Full and Reduced alike (on the
 * Lantern layer the rails are gone: M-4 has no marquees). Inherits
 * hidden/visible from the category above, so the wave fires once in view.
 */
const SkillTagGroup = ({ items }: SkillTagGroupProps) => {
   return (
      <div className="lh-skill-chips">
         {items.map((skill, index) => (
            <SkillChip
               key={skill}
               name={skill}
               variants={chipVariants}
               custom={index}
            />
         ))}
      </div>
   );
};

export default SkillTagGroup;
