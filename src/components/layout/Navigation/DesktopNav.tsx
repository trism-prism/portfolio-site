import { memo } from "react";
import { motion } from "motion/react";
import { EASING } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";
import { NAV_MORE_BLURBS, NAV_PRIMARY_IDS } from "@/constants/sections";
import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";
import type { NavSection } from "./Nav";
import NavMoreMenu from "./NavMoreMenu";

interface DesktopNavProps {
   sections: NavSection[];
   activeSection: string;
   onNavigate: (id: string) => void;
}

// Literals, not var() tokens: Motion tweens labels between them (D-27).
const TEXT_INACTIVE = LANTERN.muted;
const LABEL_ACTIVE = LANTERN.text;
const LABEL_HOVER = { color: LABEL_ACTIVE };
const LABEL_TRANSITION = {
   color: { duration: 0.2, ease: EASING.brisk },
   scale: { duration: 0.15, ease: EASING.brisk },
};
// One shared pill travels between labels (and onto "More" when a section
// inside it is active) as the scroll-spy moves; labels only change colour.
const PILL_TRANSITION = {
   type: "spring",
   stiffness: 500,
   damping: 40,
} as const;
// The active label sits on a stone plate (D-27); the Lantern layer draws it.
const PILL_STYLE: React.CSSProperties = {
   position: "absolute",
   inset: 0,
};
const LABEL_STYLE: React.CSSProperties = {
   position: "relative",
   alignItems: "center",
   padding: "6px 12px",
   minHeight: 44,
   fontSize: 15,
   fontWeight: 400,
   cursor: "pointer",
   borderWidth: 0,
   background: "none",
   color: TEXT_INACTIVE,
};

const Pill = () => (
   <motion.span
      layoutId="nav-active"
      className="lh-plate"
      transition={PILL_TRANSITION}
      style={PILL_STYLE}
      aria-hidden="true"
   />
);

const DesktopNav = ({
   sections,
   activeSection,
   onNavigate,
}: DesktopNavProps) => {
   const primary = sections.filter(({ id }) => NAV_PRIMARY_IDS.includes(id));
   const more = sections
      .filter(({ id }) => !NAV_PRIMARY_IDS.includes(id))
      .map((section) => ({
         ...section,
         blurb: NAV_MORE_BLURBS[section.id],
      }));

   return (
      <div
         style={{
            alignItems: "center",
            gap: 4,
            display: "flex",
         }}
      >
         {primary.map((section) => {
            const isActive = activeSection === section.id;
            return (
               <motion.button
                  key={section.id}
                  type="button"
                  onClick={() => onNavigate(section.id)}
                  whileTap={{ scale: 0.97 }}
                  whileHover={LABEL_HOVER}
                  whileFocus={LABEL_HOVER}
                  animate={{ color: isActive ? LABEL_ACTIVE : TEXT_INACTIVE }}
                  transition={LABEL_TRANSITION}
                  className="lh-nav-label"
                  style={LABEL_STYLE}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={fillTemplate(getUiCopy().nav.navigate_label, {
                     label: section.label,
                  })}
               >
                  {isActive && <Pill />}
                  <span style={{ position: "relative" }}>{section.label}</span>
               </motion.button>
            );
         })}
         {more.length > 0 && (
            <NavMoreMenu
               sections={more}
               activeSection={activeSection}
               onNavigate={onNavigate}
               pill={<Pill />}
               labelStyle={LABEL_STYLE}
               inactiveColor={TEXT_INACTIVE}
            />
         )}
      </div>
   );
};

export default memo(DesktopNav);
