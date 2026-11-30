import { memo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { DURATION, EASING } from "@/constants/theme";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";
import type { NavSection } from "./Nav";
import MotionPreferenceControl from "@components/ui/MotionPreferenceControl";

const COPY = getUiCopy().nav;

interface MobileMenuProps {
   open: boolean;
   sections: NavSection[];
   activeSection: string;
   onNavigate: (id: string) => void;
   onClose: () => void;
}

const MobileMenu = ({
   open,
   sections,
   activeSection,
   onNavigate,
   onClose,
}: MobileMenuProps) => {
   const panelRef = useFocusTrap<HTMLDivElement>(open);
   useScrollLock(open);

   // Skips an Escape a layer above (the palette) already handled, so one press
   // closes only the topmost layer.
   const onEsc = useCallback(
      (e: KeyboardEvent) => {
         if (e.key !== "Escape" || e.defaultPrevented) return;
         e.preventDefault();
         onClose();
      },
      [onClose],
   );

   // While open: lock page scroll and allow Escape to dismiss -- mirrors the
   // project/experience modal behavior so the overlay can't be tabbed/scrolled
   // behind on touch. useFocusTrap restores focus to the hamburger on close.
   useEffect(() => {
      if (!open) return;
      document.addEventListener("keydown", onEsc);
      return () => document.removeEventListener("keydown", onEsc);
   }, [open, onEsc]);

   return (
      <AnimatePresence>
         {open && (
            <motion.div
               // Above the annotation layer (45) and banner (46), under the
               // nav (50).
               style={{ position: "fixed", inset: 0, zIndex: 48 }}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: DURATION.quick }}
            >
               {/* Backdrop: the night's ink, as the project window's (D-29) */}
               <motion.div
                  className="lh-scrim"
                  style={{ position: "absolute", inset: 0 }}
                  onClick={onClose}
               />

               {/* Slide-in panel */}
               <motion.div
                  ref={panelRef}
                  id="mobile-menu"
                  role="dialog"
                  aria-modal="true"
                  aria-label={COPY.menu_label}
                  tabIndex={-1}
                  data-lenis-prevent
                  className="lh-mobile-menu"
                  style={{
                     position: "absolute",
                     top: 64,
                     right: 0,
                     bottom: 0,
                     width: "min(288px, 85vw)",
                     overflowY: "auto",
                     overscrollBehavior: "contain",
                  }}
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  // Slides in and settles, no spring (M-4).
                  transition={{ duration: 0.26, ease: EASING.cinematic }}
               >
                  <div
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        // The nav's own button closes the menu (round 14:
                        // no second close in the panel), so the rows start
                        // at the top.
                        padding: "12px 12px 24px",
                        gap: 2,
                     }}
                  >
                     <button
                        type="button"
                        onClick={() => onNavigate("hero")}
                        className="mobile-nav-link"
                        aria-current={
                           activeSection === "hero" ? "location" : undefined
                        }
                     >
                        <span className="mobile-nav-number" aria-hidden="true">
                           00
                        </span>
                        {COPY.home}
                        <ArrowRight
                           size={16}
                           className="action-arrow"
                           aria-hidden="true"
                        />
                     </button>
                     {sections.map((section, index) => {
                        const isActive = activeSection === section.id;
                        return (
                           <motion.button
                              key={section.id}
                              type="button"
                              onClick={() => onNavigate(section.id)}
                              className="mobile-nav-link"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: index * 0.03 }}
                              aria-current={isActive ? "location" : undefined}
                              aria-label={fillTemplate(COPY.navigate_label, {
                                 label: section.label,
                              })}
                           >
                              <span
                                 className="mobile-nav-number"
                                 aria-hidden="true"
                              >
                                 {String(index + 1).padStart(2, "0")}
                              </span>
                              {section.label}
                              <ArrowRight
                                 size={16}
                                 className="action-arrow"
                                 aria-hidden="true"
                              />
                           </motion.button>
                        );
                     })}
                     {/* The motion switch lives here on phones, not in a
                         fixed corner over the page (A6, prelaunch review). */}
                     <MotionPreferenceControl className="mobile-menu-motion" />
                  </div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
};

export default memo(MobileMenu);
