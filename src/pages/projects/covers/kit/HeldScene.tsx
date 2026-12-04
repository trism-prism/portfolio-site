import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import useMotionPreference from "@hooks/useMotionPreference";
import { SceneHeldContext } from "./sceneHeldContext";

/**
 * Reduced, spec 4.4: a project cover rests on its clearest frame, not its
 * first. The scene's loops run as in Full (Motion would otherwise make the
 * transform loops instant, at their last keyframe), and the slot's
 * useFreezeAnimations(ref, still) holds every one of them at `still`, a
 * fraction of the loop, before a frame of motion is drawn. The slot marks
 * its scene with data-scene-held, so the preference provider leaves these
 * elements' motion setting alone.
 */
const HeldScene = ({
   still,
   children,
}: {
   still: number | undefined;
   children: ReactNode;
}) => {
   const { reducedMotion } = useMotionPreference();
   if (!reducedMotion || still === undefined) return children;
   return (
      <MotionConfig reducedMotion="never">
         <SceneHeldContext value>{children}</SceneHeldContext>
      </MotionConfig>
   );
};

export default HeldScene;
