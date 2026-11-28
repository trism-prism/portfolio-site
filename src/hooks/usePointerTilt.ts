import type { PointerEvent } from "react";
import { useMotionValue, useSpring, useTransform } from "motion/react";
import useMediaQuery from "@hooks/useMediaQuery";
import useMotionPreference from "@hooks/useMotionPreference";

/* The edge under the cursor presses away by at most this much. */
const MAX_TILT_DEG = 4;
const TILT_SPRING = { stiffness: 200, damping: 25 };
const HOVER_CAPABLE = "(hover: hover)";

/**
 * Upstream's card tilt (its GlassCard), for the focus-area cards (Tristan,
 * round 61). The tilt lives in motion values only, so Motion composes it
 * with a card's other transforms and a pointer move never reaches React.
 * Only a mouse tilts a card; touch devices and Reduced get none.
 */
const usePointerTilt = () => {
   const { reducedMotion } = useMotionPreference();
   const hoverCapable = useMediaQuery(HOVER_CAPABLE);
   const enabled = hoverCapable && !reducedMotion;

   // Pointer position inside the card, -0.5 (left / top) to 0.5 (right / bottom).
   const pointerX = useMotionValue(0);
   const pointerY = useMotionValue(0);
   const springX = useSpring(pointerX, TILT_SPRING);
   const springY = useSpring(pointerY, TILT_SPRING);
   const rotateX = useTransform(
      springY,
      [-0.5, 0.5],
      [MAX_TILT_DEG, -MAX_TILT_DEG],
   );
   const rotateY = useTransform(
      springX,
      [-0.5, 0.5],
      [-MAX_TILT_DEG, MAX_TILT_DEG],
   );

   const onPointerMove = (e: PointerEvent<HTMLElement>) => {
      if (!enabled || e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
      pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
   };

   const onPointerLeave = () => {
      pointerX.set(0);
      pointerY.set(0);
   };

   return {
      enabled,
      style: enabled
         ? { transformPerspective: 800, rotateX, rotateY }
         : undefined,
      onPointerMove,
      onPointerLeave,
   };
};

export default usePointerTilt;
