import type { ComponentType } from "react";
import { motion, type Variants } from "motion/react";
import { VIEWPORT_MARGIN } from "@utils/animations";
import { DURATION, EASING } from "@/constants/theme";
import SkillTagGroup from "./SkillTagGroup";

/** A lucide glyph, typed loosely so the section owns no lucide types. */
export type CategoryGlyph = ComponentType<{
   size?: number;
   strokeWidth?: number;
}>;

interface SkillCategoryProps {
   label: string;
   items: string[];
   glyph: CategoryGlyph;
   /** Compact secondary rendering: an h4 and the small chips. */
   small?: boolean;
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
   small = false,
}: SkillCategoryProps) => {
   const Heading = small ? motion.h4 : motion.h3;

   return (
      <motion.div
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
      >
         <Heading
            className={small ? "lh-rule-head is-small" : "lh-rule-head"}
            style={{ marginBottom: small ? 20 : 24 }}
            variants={ruleVariants}
         >
            <span className="lh-plate lh-rule-glyph" aria-hidden="true">
               <Glyph size={small ? 14 : 16} strokeWidth={2} />
            </span>
            {label}
         </Heading>
         <SkillTagGroup items={items} small={small} />
      </motion.div>
   );
};

export default SkillCategory;
