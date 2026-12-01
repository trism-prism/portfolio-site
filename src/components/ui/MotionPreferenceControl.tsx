import { Pause, Sparkles } from "lucide-react";
import useMotionPreference from "@hooks/useMotionPreference";
import type { MotionPreference } from "@hooks/motionPreferenceContext";
import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";

const ORDER: MotionPreference[] = ["full", "reduced"];
const COPY = getUiCopy().motion;
const LABELS: Record<MotionPreference, string> = COPY.modes;

interface MotionPreferenceControlProps {
   /** Extra class for the placement (the footer row, the phone menu). */
   className?: string;
}

/* The motion switch (spec 5.4): "Motion: Full" with a sparkle, "Motion:
   Reduced" with a pause, never an accessibility figure. It lives in the
   footer's utility bar, the phone drawer's foot and the search's Actions &
   Settings; never fixed over the page. */
const MotionPreferenceControl = ({
   className,
}: MotionPreferenceControlProps) => {
   const { preference, setPreference } = useMotionPreference();

   const currentIndex = ORDER.indexOf(preference);
   const nextPreference = ORDER[(currentIndex + 1) % ORDER.length];
   const modeNames = {
      mode: LABELS[preference],
      next: LABELS[nextPreference],
   };

   return (
      <button
         type="button"
         onClick={() => setPreference(nextPreference)}
         aria-label={fillTemplate(COPY.label, modeNames)}
         title={fillTemplate(COPY.title, modeNames)}
         // A stone plate (D-27); the Lantern layer draws it.
         className={`lh-plate lh-chip lh-motion-chip${className ? ` ${className}` : ""}`}
      >
         {preference === "full" ? (
            <Sparkles size={16} aria-hidden="true" />
         ) : (
            <Pause size={16} aria-hidden="true" />
         )}
         <span>{fillTemplate(COPY.chip, modeNames)}</span>
      </button>
   );
};

export default MotionPreferenceControl;
