import { motion } from "motion/react";
import useMotionPreference from "@hooks/useMotionPreference";
import AvatarMark from "./AvatarMark";
import type { CSSProperties } from "react";
import {
   AVATAR_SIZE,
   GLYPH_SIZE,
   ORBIT_PERIOD,
   ORBIT_RADIUS,
   TILE_SIZE,
   orbitItems,
   orbitPosition,
} from "./devAvatarData";

const SPIN = {
   duration: ORBIT_PERIOD,
   repeat: Infinity,
   ease: "linear" as const,
};
/* One full turn each way as `transform` strings, so WAAPI runs all nine
   loops on the compositor instead of the JS frameloop. The in-app Reduced
   gate below is what keeps them still: MotionConfig would not stop these. */
const TURN = { transform: ["rotate(0deg)", "rotate(360deg)"] };
const COUNTER_TURN = { transform: ["rotate(0deg)", "rotate(-360deg)"] };

/**
 * Illustrated portrait with the real stack orbiting it. The ring turns
 * clockwise once per ORBIT_PERIOD and every tile counter-rotates so its logo
 * stays upright; the face inside (AvatarFace) looks toward the pointer and
 * blinks. Disc and dashed track never move, and
 * the entrance comes from About.tsx's wrapper variant, not from here.
 */
const DevAvatar = () => {
   const { preference, reducedMotion } = useMotionPreference();
   const centre = AVATAR_SIZE / 2;

   return (
      <div
         key={preference}
         aria-hidden="true"
         style={{
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            position: "relative",
            margin: "0 auto",
         }}
      >
         <AvatarMark />

         {/* Dashed orbit track, in the stone line (D-27) */}
         <svg
            style={{ position: "absolute", inset: 0 }}
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            viewBox={`0 0 ${AVATAR_SIZE} ${AVATAR_SIZE}`}
         >
            <circle
               cx={centre}
               cy={centre}
               r={ORBIT_RADIUS}
               fill="none"
               className="lh-orbit-track"
               strokeWidth="1"
               strokeDasharray="4 6"
            />
         </svg>

         {/* Stack ring: one wrapper rotation plus eight counter-rotations */}
         <motion.div
            style={{ position: "absolute", inset: 0 }}
            animate={reducedMotion ? undefined : TURN}
            transition={SPIN}
         >
            {orbitItems.map(({ name, Icon, angle, color }) => {
               const { x, y } = orbitPosition(angle);
               return (
                  <motion.div
                     key={name}
                     className="lh-plate lh-orbit-tile"
                     style={
                        {
                           position: "absolute",
                           left: x - TILE_SIZE / 2,
                           top: y - TILE_SIZE / 2,
                           width: TILE_SIZE,
                           height: TILE_SIZE,
                           "--brand": color,
                        } as CSSProperties
                     }
                     animate={reducedMotion ? undefined : COUNTER_TURN}
                     transition={SPIN}
                  >
                     <Icon size={GLYPH_SIZE} color="currentColor" />
                  </motion.div>
               );
            })}
         </motion.div>
      </div>
   );
};

export default DevAvatar;
