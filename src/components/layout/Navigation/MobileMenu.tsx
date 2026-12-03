import { memo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import useMotionPreference from "@hooks/useMotionPreference";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";
import type { NavSection } from "./Nav";
import { SettingsItems } from "./SettingsMenu";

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
   const { reducedMotion } = useMotionPreference();
   // The drawer (spec 5.4): 180 ms in, 140 ms out; Reduced fades in 80 ms.
   const slide = reducedMotion
      ? {
           initial: { opacity: 0 },
           animate: { opacity: 1 },
           exit: { opacity: 0 },
        }
      : { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };
   const inT = reducedMotion
      ? { duration: 0.08 }
      : { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const };
   const outT = reducedMotion
      ? { duration: 0.08 }
      : { duration: 0.14, ease: [0.4, 0, 1, 1] as const };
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
               animate={{ opacity: 1, transition: inT }}
               exit={{ opacity: 0, transition: outT }}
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

                  className="lh-mobile-menu"
                  style={{
                     position: "absolute",
                     top: "var(--header-h)",
                     right: 0,
                     bottom: 0,
                     width: "min(320px, 80vw)",
                     display: "flex",
                     flexDirection: "column",
                     overflowY: "auto",
                     overscrollBehavior: "contain",
                  }}
                  initial={slide.initial}
                  animate={{ ...slide.animate, transition: inT }}
                  exit={{ ...slide.exit, transition: outT }}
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
                           <button
                              key={section.id}
                              type="button"
                              onClick={() => onNavigate(section.id)}
                              className="mobile-nav-link"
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
                           </button>
                        );
                     })}
                  </div>
                  {/* The drawer's foot (spec 5.4): the settings, the gear's
                      list on desks, anchored to the bottom so the drawer
                      never ends in a void. */}
                  <div className="lh-drawer-foot">
                     <SettingsItems onDone={onClose} />
                     <button
                        type="button"
                        onClick={onClose}
                        className="sr-only focus-visible:not-sr-only mobile-nav-link"
                        style={{ marginTop: 4 }}
                     >
                        {COPY.menu_close}
                     </button>
                  </div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
};

export default memo(MobileMenu);
