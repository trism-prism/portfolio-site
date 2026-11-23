import { motion } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";
import type { InternalContribution } from "@/types";
import { CONTRIB_ICON } from "./experienceConstants";

interface ModalContributionsProps {
   title: string;
   items: InternalContribution[];
   baseDelay: number;
   /** Items per row: two in the wide desktop dialog. */
   columns?: number;
}

/* On the Lantern layer (D-29): a stone rule and a sentence-case label, then
   each item a small stone panel with its icon on a stone tile. Talks,
   publications, programmes and achievements no longer take their own
   colours: the light is for actions only (C-1, C-2). */
const ModalContributions = ({
   title,
   items,
   baseDelay,
   columns = 1,
}: ModalContributionsProps) => {
   if (items.length === 0) return null;

   return (
      <motion.div
         initial={{ opacity: 0, y: 15 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{
            delay: baseDelay,
            duration: DURATION.default,
            ease: EASING.cinematic,
         }}
         className="lh-group"
         style={{ marginTop: 12, paddingTop: 16 }}
      >
         <p className="lh-tags-label">{title}</p>
         <div
            style={{
               display: "grid",
               gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
               gap: 8,
            }}
         >
            {items.map((c) => {
               const Icon = CONTRIB_ICON[c.type];

               return (
                  <div key={c.title} className="lh-plate lh-panel lh-item">
                     <span className="lh-plate lh-item-icon">
                        <Icon size={14} aria-hidden="true" />
                     </span>
                     <span className="lh-item-text">{c.title}</span>
                     {c.year && <span className="lh-item-year">{c.year}</span>}
                  </div>
               );
            })}
         </div>
      </motion.div>
   );
};

export default ModalContributions;
