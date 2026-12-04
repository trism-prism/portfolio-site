import type { ComponentType, ReactNode } from "react";
import { motion } from "motion/react";
import useReveal from "@hooks/useReveal";
import { staggerContainer, staggerItem } from "@utils/animations";

interface ContribSectionProps<T extends { url: string }> {
   icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
   /** The whole heading text, count included. */
   label: string;
   items: T[];
   renderItem: (item: T) => ReactNode;
}

/* On the Lantern layer (D-29): a muted icon and a sentence-case mono label;
   the statuses no longer take their own colours (C-2). */
const ContribSection = <T extends { url: string }>({
   icon: Icon,
   label,
   items,
   renderItem,
}: ContribSectionProps<T>) => {
   const reveal = useReveal();
   return (
      <>
         <p className="lh-contrib-label">
            <Icon size={14} aria-hidden />
            {label}
         </p>
         <motion.div
            className="contribution-grid"
            variants={staggerContainer}
            {...reveal}
         >
            {items.map((item) => (
               <motion.div key={item.url} variants={staggerItem}>
                  {renderItem(item)}
               </motion.div>
            ))}
         </motion.div>
      </>
   );
};

export default ContribSection;
