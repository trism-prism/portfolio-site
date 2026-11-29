import { memo, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, ScanEye, Search, X } from "lucide-react";
import { toggleAnnotations, useAnnotationsOn } from "@utils/annotationsState";
import { HAS_BUILD_NOTES } from "virtual:section-presence";
import { DURATION, EASING } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";
import { getUiCopy } from "@data/copyShell";
import markSrc from "@assets/brand/mark.svg";
import DesktopNav from "./DesktopNav";
import type { NavSection } from "./Nav";

const COPY = getUiCopy().nav;

interface NavBarProps {
   scrolled: boolean;
   isMobile: boolean;
   sections: NavSection[];
   activeSection: string;
   mobileMenuOpen: boolean;
   onNavigate: (id: string) => void;
   onToggleMenu: () => void;
   onOpenPalette: () => void;
}

const ENTRANCE_TRANSITION = {
   duration: DURATION.slow,
   ease: "easeOut" as const,
};
const COLOR_TRANSITION = { color: { duration: 0.2, ease: EASING.brisk } };
const ICON_HOVER = { color: LANTERN.text };

// Both glyphs sit absolutely centred in the 44px hit target so the swap never
// changes the button's box; only the glyph rotates and fades.
const ICON_TRANSITION = { duration: 0.18, ease: "easeOut" as const };
const ICON_ENTER = { rotate: -90, opacity: 0 };
const ICON_REST = { rotate: 0, opacity: 1 };
const ICON_EXIT = { rotate: 90, opacity: 0 };
const ICON_STYLE: React.CSSProperties = {
   position: "absolute",
   inset: 0,
   display: "flex",
   alignItems: "center",
   justifyContent: "center",
};

const NavBar = ({
   scrolled,
   isMobile,
   sections,
   activeSection,
   mobileMenuOpen,
   onNavigate,
   onToggleMenu,
   onOpenPalette,
}: NavBarProps) => {
   const annotationsOn = useAnnotationsOn();
   // A fresh array each render would break DesktopNav's memo on every scroll
   // flip, and its layoutId pill would re-measure layout each time.
   const desktopSections = useMemo(
      () => sections.filter((s) => s.id !== "contact"),
      [sections],
   );

   return (
      <motion.nav
         layoutRoot
         className={`lh-nav${scrolled ? " is-scrolled" : ""}`}
         style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            height: 64,
         }}
         initial={{ y: -80, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         transition={ENTRANCE_TRANSITION}
         aria-label={COPY.label}
      >
         <div
            style={{
               display: "flex",
               alignItems: "center",
               justifyContent: "space-between",
               height: "100%",
               paddingLeft: 24,
               paddingRight: 24,
               maxWidth: 1280,
               marginLeft: "auto",
               marginRight: "auto",
            }}
         >
            {/* The mark on a stone plate (D-27): his initials in the name's
                face, in holographic foil with the sword's colours (round 53,
                tools/brand/mark.py). Decoration: the button's label names it. */}
            <button
               onClick={() => onNavigate("hero")}
               className="lh-plate lh-mark"
               aria-label={COPY.top_label}
            >
               <img
                  src={markSrc}
                  alt=""
                  width={36}
                  height={36}
                  draggable={false}
               />
            </button>

            {/* Desktop nav links + CTA. Contact is the pill, so the link list skips it;
                the mobile menu (no pill) keeps the Contact entry. */}
            {!isMobile && (
               <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <DesktopNav
                     sections={desktopSections}
                     activeSection={activeSection}
                     onNavigate={onNavigate}
                  />
                  {HAS_BUILD_NOTES && (
                     <button
                        type="button"
                        onClick={toggleAnnotations}
                        className={`lh-plate lh-chip annotations-trigger${annotationsOn ? " is-on" : ""}`}
                        aria-pressed={annotationsOn}
                        title={COPY.notes_label}
                     >
                        <ScanEye size={14} aria-hidden="true" />
                        <span>{COPY.notes}</span>
                     </button>
                  )}
                  <button
                     type="button"
                     onClick={onOpenPalette}
                     className="lh-plate lh-chip"
                     aria-label={COPY.palette_label}
                     aria-keyshortcuts="Control+K Meta+K"
                  >
                     <Search size={14} aria-hidden="true" />
                     <kbd>{COPY.palette_key}</kbd>
                  </button>
                  <button
                     onClick={() => onNavigate("contact")}
                     className="lh-plate lh-btn"
                     style={{ minHeight: 44, padding: "0 18px", fontSize: 14 }}
                  >
                     {COPY.contact}
                  </button>
               </div>
            )}

            {/* Mobile hamburger. Motion's hover gesture ignores touch pointers,
                so a tap never leaves the button stuck in its hover colour. */}
            {isMobile && (
               <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  {HAS_BUILD_NOTES && (
                     <button
                        type="button"
                        onClick={toggleAnnotations}
                        className={`lh-plate lh-icon annotations-trigger${annotationsOn ? " is-on" : ""}`}
                        aria-pressed={annotationsOn}
                        aria-label={COPY.notes_label}
                     >
                        <ScanEye size={18} aria-hidden="true" />
                     </button>
                  )}
                  <button
                     type="button"
                     onClick={onOpenPalette}
                     className="lh-plate lh-icon"
                     aria-label={COPY.palette_label}
                  >
                     <Search size={18} aria-hidden="true" />
                  </button>
                  <motion.button
                     onClick={onToggleMenu}
                     style={{
                        position: "relative",
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        color: LANTERN.muted,
                        cursor: "pointer",
                        background: "none",
                        border: "none",
                     }}
                     whileHover={ICON_HOVER}
                     whileFocus={ICON_HOVER}
                     transition={COLOR_TRANSITION}
                     aria-label={
                        mobileMenuOpen ? COPY.menu_close : COPY.menu_open
                     }
                     aria-expanded={mobileMenuOpen}
                     aria-controls="mobile-menu"
                  >
                     <AnimatePresence mode="wait" initial={false}>
                        {mobileMenuOpen ? (
                           <motion.span
                              key="close"
                              style={ICON_STYLE}
                              initial={ICON_ENTER}
                              animate={ICON_REST}
                              exit={ICON_EXIT}
                              transition={ICON_TRANSITION}
                              aria-hidden="true"
                           >
                              <X size={22} />
                           </motion.span>
                        ) : (
                           <motion.span
                              key="open"
                              style={ICON_STYLE}
                              initial={ICON_ENTER}
                              animate={ICON_REST}
                              exit={ICON_EXIT}
                              transition={ICON_TRANSITION}
                              aria-hidden="true"
                           >
                              <Menu size={22} />
                           </motion.span>
                        )}
                     </AnimatePresence>
                  </motion.button>
               </div>
            )}
         </div>
      </motion.nav>
   );
};

export default memo(NavBar);
