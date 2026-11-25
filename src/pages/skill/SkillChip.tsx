import type { CSSProperties } from "react";
import { motion, type Variants } from "motion/react";
import { getSkillIcon } from "@utils/skillIcons";
import { CHIP_SIZES } from "./skillChipStyles";

interface SkillChipProps {
   name: string;
   /** Phones: the small chip's spacing and size. */
   dense?: boolean;
   variants?: Variants;
   custom?: number;
}

/**
 * Icon and name, with no box. Brand glyphs carry their official colour (T1,
 * as the hero's stack tiles); the name is bone in the body face. On the
 * Lantern layer (D-29) a chip is not a control, so it doesn't lift or spring
 * on hover (M-4).
 */
const SkillChip = ({
   name,
   dense = false,
   variants,
   custom,
}: Readonly<SkillChipProps>) => {
   const size = dense ? CHIP_SIZES.small : CHIP_SIZES.regular;
   const icon = getSkillIcon(name);
   const style: CSSProperties = {
      padding: size.padding,
      gap: size.gap,
      fontSize: size.fontSize,
   };
   const className = "lh-skill";
   const content = (
      <>
         {icon && (
            <icon.Icon
               size={size.icon}
               color={icon.color}
               style={{ flexShrink: 0 }}
               aria-hidden="true"
            />
         )}
         {name}
      </>
   );
   if (!variants)
      return (
         <span className={className} style={style}>
            {content}
         </span>
      );
   return (
      <motion.span
         custom={custom}
         variants={variants}
         className={className}
         style={style}
      >
         {content}
      </motion.span>
   );
};

export default SkillChip;
