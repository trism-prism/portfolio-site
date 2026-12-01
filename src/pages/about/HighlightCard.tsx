import { Compass, Gamepad2, Gem, PencilRuler } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import GlossText from "@components/ui/GlossText";

// One glyph per About line, in personal.json's order (round 35): where he's
// headed, how he works, the craft, and what he does for fun.
const HIGHLIGHT_ICONS: LucideIcon[] = [Compass, PencilRuler, Gem, Gamepad2];

interface HighlightCardProps {
   text: string;
   index: number;
}

/* One row of the About card (spec 6.01): its icon on a small inset tile and
   the line beside it, split from the next by a hairline. Not a control. */
const HighlightCard = ({ text, index }: HighlightCardProps) => {
   const Icon = HIGHLIGHT_ICONS[index % HIGHLIGHT_ICONS.length];
   const cleanText = text.replace(/^[^\s]+\s/, "");

   return (
      <div className="lh-bio-row">
         <span aria-hidden="true" className="lh-plate lh-icon-tile lh-bio-icon">
            <Icon size={16} />
         </span>
         <p className="lh-panel-text">
            <GlossText text={cleanText} />
         </p>
      </div>
   );
};

export default HighlightCard;
