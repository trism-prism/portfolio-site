import { useEffect, type RefObject } from "react";
import {
   isSceneClockOff,
   onSceneTick,
   sceneClockReady,
} from "@utils/sceneClock";
import useMotionPreference from "./useMotionPreference";
import { watchVisibility } from "./usePauseOffscreen";

/* Motion starts and rebuilds loops after mount, so look for new ones twice a
   second while the slot is in view. */
const SWEEP_TICKS = 30;

/**
 * Moves the Web Animations loops on a scene slot's SVG parts onto the shared
 * 60 Hz scene clock (see sceneClock) while the slot is in view: each loop is
 * paused and stepped forward by real elapsed time on every tick, time out of
 * view included, so it keeps its pace and stays in step with the scene's JS
 * loops on sceneDriver, which keep real time. HTML parts, entrances and CSS
 * animations run as before. Does nothing on screens at 85 Hz or less, or in
 * Reduced, where useFreezeAnimations holds the rest frame.
 */
const useSceneClock = (ref: RefObject<HTMLElement | null>) => {
   const { reducedMotion } = useMotionPreference();

   // Align infinite loop animations mounted in the same slot (WAAPI opacity,
   // transform % keyframes, SVG strokes) so layout-dependent transforms do
   // not start 1-4 frames behind opacity or pathLength tracks.
   useEffect(() => {
      const el = ref.current;
      if (reducedMotion || !el || typeof el.getAnimations !== "function")
         return;

      const syncStarts = () => {
         const loops = el.getAnimations({ subtree: true }).filter((a) => {
            if (a instanceof CSSAnimation || a instanceof CSSTransition)
               return false;
            return (
               a.playState === "running" &&
               a.effect?.getTiming().iterations === Infinity &&
               typeof a.startTime === "number"
            );
         });
         if (loops.length < 2) return;
         const anchor = Math.min(...loops.map((a) => Number(a.startTime)));
         for (const a of loops) {
            const st = Number(a.startTime);
            if (Math.abs(st - anchor) > 1 && Math.abs(st - anchor) < 500) {
               a.startTime = anchor;
            }
         }
      };

      let t1 = 0;
      let t2 = 0;
      const sweep = () => {
         syncStarts();
         window.clearTimeout(t1);
         window.clearTimeout(t2);
         t1 = window.setTimeout(syncStarts, 100);
         t2 = window.setTimeout(syncStarts, 350);
      };
      const mutations = new MutationObserver(sweep);
      mutations.observe(el, { childList: true, subtree: true });
      const raf = requestAnimationFrame(sweep);
      return () => {
         mutations.disconnect();
         cancelAnimationFrame(raf);
         window.clearTimeout(t1);
         window.clearTimeout(t2);
      };
   }, [ref, reducedMotion]);

   useEffect(() => {
      const el = ref.current;
      if (reducedMotion || !el || isSceneClockOff()) return;

      const stepped = new Map<Animation, number>();
      let ticks = 0;
      let stopTicks: (() => void) | null = null;
      let active = false;
      let visible = false;
      let cancelled = false;

      const adopt = (now: number) => {
         for (const animation of el.getAnimations({ subtree: true })) {
            const target =
               animation.effect instanceof KeyframeEffect
                  ? animation.effect.target
                  : null;
            if (
               stepped.has(animation) ||
               // HTML parts loop on the compositor already, for free
               !(target instanceof SVGElement) ||
               animation instanceof CSSAnimation ||
               animation.playState !== "running" ||
               animation.effect?.getTiming().iterations !== Infinity
            )
               continue;
            animation.pause();
            stepped.set(animation, now);
         }
      };

      const tick = (now: number) => {
         for (const [animation, at] of stepped) {
            // cancelled, replaced or restarted by Motion: let it go
            if (animation.playState !== "paused") {
               stepped.delete(animation);
               continue;
            }
            animation.currentTime =
               (Number(animation.currentTime) || 0) + (now - at);
            stepped.set(animation, now);
         }
         ticks += 1;
         if (ticks % SWEEP_TICKS === 0) adopt(now);
      };

      // A loop keeps the time of its last step while the slot is away, so the
      // first tick back also adds the time it spent out of view.
      const show = () => {
         adopt(performance.now());
         stopTicks ??= onSceneTick(tick);
      };
      const hide = () => {
         stopTicks?.();
         stopTicks = null;
      };

      const stopWatching = watchVisibility(el, "0px", (isVisible) => {
         visible = isVisible;
         if (!active) return;
         if (visible) show();
         else hide();
      });
      const mutations = new MutationObserver(() => {
         if (active && visible) adopt(performance.now());
      });
      mutations.observe(el, { childList: true, subtree: true });
      // The display rate is usually known long before a scene mounts.
      void sceneClockReady.then((on) => {
         if (!on || cancelled) return;
         active = true;
         if (visible) show();
      });

      return () => {
         cancelled = true;
         stopWatching();
         mutations.disconnect();
         hide();
         for (const animation of stepped.keys()) {
            if (animation.playState === "paused") animation.play();
         }
      };
   }, [ref, reducedMotion]);
};

export default useSceneClock;
