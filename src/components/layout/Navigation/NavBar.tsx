import { memo, useMemo } from "react";
import { motion } from "motion/react";
import { Search } from "lucide-react";
import { getUiCopy } from "@data/copyShell";
import markSrc from "@assets/brand/mark.svg";
import DesktopNav from "./DesktopNav";
import SettingsMenu from "./SettingsMenu";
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
            height: "var(--header-h)",
         }}
         aria-label={COPY.label}
      >
         <div
            style={{
               display: "flex",
               alignItems: "center",
               justifyContent: "space-between",
               height: "100%",
               paddingLeft: "var(--gutter)",
               paddingRight: "var(--gutter)",
               maxWidth: "calc(var(--page-max) + 2 * var(--gutter))",
               marginLeft: "auto",
               marginRight: "auto",
            }}
         >
            {/* The mark on a stone plate (D-27): his initials in the name's
                face, in holographic foil with the sword's colours (round 53,
                tools/brand/mark.py). Decoration: the button's label names it. */}
            <button
               type="button"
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

            {/* Desktop nav links, search, the Contact CTA and the settings gear.
                Contact is the pill, so the link list skips it; the mobile
                menu (no pill) keeps the Contact entry. */}
            {!isMobile && (
               <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <DesktopNav
                     sections={desktopSections}
                     activeSection={activeSection}
                     onNavigate={onNavigate}
                  />
                  {/* Search is the glass alone (Tristan, 2026-12-01); Ctrl/Cmd+K
                      and / still open it, unlabelled. */}
                  <button
                     type="button"
                     onClick={onOpenPalette}
                     className="lh-plate lh-icon"
                     aria-label={COPY.palette_label}
                     aria-keyshortcuts="Control+K Meta+K /"
                  >
                     <Search size={18} aria-hidden="true" />
                  </button>
                  <button
                     type="button"
                     onClick={() => onNavigate("contact")}
                     className="lh-plate lh-btn"
                     style={{ minHeight: 44, padding: "0 18px", fontSize: 14 }}
                  >
                     {COPY.contact}
                  </button>
                  <SettingsMenu />
               </div>
            )}

            {/* Mobile hamburger. Motion's hover gesture ignores touch pointers,
                so a tap never leaves the button stuck in its hover colour. */}
            {isMobile && (
               <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <button
                     type="button"
                     onClick={onOpenPalette}
                     className="lh-plate lh-icon"
                     aria-label={COPY.palette_label}
                  >
                     <Search size={18} aria-hidden="true" />
                  </button>
                  {/* Three bars that fold into an X (spec 5.4): the same
                      lines throughout, so there is never a blank frame. */}
                  <button
                     type="button"
                     onClick={onToggleMenu}
                     className="lh-burger"
                     data-open={mobileMenuOpen ? "" : undefined}
                     aria-label={
                        mobileMenuOpen ? COPY.menu_close : COPY.menu_open
                     }
                     aria-expanded={mobileMenuOpen}
                     aria-controls="mobile-menu"
                  >
                     <span aria-hidden="true" />
                     <span aria-hidden="true" />
                     <span aria-hidden="true" />
                  </button>
               </div>
            )}
         </div>
      </motion.nav>
   );
};

export default memo(NavBar);
