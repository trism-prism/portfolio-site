import { motion, AnimatePresence } from "motion/react";
import { ChevronUp } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import useScrolledPast from "@hooks/useScrolledPast";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { DURATION, EASING } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";

const SCROLL_THRESHOLD_PX = 500;

/* On the Lantern layer (D-29, small pieces): a stone icon plate, the twin
   of the motion control in the other corner. It fades in and out; no lift,
   scale or shadow (M-4); the plate's own hover brightens the glyph. */
const BackToTop = () => {
   const { isMobile } = useBreakpoint();
   const visible = useScrolledPast(SCROLL_THRESHOLD_PX);
   const { navigateToSection } = useSectionNavigation();

   return (
      <AnimatePresence>
         {visible && (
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
                  bottom: isMobile ? 20 : 32,
                  right: isMobile ? 20 : 32,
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
