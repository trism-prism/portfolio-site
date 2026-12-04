import { useEffect, type RefObject } from "react";
import {
   visualElementStore,
   type AnimationPlaybackControls,
} from "motion/react";
import useMotionPreference from "./useMotionPreference";

/**
 * Freezes every Web Animations API animation inside `ref` while the in-app
 * preference is Reduced.
 *
 * Motion's `reducedMotion="always"` makes transform loops instant, but the
 * opacity loops in cover scenes and service artwork keep running through
 * WAAPI, so the dots kept blinking in place. Pausing at time 0 shows each
 * loop's rest frame and keeps the artwork visible and still. The caller keys
 * only its decorative scene on the preference, so leaving Reduced restarts
 * that artwork without remounting the surrounding interactive content.
 *
 * `at` (a project cover's chosen still, a fraction of its loop: spec 4.4)
 * holds every endless loop at that point instead, Motion's JS loops
 * (transforms, strokes) included. The cover renders those loops for real in
 * Reduced (HeldScene), so they exist to be held.
 */
const useFreezeAnimations = (ref: RefObject<HTMLElement | null>, at = 0) => {
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const el = ref.current;
      if (!reducedMotion || !el) return;

      const freeze = () => {
         for (const animation of el.getAnimations({ subtree: true })) {
            // A scroll-driven animation (the cover reveal) has no clock to
            // hold, and setting a time on it throws. Its own CSS drops it
            // in Reduced.
            if (
               typeof ScrollTimeline !== "undefined" &&
               animation.timeline instanceof ScrollTimeline
            )
               continue;
            const timing = animation.effect?.getComputedTiming();
            if (at && timing?.iterations !== Infinity) {
               // Holding a loop that Motion runs as Web Animations segments
               // (transforms) leaves a short one-shot animation showing the
               // held value: rewinding it would show its first keyframe.
               continue;
            }
            animation.pause();
            animation.currentTime = at ? at * Number(timing?.duration) : 0;
         }
         if (!at) return;
         // Motion's JS loops never reach getAnimations: hold them through
         // each element's motion values.
         for (const node of el.querySelectorAll("*")) {
            const element = visualElementStore.get(node);
            if (!element) continue;
            for (const value of element.values.values()) {
               // a value's animation types only its follower controls
               const loop = value.animation as
                  Partial<AnimationPlaybackControls> | undefined;
               if (!loop?.pause || !Number.isFinite(loop.duration)) continue;
               // Held on an earlier sweep: a paused JS loop still ticks every
               // frame, so stop it, which keeps the value it shows.
               if (loop.state === "paused") {
                  value.stop();
                  continue;
               }
               loop.pause();
               loop.time = at * Number(loop.duration);
            }
         }
      };

      // Motion starts its animations a frame or two after React commits, and
      // lazy scenes mount later still, so sweep now, on the next frames, and
      // after every subtree mutation.
      let frame = 0;
      let timer = 0;
      const sweep = () => {
         freeze();
         cancelAnimationFrame(frame);
         frame = requestAnimationFrame(() => {
            freeze();
            frame = requestAnimationFrame(freeze);
         });
         window.clearTimeout(timer);
         timer = window.setTimeout(freeze, 400);
      };

      sweep();
      const observer = new MutationObserver(sweep);
      observer.observe(el, { childList: true, subtree: true });

      return () => {
         observer.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(timer);
      };
   }, [ref, reducedMotion, at]);
};

export default useFreezeAnimations;
