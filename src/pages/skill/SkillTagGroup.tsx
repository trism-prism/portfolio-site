import type { Variants } from "motion/react";
import useBreakpoint from "@hooks/useBreakpoint";
import { DURATION, EASING } from "@/constants/theme";
import SkillChip from "./SkillChip";
import { CHIP_SIZES } from "./skillChipStyles";

interface SkillTagGroupProps {
   items: string[];
   /** Compact rendering for secondary categories. */
   small?: boolean;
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
const SkillTagGroup = ({ items, small = false }: SkillTagGroupProps) => {
   // Phones take the small spacing: with no rails, every chip wraps, and the
   // regular gaps made the section several screens long.
   const { isMobile } = useBreakpoint();
   const size = small || isMobile ? CHIP_SIZES.small : CHIP_SIZES.regular;

   return (
      <div
         style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: size.columnGap,
            rowGap: size.rowGap,
         }}
      >
         {items.map((skill, index) => (
            <SkillChip
               key={skill}
               name={skill}
               small={small}
               dense={isMobile}
               variants={chipVariants}
               custom={index}
            />
         ))}
      </div>
   );
};

export default SkillTagGroup;
