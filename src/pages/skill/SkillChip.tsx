import type { CSSProperties } from "react";
import { motion, type Variants } from "motion/react";
import { getSkillIcon } from "@utils/skillIcons";

interface SkillChipProps {
   name: string;
   /** Phones: the small chip's spacing and size. */
   dense?: boolean;
   variants?: Variants;
   custom?: number;
}

/**
 * A skill (spec 6.04, 5.5, answer 8.4): a chamfered stone pill holding a
 * 28 x 28 inset tile with the glyph in monochrome body ink, and the name at
 * 13 px. The glyph takes its brand tint only under the pointer. Not a
 * control, so it doesn't lift.
 */
const SkillChip = ({ name, variants, custom }: Readonly<SkillChipProps>) => {
   const icon = getSkillIcon(name);
   const style = { "--brand": icon?.color } as CSSProperties;
   const content = (
      <>
         <span
            className="lh-plate lh-icon-tile lh-skill-tile"
            aria-hidden="true"
         >
            {icon && <icon.Icon size={15} style={{ flexShrink: 0 }} />}
         </span>
         {name}
      </>
   );
   if (!variants)
      return (
         <span className="lh-plate lh-skill" style={style}>
            {content}
         </span>
      );
   return (
      <motion.span
         custom={custom}
         variants={variants}
         className="lh-plate lh-skill"
         style={style}
      >
         {content}
      </motion.span>
   );
};

export default SkillChip;
