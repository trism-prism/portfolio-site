import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { markIntroActive, markIntroDone } from "@utils/introState";
import { holdLockup, releaseLockup, whenLockup } from "@utils/lockupBridge";
import { holdMascot, releaseMascot, whenMascot } from "@utils/heroMascotBridge";
import useMotionPreference from "@hooks/useMotionPreference";
import { createLanternIntro } from "./intro/lanternIntro";

/** Every full page load; never on deep links, in the site's Reduced mode, when
    the OS asks for reduced motion, or in tests. */
const shouldShowIntro = (reducedMotion: boolean) => {
   if (reducedMotion || import.meta.env.MODE === "test") return false;
   if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
   return !globalThis.location?.hash;
};

/** How long the night may wait for the name's face and the mascot before
    the intro gives up and simply shows the page. */
const READY_WITHIN = 1500;

/**
 * The Lantern Hours intro (style spec D-17, D-20, D-23). The name sits on a
 * rainy night with the lantern as the dot of its i; the mascot, at its home
 * on the hero, casts a spark that strikes and lights it, and the light warms
 * the name, then spreads until the page is revealed. The name and the mascot
 * are the hero's own elements, raised above the night while this runs, so
 * nothing moves at the hand-over. About 3 s. It is short, so there is no
 * skip control; any click, tap, key or wheel still ends it. If the name's
 * face or the mascot hasn't loaded in time, the page simply shows.
 * Decorative, so hidden from assistive technology.
 */
const IntroSplash = () => {
   const { reducedMotion } = useMotionPreference();
   const [visible, setVisible] = useState(() => {
      const show = shouldShowIntro(reducedMotion);
      // Before the hero renders (earlier sibling), so it starts held back:
      // its name dark, its mascot in the night.
      if (show) {
         markIntroActive();
         holdLockup();
         holdMascot();
      }
      return show;
   });
   const canvasRef = useRef<HTMLCanvasElement>(null);

   const leave = useCallback(() => {
      document.documentElement.classList.remove("intro-active");
      releaseLockup();
      releaseMascot();
      markIntroDone();
      setVisible(false);
   }, []);

   // Before the first paint: the name sits above the night, unlit.
   useLayoutEffect(() => {
      if (!visible) return;
      document.documentElement.classList.add("intro-active");
   }, [visible]);

   useEffect(() => {
      if (!visible) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      let intro: ReturnType<typeof createLanternIntro> = null;
      let cancelled = false;
      void Promise.all([whenLockup(READY_WITHIN), whenMascot(READY_WITHIN)]).then(([lockup, mascot]) => {
         if (cancelled) return;
         // Without the measured name, the mascot (or a 2D context) there's
         // nothing to light, so never hold the page back.
         intro = lockup && mascot ? createLanternIntro(canvas, { lockup, mascot, onRevealHero: markIntroDone, onEnd: leave }) : null;
         if (intro) canvas.parentElement?.classList.add("is-drawing");
         else leave();
      });
      return () => {
         cancelled = true;
         intro?.destroy();
      };
   }, [visible, leave]);

   // Any input ends it, from the first frame.
   useEffect(() => {
      if (!visible) return;
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      for (const name of events)
         globalThis.addEventListener(name, leave, { passive: true });
      return () => {
         for (const name of events) globalThis.removeEventListener(name, leave);
      };
   }, [visible, leave]);

   // Never leave the hero held back if the intro unmounts some other way.
   // Deferred a tick, so StrictMode's rehearsal unmount in dev doesn't count.
   const unmountTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
   useEffect(() => {
      clearTimeout(unmountTimerRef.current);
      return () => {
         unmountTimerRef.current = setTimeout(() => {
            document.documentElement.classList.remove("intro-active");
            releaseLockup();
            releaseMascot();
            markIntroDone();
         }, 0);
      };
   }, []);

   if (!visible) return null;
   return (
      <div aria-hidden="true" className="intro-splash">
         <canvas ref={canvasRef} className="intro-canvas" />
      </div>
   );
};

export default IntroSplash;
