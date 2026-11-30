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

/* The motion switch as a labelled stone chip, no icon, in the page's flow: the footer
   and the phone menu (and the search's Settings list). It used to be fixed in
   the bottom-left corner, where it covered copy, tags and headings on phones
   and at 1280 (A6, prelaunch review). In flow it needs no scroll reveal. */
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
         {/* The label alone: the access figure read as an accessibility
             menu, not "less motion" (B2, prelaunch review). */}
         <span>{fillTemplate(COPY.button, modeNames)}</span>
      </button>
   );
};

export default MotionPreferenceControl;
