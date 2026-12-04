import type { CSSProperties } from "react";
import {
   motion,
   type TargetAndTransition,
   type Transition,
} from "motion/react";
import { DURATION, EASING } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";
import SocialTiles from "../SocialTiles";
import { heroRow } from "./heroMotion";

/* Stone plates (D-27); the Lantern layer draws the plate. */
const TILE_STYLE: CSSProperties = { color: LANTERN.muted };

/* Motion owns every hover property here (the old inline CSS transition chased
   its per-frame writes). Hover and keyboard focus share one target. */
const TILE_HOVER: TargetAndTransition = {
   y: -2,
   color: LANTERN.text,
};
const TILE_TAP: TargetAndTransition = {
   scale: 0.9,
   transition: { duration: 0.12, ease: EASING.brisk },
};
const TILE_TRANSITION: Transition = {
   duration: DURATION.quick,
   ease: EASING.brisk,
};

const HeroSocial = () => (
   <motion.div
      className="flex flex-wrap items-center justify-center gap-3 mt-2"
      variants={heroRow}
   >
      <SocialTiles
         className="lh-plate lh-icon"
         tileStyle={TILE_STYLE}
         hover={TILE_HOVER}
         tap={TILE_TAP}
         transition={TILE_TRANSITION}
         iconSize={18}
      />
   </motion.div>
);

export default HeroSocial;
