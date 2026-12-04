import { motion, AnimatePresence } from "motion/react";
import { ChevronUp } from "lucide-react";
import useMediaQuery from "@hooks/useMediaQuery";
import useScrolledPast from "@hooks/useScrolledPast";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { DURATION, EASING, MEDIA_QUERIES } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";

const SCROLL_THRESHOLD_PX = 500;

/* On the Lantern layer (D-29, small pieces): a stone icon plate in the
   bottom-right corner. It fades in and out; no lift, scale or shadow (M-4);
   the plate's own hover brightens the glyph. Only where the gutter beside
   the section column clears it (the flanks width): narrower, it covered copy
   and tags, and the nav's TM mark already scrolls to the top (A6, prelaunch
   review). */
const BackToTop = () => {
   const roomy = useMediaQuery(MEDIA_QUERIES.flanks);
   const visible = useScrolledPast(SCROLL_THRESHOLD_PX);
   const { navigateToSection } = useSectionNavigation();

   return (
      <AnimatePresence>
         {roomy && visible && (
            <motion.button
               type="button"
               className="lh-plate lh-icon"
               onClick={() => navigateToSection("hero")}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: DURATION.quick, ease: EASING.brisk }}
               style={{
                  position: "fixed",
                  bottom: 32,
                  right: 32,
                  zIndex: 30,
               }}
               aria-label={getUiCopy().back_to_top}
            >
               <ChevronUp size={20} />
            </motion.button>
         )}
      </AnimatePresence>
   );
};

export default BackToTop;
