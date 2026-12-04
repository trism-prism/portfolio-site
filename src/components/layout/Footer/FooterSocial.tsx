import type { CSSProperties } from "react";
import type { TargetAndTransition, Transition } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";
import SocialTiles from "../SocialTiles";

/* On the Lantern layer (D-29, round 21): the hero's stone plates, with no
   lift, spring or press shrink (M-4); the glyph brightens to bone on hover
   and keyboard focus. */
const TILE_STYLE: CSSProperties = { color: LANTERN.muted };
const TILE_HOVER: TargetAndTransition = { color: LANTERN.text };
const TILE_TAP: TargetAndTransition = {};
const TILE_TRANSITION: Transition = {
   duration: DURATION.quick,
   ease: EASING.brisk,
};

const FooterSocial = () => (
   <div className="footer-social">
      <SocialTiles
         className="lh-plate lh-icon"
         tileStyle={TILE_STYLE}
         hover={TILE_HOVER}
         tap={TILE_TAP}
         transition={TILE_TRANSITION}
         iconSize={16}
      />
   </div>
);

export default FooterSocial;
