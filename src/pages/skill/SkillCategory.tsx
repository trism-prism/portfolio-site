import type { ComponentType } from "react";
import { motion, type Variants } from "motion/react";
import useReveal from "@hooks/useReveal";
import { DURATION, EASING } from "@/constants/theme";
import SkillTagGroup from "./SkillTagGroup";

/** A lucide glyph, typed loosely so the section owns no lucide types. */
export type CategoryGlyph = ComponentType<{
   size?: number;
   strokeWidth?: number;
}>;

interface SkillCategoryProps {
   label: string;
   /** Takes the grid's full width (Developer Tools). */
   wide?: boolean;
   items: string[];
   glyph: CategoryGlyph;
}

// The rule lands first; the chips wave in behind it (see SkillTagGroup).
const ruleVariants: Variants = {
   hidden: { opacity: 0, y: 12 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

/**
 * One category of the Skills section with its own in-view trigger: the rule
 * (glyph and label) rises, then the chips arrive. On the Lantern layer (D-29)
 * the rule is stone on both sides of the label, the glyph sits still on a
 * stone tile (no breathing, M-4), and the chips are always the wrapped group
 * (no rails: M-4 has no marquees).
 */
const SkillCategory = ({
   label,
   items,
   glyph: Glyph,
   wide = false,
}: SkillCategoryProps) => {
   const reveal = useReveal();
   return (
      <motion.div
         {...reveal}
         className={`lh-skill-group${wide ? " is-wide" : ""}`}
      >
         <motion.h3
            className="lh-rule-head"
            style={{ marginBottom: 16 }}
            variants={ruleVariants}
         >
            <Glyph size={16} strokeWidth={2} aria-hidden="true" />
            {label}
         </motion.h3>
         <SkillTagGroup items={items} />
      </motion.div>
   );
};

export default SkillCategory;
