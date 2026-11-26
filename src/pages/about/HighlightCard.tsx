import { motion, type Variants } from "motion/react";
import { Compass, Gamepad2, Gem, PencilRuler } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import GlossText from "@components/ui/GlossText";
import { DURATION, EASING } from "@/constants/theme";

// One glyph per About line, in personal.json's order (round 35): where he's
// headed, how he works, the craft, and what he does for fun.
const HIGHLIGHT_ICONS: LucideIcon[] = [Compass, PencilRuler, Gem, Gamepad2];

interface HighlightCardProps {
   text: string;
   index: number;
   isMobile: boolean;
}

/* The entrance stagger lives on the parent container (About.tsx). On the
   Lantern layer (D-27) a card is a stone panel: it isn't a control, so it
   doesn't lift, spin its icon or light a hairline on hover (M-4). */
const cardVariants: Variants = {
   hidden: { opacity: 0, y: 16 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

const HighlightCard = ({ text, index, isMobile }: HighlightCardProps) => {
   const Icon = HIGHLIGHT_ICONS[index % HIGHLIGHT_ICONS.length];
   const cleanText = text.replace(/^[^\s]+\s/, "");

   return (
      <motion.div
         variants={cardVariants}
         className="lh-plate lh-panel"
         style={isMobile ? { gap: 10, padding: "12px 14px" } : undefined}
      >
         <span aria-hidden="true" className="lh-plate lh-panel-icon">
            <Icon size={16} />
         </span>
         <p
            className="lh-panel-text"
            style={isMobile ? { fontSize: 14 } : undefined}
         >
            <GlossText text={cleanText} />
         </p>
      </motion.div>
   );
};

export default HighlightCard;
